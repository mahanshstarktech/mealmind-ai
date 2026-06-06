import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

/** @type {import('next').Metadata} */
export const metadata = {
  title: 'MealMind AI — Smart Cooking Planner',
  description:
    'AI-powered personal cooking to-do list. Generate meal plans for breakfast, lunch, and dinner with smart grocery lists, ingredient substitutions, and budget feasibility tracking.',
  keywords: [
    'meal planner',
    'cooking planner',
    'AI meal plan',
    'grocery list',
    'budget meals',
    'recipe suggestions',
    'ingredient substitutions',
  ],
  authors: [{ name: 'MealMind AI' }],
  openGraph: {
    title: 'MealMind AI — Smart Cooking Planner',
    description:
      'Plan your meals with AI. Get personalized breakfast, lunch & dinner plans with grocery lists and budget tracking.',
    type: 'website',
    locale: 'en_US',
  },
  robots: {
    index: true,
    follow: true,
  },
};

/**
 * Root layout component providing app-wide structure.
 * Includes skip-link for keyboard accessibility.
 * @param {{ children: React.ReactNode }} props
 */
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        {/* Skip navigation link for keyboard/screen-reader users */}
        <a href="#main-content" className="skip-link" id="skip-nav">
          Skip to main content
        </a>
        <main id="main-content" role="main" tabIndex={-1}>
          {children}
        </main>
      </body>
    </html>
  );
}
