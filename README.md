# MealMind AI — Smart Cooking Planner

> AI-powered personal cooking to-do list that generates meal plans, grocery lists, substitutions, and budget breakdowns.

## 🚀 Features

- **🍳 Meal Planning** — AI-generated breakfast, lunch, and dinner plans tailored to your day
- **🛒 Smart Grocery Lists** — Categorized, interactive grocery lists with cost estimates
- **🔄 Ingredient Substitutions** — Alternative ingredients with explanations
- **💰 Budget Feasibility** — Real-time budget tracking with tips to save money
- **🎨 Modern UI** — Dark mode, glassmorphism, scroll-reveal animations
- **♿ Accessible** — WCAG-compliant with ARIA labels, keyboard nav, skip links
- **🔒 Secure** — CSP headers, input sanitization, rate limiting

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 14](https://nextjs.org) (App Router) |
| AI | [Google Gemini 2.0 Flash](https://ai.google.dev) |
| Styling | Vanilla CSS with custom design system |
| Testing | Jest + React Testing Library |
| Deployment | [Vercel](https://vercel.com) |

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+
- (Optional) A [Gemini API key](https://aistudio.google.com/apikey) for AI-powered generation

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# (Optional) Add your Gemini API key to .env.local
# Without it, the app runs in demo mode with sample data

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Running Tests

```bash
npm test                 # Run all tests
npm run test:coverage    # Run with coverage report
```

### Linting

```bash
npm run lint
```

## 🏗️ Project Structure

```
mealmind-ai/
├── app/
│   ├── api/generate/     # AI meal plan generation endpoint
│   │   └── route.js
│   ├── components/       # React components
│   │   ├── CookingApp.jsx
│   │   ├── Hero.jsx
│   │   ├── MealForm.jsx
│   │   └── MealPlanResults.jsx
│   ├── lib/              # Utilities
│   │   ├── validators.js # Input validation & sanitization
│   │   └── demo-data.js  # Demo mode fallback data
│   ├── globals.css       # Design system & styles
│   ├── layout.js         # Root layout with SEO metadata
│   └── page.js           # Home page
├── __tests__/            # Test suites
├── middleware.js          # Rate limiting & security
├── next.config.mjs       # Security headers
└── package.json
```

## 🔐 Security

- **CSP Headers** — Content Security Policy in `next.config.mjs`
- **Rate Limiting** — API route protection via middleware
- **Input Sanitization** — XSS prevention in `validators.js`
- **HSTS** — Strict Transport Security enabled
- **No Secrets in Code** — API keys via environment variables only

## 🌐 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import in [Vercel](https://vercel.com)
3. Add `GEMINI_API_KEY` environment variable
4. Deploy!

## 📄 License

MIT
