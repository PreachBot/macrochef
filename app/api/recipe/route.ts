import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function isUrl(input: string): boolean {
  try {
    new URL(input);
    return true;
  } catch {
    return false;
  }
}

async function fetchWithFirecrawl(url: string): Promise<string> {
  const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.FIRECRAWL_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url,
      formats: ['markdown'],
      onlyMainContent: true,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Firecrawl error: ${err}`);
  }

  const data = await response.json();
  if (!data.success) {
    throw new Error('Firecrawl could not scrape this page.');
  }

  return data.data?.markdown || data.data?.content || '';
}

const CLAUDE_PROMPT = (recipeContent: string) => `You are a nutrition expert. Extract the recipe data from the content below and return ONLY a valid JSON object with no markdown, no explanation, no backticks.

The JSON must follow this exact structure:
{
  "name": "Recipe name",
  "servings": 4,
  "totalWeightG": 1200,
  "totalMacros": {
    "cal": 2000,
    "protein": 150,
    "carbs": 180,
    "fat": 60
  },
  "ingredients": [
    {
      "name": "Ingredient name",
      "weightG": 500,
      "originalQty": "1 lb",
      "cal": 800,
      "protein": 100,
      "carbs": 0,
      "fat": 10
    }
  ],
  "groceryCategories": [
    {
      "name": "Meat & Protein",
      "icon": "🥩",
      "items": [
        {
          "name": "Ingredient name",
          "qty": "1 lb",
          "note": "any helpful note",
          "highlight": "100g protein total"
        }
      ]
    }
  ],
  "instructions": [
    "Step 1: ...",
    "Step 2: ...",
    "Step 3: ..."
  ]
}

Rules:
- Grocery categories must be one of: Meat & Protein 🥩, Dairy & Refrigerated 🧈, Produce 🥬, Pantry & Canned Goods 🥫, Spices & Seasonings 🌿, Other 🛒
- Only include categories that have items
- Estimate macros using standard USDA nutritional data
- Convert all quantities to grams for weightG
- totalWeightG is the sum of all ingredient weights
- totalMacros is the sum of all ingredient macros for the whole recipe
- instructions should be clean, concise steps (3-10 steps)
- If instructions are not in the text, write simple ones based on the ingredients
- highlight field should only be filled for high-protein ingredients (show "Xg protein")

Recipe content:
${recipeContent.slice(0, 15000)}`;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input: string = body.url || body.text || '';

    if (!input.trim()) {
      return NextResponse.json({ error: 'Please provide a URL or recipe text.' }, { status: 400 });
    }

    let recipeContent: string;
    let source: string;

    if (isUrl(input.trim())) {
      source = 'url';
      try {
        recipeContent = await fetchWithFirecrawl(input.trim());
      } catch (err) {
        return NextResponse.json(
          { error: (err as Error).message },
          { status: 400 }
        );
      }
    } else {
      source = 'text';
      recipeContent = input;
    }

    const message = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 3000,
      messages: [{ role: 'user', content: CLAUDE_PROMPT(recipeContent) }],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response from Claude' }, { status: 500 });
    }

    const clean = content.text.replace(/```json|```/g, '').trim();
    const recipeData = JSON.parse(clean);

    return NextResponse.json({ ...recipeData, _source: source });

  } catch (error) {
    console.error('Recipe API error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze recipe. Please try again or paste the text directly.' },
      { status: 500 }
    );
  }
}
