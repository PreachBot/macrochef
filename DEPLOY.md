# 🚀 MacroChef Deployment Guide

## Quick Setup (5 minutes)

### 1. Add Your Anthropic API Key

Edit `.env.local`:
```bash
ANTHROPIC_API_KEY=your_new_key_here
```

### 2. Test Locally

```bash
npm run dev
```

Visit: http://localhost:3000

### 3. Create GitHub Repo

Go to: https://github.com/new

- **Repository name:** `macrochef`
- **Visibility:** Public
- **Skip** all checkboxes (no README, .gitignore, license)

### 4. Push to GitHub

```bash
git remote add origin https://github.com/YOUR_USERNAME/macrochef.git
git branch -M main
git push -u origin main
```

### 5. Deploy to Vercel

1. Go to: https://vercel.com/new
2. Import: `YOUR_USERNAME/macrochef`
3. **Environment Variables:**
   - Key: `ANTHROPIC_API_KEY`
   - Value: *(your new Anthropic key)*
4. Click **Deploy**

### 6. Share Beta URL

Once deployed, share the Vercel URL with testers:
`https://macrochef-xxx.vercel.app`

---

## What Testers Should Try

1. **Paste a recipe URL** (AllRecipes, Food Network, etc.)
2. **Or paste raw recipe text** from any site
3. Check if macros look accurate
4. Test the grocery list checkboxes
5. Try the portion scale calculator
6. Give feedback on:
   - Missing features
   - Accuracy of macro calculations
   - UI/UX improvements
   - Recipe sites that don't work

---

## Custom Domain (Optional)

Once you're ready to launch:
1. Buy: `macrochef.app` or `macrochef.io`
2. Add to Vercel project settings
3. Update DNS records

---

**MacroChef is ready to ship!** 🍳✨
