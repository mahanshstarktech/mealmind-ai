/**
 * @fileoverview Hero landing section component.
 * Displays the app title, description, and call-to-action
 * with animated entrance effects and feature tags.
 */

/**
 * Hero section — the first thing users see.
 * @param {{ onGetStarted: () => void }} props
 * @returns {JSX.Element}
 */
export default function Hero({ onGetStarted }) {
  return (
    <section className="hero" aria-label="Welcome to MealMind AI">
      {/* Badge */}
      <div className="hero__badge" aria-hidden="true">
        <span className="hero__badge-dot" />
        Powered by Gemini AI
      </div>

      {/* Title */}
      <h1 className="hero__title">MealMind AI</h1>

      {/* Subtitle */}
      <p className="hero__subtitle">
        Your intelligent cooking companion. Generate personalized meal plans,
        smart grocery lists, ingredient substitutions, and budget breakdowns
        — all tailored to your day.
      </p>

      {/* CTA Button */}
      <button
        className="hero__cta"
        onClick={onGetStarted}
        type="button"
        id="get-started-btn"
        aria-label="Start planning your meals"
      >
        Start Planning
        <span className="hero__cta-arrow" aria-hidden="true">→</span>
      </button>

      {/* Feature Tags */}
      <div className="hero__features" role="list" aria-label="Key features">
        <div className="hero__feature-tag" role="listitem">
          <span aria-hidden="true">🍳</span> Breakfast, Lunch & Dinner
        </div>
        <div className="hero__feature-tag" role="listitem">
          <span aria-hidden="true">🛒</span> Smart Grocery Lists
        </div>
        <div className="hero__feature-tag" role="listitem">
          <span aria-hidden="true">🔄</span> Ingredient Substitutions
        </div>
        <div className="hero__feature-tag" role="listitem">
          <span aria-hidden="true">💰</span> Budget Tracking
        </div>
      </div>
    </section>
  );
}
