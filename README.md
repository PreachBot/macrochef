# 🍳 MacroChef

**AI-powered recipe analyzer** that extracts macros, generates grocery lists, and breaks down cooking instructions — from any recipe URL or pasted text.

![MacroChef](https://img.shields.io/badge/Powered%20by-Claude%20AI-5C6BC0)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)

---

## ✨ Features

- 🔗 **Paste a URL or text** - Works with any recipe website
- 📊 **Instant macro breakdown** - Calories, protein, carbs, fat per serving
- 🛒 **Smart grocery list** - Organized by aisle, tap to check off
- 👨‍🍳 **Step-by-step instructions** - Clean, numbered cooking steps
- 🔬 **Portion calculator** - Put it on the scale, get exact macros
- 📱 **Mobile-ready** - Beautiful responsive design

---

## 🚀 Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Anthropic Claude API** (recipe parsing)
- **Custom design system** (Playfair Display + DM Mono)
- **Zero external UI dependencies**

---

## 🏃 Quick Start

```bash
# Install
npm install

# Add API key
echo "ANTHROPIC_API_KEY=your_key" >> .env.local

# Run
npm run dev
```

Visit: http://localhost:3000

---

## 📦 Deploy

See [DEPLOY.md](./DEPLOY.md) for full deployment instructions.

**tl;dr:** Push to GitHub → Import to Vercel → Add API key → Ship it 🚀

---

## 🎨 Design

MacroChef features a custom brutalist-meets-editorial design:
- **Colors:** Cream backgrounds, warm accents, structured borders
- **Fonts:** Playfair Display (serif headers) + DM Mono (code/labels) + DM Sans (body)
- **Style:** Bold, clean, no-nonsense UI for serious meal preppers

---

## 🧪 Beta Testing

Want to help test MacroChef? Try it with:
- Popular recipe sites (AllRecipes, Food Network, NYT Cooking)
- Food blogs
- Pasted recipe text from anywhere

**Feedback welcome on:**
- Macro accuracy
- Missing features
- Recipe sites that don't work
- UI/UX improvements

---

## 📝 License

MIT

---

**Built with ❤️ by PreachBot** | Powered by [Anthropic Claude](https://anthropic.com)
