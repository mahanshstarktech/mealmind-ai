'use client';

/**
 * @fileoverview Meal plan results display component.
 * Renders the AI-generated meal plan including meal cards,
 * interactive grocery list, substitutions, and budget breakdown.
 */

import { useState, useCallback, useMemo } from 'react';

/** Maps meal type to display icon */
const MEAL_ICONS = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
};

/**
 * Displays the complete meal plan results.
 * @param {{
 *   results: object,
 *   budget: number,
 *   onNewPlan: () => void,
 *   onReset: () => void,
 * }} props
 * @returns {JSX.Element}
 */
export default function MealPlanResults({ results, budget, onNewPlan, onReset }) {
  const [checkedItems, setCheckedItems] = useState(new Set());

  /** Toggles a grocery item's checked state. */
  const toggleItem = useCallback((itemId) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  }, []);

  /** Budget meter fill percentage */
  const budgetPercentage = useMemo(() => {
    if (!results.budget || !budget) return 0;
    return Math.min((results.budget.total / budget) * 100, 120);
  }, [results.budget, budget]);

  /** Feasibility class name */
  const feasibilityClass = useMemo(() => {
    const f = results.budget?.feasibility || 'within';
    return `budget-feasibility budget-feasibility--${f}`;
  }, [results.budget?.feasibility]);

  return (
    <section className="results-section container" aria-label="Your meal plan results">
      {/* ── Meal Cards ─────────────────────────────────────────── */}
      <div className="reveal">
        <div className="section-header">
          <h2 className="section-header__title">Your Meal Plan</h2>
          <p className="section-header__subtitle">
            Personalized meals crafted just for you
          </p>
        </div>
      </div>

      <div className="meals-grid reveal" role="list" aria-label="Planned meals">
        {results.meals?.map((meal, index) => (
          <article
            key={meal.type}
            className="meal-card reveal-card"
            style={{ transitionDelay: `${index * 120}ms` }}
            role="listitem"
            aria-label={`${meal.type}: ${meal.name}`}
          >
            {/* Meal Type Badge */}
            <div className="meal-card__type">
              <span aria-hidden="true">{MEAL_ICONS[meal.type] || '🍽️'}</span>
              {meal.type}
            </div>

            {/* Name & Description */}
            <h3 className="meal-card__name">{meal.name}</h3>
            <p className="meal-card__description">{meal.description}</p>

            {/* Time Meta */}
            <div className="meal-card__meta">
              {meal.prepTime && (
                <div className="meal-card__meta-item">
                  <span className="meal-card__meta-icon" aria-hidden="true">⏱️</span>
                  <span>Prep: {meal.prepTime}</span>
                </div>
              )}
              {meal.cookTime && (
                <div className="meal-card__meta-item">
                  <span className="meal-card__meta-icon" aria-hidden="true">🔥</span>
                  <span>Cook: {meal.cookTime}</span>
                </div>
              )}
            </div>

            {/* Ingredients */}
            {meal.ingredients?.length > 0 && (
              <div>
                <p className="meal-card__ingredients-title">Ingredients</p>
                <ul className="meal-card__ingredients" aria-label={`Ingredients for ${meal.name}`}>
                  {meal.ingredients.map((ing, i) => (
                    <li key={i} className="meal-card__ingredient">
                      {ing}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* ── Grocery List ───────────────────────────────────────── */}
      {results.groceryList?.length > 0 && (
        <div className="grocery-section reveal">
          <div className="section-header">
            <h2 className="section-header__title">Grocery List</h2>
            <p className="section-header__subtitle">
              Everything you need — check items off as you shop
            </p>
          </div>

          <div className="grocery-grid" role="list" aria-label="Grocery categories">
            {results.groceryList.map((category, catIdx) => (
              <div
                key={catIdx}
                className="grocery-category reveal-card"
                style={{ transitionDelay: `${catIdx * 100}ms` }}
                role="listitem"
              >
                <h3 className="grocery-category__title">
                  {category.category}
                </h3>
                <ul className="grocery-list" aria-label={`Items in ${category.category}`}>
                  {category.items?.map((item, itemIdx) => {
                    const itemId = `${catIdx}-${itemIdx}`;
                    const isChecked = checkedItems.has(itemId);
                    return (
                      <li
                        key={itemIdx}
                        className={`grocery-item ${isChecked ? 'grocery-item--checked' : ''}`}
                      >
                        <div className="grocery-item__left">
                          <input
                            type="checkbox"
                            className="grocery-item__checkbox"
                            id={`grocery-${itemId}`}
                            checked={isChecked}
                            onChange={() => toggleItem(itemId)}
                            aria-label={`${isChecked ? 'Uncheck' : 'Check'} ${item.name}`}
                          />
                          <label
                            htmlFor={`grocery-${itemId}`}
                            className="grocery-item__name"
                          >
                            {item.name}
                          </label>
                          {item.quantity && (
                            <span className="grocery-item__quantity">
                              ({item.quantity})
                            </span>
                          )}
                        </div>
                        {item.estimatedCost != null && (
                          <span className="grocery-item__cost" aria-label={`Cost: $${item.estimatedCost.toFixed(2)}`}>
                            ${item.estimatedCost.toFixed(2)}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Substitutions ──────────────────────────────────────── */}
      {results.substitutions?.length > 0 && (
        <div className="substitutions-section reveal">
          <div className="section-header">
            <h2 className="section-header__title">Smart Substitutions</h2>
            <p className="section-header__subtitle">
              Alternative ingredients you can swap in
            </p>
          </div>

          <div
            className="substitutions-grid"
            role="list"
            aria-label="Ingredient substitutions"
          >
            {results.substitutions.map((sub, index) => (
              <div
                key={index}
                className="substitution-card reveal-card"
                style={{ transitionDelay: `${index * 100}ms` }}
                role="listitem"
                aria-label={`Replace ${sub.original} with ${sub.substitute}`}
              >
                <div className="substitution__original">
                  <p className="substitution__original-name">{sub.original}</p>
                </div>
                <span className="substitution__arrow" aria-hidden="true">
                  →
                </span>
                <div className="substitution__replacement">
                  <p className="substitution__replacement-name">{sub.substitute}</p>
                  {sub.reason && (
                    <p className="substitution__reason">{sub.reason}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Budget Breakdown ───────────────────────────────────── */}
      {results.budget && (
        <div className="budget-section reveal">
          <div className="section-header">
            <h2 className="section-header__title">Budget Breakdown</h2>
            <p className="section-header__subtitle">
              How your meals fit your budget
            </p>
          </div>

          <div className="budget-card">
            {/* Header */}
            <div className="budget-header">
              <div>
                <span className="budget-total" aria-label={`Total cost: $${results.budget.total?.toFixed(2)}`}>
                  ${results.budget.total?.toFixed(2)}
                </span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: '8px' }}>
                  of ${budget} budget
                </span>
              </div>
              <span className={feasibilityClass}>
                {results.budget.feasibility === 'within' && '✅ Within Budget'}
                {results.budget.feasibility === 'under' && '🎉 Under Budget'}
                {results.budget.feasibility === 'over' && '⚠️ Over Budget'}
              </span>
            </div>

            {/* Meter */}
            <div
              className="budget-meter"
              role="progressbar"
              aria-valuenow={budgetPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Budget usage: ${Math.round(budgetPercentage)}%`}
            >
              <div
                className={`budget-meter__fill ${budgetPercentage > 100 ? 'budget-meter__fill--over' : ''}`}
                style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
              />
            </div>

            {/* Breakdown */}
            {results.budget.breakdown && (
              <ul className="budget-breakdown" aria-label="Cost breakdown by meal">
                {Object.entries(results.budget.breakdown).map(([meal, cost]) => (
                  <li key={meal} className="budget-breakdown__item">
                    <span className="budget-breakdown__label">
                      {MEAL_ICONS[meal] || '🍽️'} {meal.charAt(0).toUpperCase() + meal.slice(1)}
                    </span>
                    <span className="budget-breakdown__amount">
                      ${typeof cost === 'number' ? cost.toFixed(2) : cost}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {/* Tips */}
            {results.budget.tips?.length > 0 && (
              <div className="budget-tips">
                <h4 className="budget-tips__title">Money-Saving Tips</h4>
                <ul className="budget-tips__list" aria-label="Budget tips">
                  {results.budget.tips.map((tip, i) => (
                    <li key={i} className="budget-tips__item">
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Actions ────────────────────────────────────────────── */}
      <div className="result-actions">
        <button
          className="btn btn--secondary"
          onClick={onNewPlan}
          type="button"
          aria-label="Generate a new meal plan with different preferences"
        >
          🔄 New Plan
        </button>
        <button
          className="btn btn--primary"
          onClick={() => window.print()}
          type="button"
          aria-label="Print your meal plan"
        >
          🖨️ Print Plan
        </button>
        <button
          className="btn btn--ghost"
          onClick={onReset}
          type="button"
          aria-label="Go back to the home page"
        >
          ← Back to Home
        </button>
      </div>
    </section>
  );
}
