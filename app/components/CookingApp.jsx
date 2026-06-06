'use client';

/**
 * @fileoverview Main CookingApp client component.
 * Manages the overall application state, scroll-reveal animations,
 * and coordinates the Hero, MealForm, and MealPlanResults sections.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import Hero from './Hero';
import MealForm from './MealForm';
import MealPlanResults from './MealPlanResults';

/** Default form values */
const INITIAL_FORM_DATA = {
  dayType: 'moderate',
  servings: 2,
  cuisine: 'any',
  diet: 'omnivore',
  allergies: [],
  dislikes: '',
  budget: 30,
  skillLevel: 'intermediate',
  availableTime: 60,
};

/**
 * Root client component that orchestrates the cooking planner experience.
 * @returns {JSX.Element}
 */
export default function CookingApp() {
  // ── State ───────────────────────────────────────────────────
  const [view, setView] = useState('hero'); // 'hero' | 'form' | 'loading' | 'results'
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');
  const resultsRef = useRef(null);

  // ── Scroll Reveal Observer ──────────────────────────────────
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal--visible');
            // Also handle staggered children
            const children = entry.target.querySelectorAll('.reveal-card');
            children.forEach((child, index) => {
              setTimeout(() => {
                child.classList.add('reveal-card--visible');
              }, index * 120);
            });
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe all elements with .reveal class
    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [view, results]);

  // ── Auto-scroll to results ──────────────────────────────────
  useEffect(() => {
    if (view === 'results' && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [view]);

  // ── Handlers ────────────────────────────────────────────────
  const handleGetStarted = useCallback(() => {
    setView('form');
    setError('');
  }, []);

  const handleFormSubmit = useCallback(async (data) => {
    setView('loading');
    setError('');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to generate meal plan.');
      }

      setResults(result.data);
      setView('results');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      setView('form');
    }
  }, []);

  const handleReset = useCallback(() => {
    setView('hero');
    setFormData(INITIAL_FORM_DATA);
    setResults(null);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNewPlan = useCallback(() => {
    setView('form');
    setResults(null);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // ── Render ──────────────────────────────────────────────────
  return (
    <div className="app-wrapper">
      {/* Hero — always visible as the landing section */}
      {view === 'hero' && <Hero onGetStarted={handleGetStarted} />}

      {/* Error Banner */}
      {error && (
        <div className="error-banner" role="alert" aria-live="assertive">
          <span className="error-banner__icon" aria-hidden="true">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      {/* Form */}
      {view === 'form' && (
        <section className="form-section" aria-label="Meal Planning Form">
          <div className="container">
            <div className="section-header reveal">
              <h2 className="section-header__title">Plan Your Meals</h2>
              <p className="section-header__subtitle">
                Tell us about your day and preferences
              </p>
            </div>
            <MealForm
              formData={formData}
              setFormData={setFormData}
              onSubmit={handleFormSubmit}
              onBack={handleReset}
            />
          </div>
        </section>
      )}

      {/* Loading */}
      {view === 'loading' && (
        <section
          className="loading-section"
          aria-label="Generating meal plan"
          aria-live="polite"
          aria-busy="true"
        >
          <div className="loading-spinner" role="status">
            <span className="sr-only">Generating your meal plan...</span>
          </div>
          <p className="loading-text">Crafting your perfect meal plan...</p>
          <p className="loading-subtext">
            Our AI is considering your preferences, budget, and schedule
          </p>
        </section>
      )}

      {/* Results */}
      {view === 'results' && results && (
        <div ref={resultsRef}>
          <MealPlanResults
            results={results}
            budget={formData.budget}
            onNewPlan={handleNewPlan}
            onReset={handleReset}
          />
        </div>
      )}

      {/* Footer */}
      <footer className="footer" role="contentinfo">
        <p>
          Built with ❤️ using{' '}
          <a href="https://nextjs.org" target="_blank" rel="noopener noreferrer">
            Next.js
          </a>{' '}
          &{' '}
          <a href="https://ai.google.dev" target="_blank" rel="noopener noreferrer">
            Gemini AI
          </a>
        </p>
      </footer>
    </div>
  );
}
