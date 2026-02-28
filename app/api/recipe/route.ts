import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { url, text } = body;

    if (!url && !text) {
      return NextResponse.json({ error: 'URL or text is required' }, { status: 400 });
    }

    let recipeText = text;
    let source = 'text';

    // If URL provided, fetch it
    if (url) {
      source = 'url';
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; MacroChef/1.0)',
        },
      });

      if (!response.ok) {
        return NextResponse.json({ error: 'Failed to fetch recipe page' }, { status: 400 });
      }

      const html = await response.text();

      // Strip HTML tags to get plain text
      recipeText = html
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 20000);
    }

    // Send to Claude to extract recipe data
    const message = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 3000,
      messages: [
        {
          role: 'user',
          content: `Extract the recipe data from this ${source === 'url' ? 'webpage' : 'recipe'} text and return ONLY a JSON object with no markdown or explanation.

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
  "instructions": [
    "Step 1 instructions here",
    "Step 2 instructions here"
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
          "highlight": "optional macro highlight like 100g protein"
        }
      ]
    }
  ]
}

Grocery categories should be: Meat & Protein 🥩, Dairy & Refrigerated 🧈, Produce 🥬, Pantry & Canned Goods 🥫, Spices & Seasonings 🌿, Other 🛒

Estimate macros as accurately as possible based on standard nutritional data.
Convert all ingredient quantities to grams for weightG.
Include cooking instructions step-by-step in the "instructions" array.

Recipe text:
${recipeText}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response from Claude' }, { status: 500 });
    }

    const clean = content.text.replace(/```json|```/g, '').trim();
    const recipeData = JSON.parse(clean);

    // Add source metadata
    recipeData._source = source;

    return NextResponse.json(recipeData);

  } catch (error) {
    console.error('Recipe API error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze recipe' },
      { status: 500 }
    );
  }
}
