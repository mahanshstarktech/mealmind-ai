'use client';

/**
 * @fileoverview Multi-step meal planning form component.
 * 3-step wizard: Day & Basics → Dietary Preferences → Budget & Skill.
 * Features custom radio groups, checkbox tags, and range slider.
 */

import { useState, useCallback, useMemo } from 'react';

/** Total number of steps in the form wizard */
const TOTAL_STEPS = 3;

/** Available allergy options */
const ALLERGY_OPTIONS = [
  'Gluten', 'Dairy', 'Nuts', 'Eggs', 'Soy',
  'Shellfish', 'Fish', 'Sesame', 'Corn',
];

/**
 * Multi-step meal planning form.
 * @param {{
 *   formData: object,
 *   setFormData: (fn: (prev: object) => object) => void,
 *   onSubmit: (data: object) => void,
 *   onBack: () => void,
 * }} props
 * @returns {JSX.Element}
 */
export default function MealForm({ formData, setFormData, onSubmit, onBack }) {
  const [step, setStep] = useState(1);

  /** Updates a single form field. */
  const updateField = useCallback(
    (field, value) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [setFormData]
  );

  /** Toggles an allergy in the allergies array. */
  const toggleAllergy = useCallback(
    (allergy) => {
      setFormData((prev) => ({
        ...prev,
        allergies: prev.allergies.includes(allergy)
          ? prev.allergies.filter((a) => a !== allergy)
          : [...prev.allergies, allergy],
      }));
    },
    [setFormData]
  );

  /** Navigate to next step or submit. */
  const handleNext = useCallback(() => {
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
    } else {
      onSubmit(formData);
    }
  }, [step, formData, onSubmit]);

  /** Navigate to previous step. */
  const handlePrev = useCallback(() => {
    if (step > 1) {
      setStep((s) => s - 1);
    } else {
      onBack();
    }
  }, [step, onBack]);

  /** Check if current step is valid for navigation. */
  const isStepValid = useMemo(() => {
    switch (step) {
      case 1:
        return formData.dayType && formData.servings > 0;
      case 2:
        return formData.diet;
      case 3:
        return formData.budget >= 5;
      default:
        return true;
    }
  }, [step, formData]);

  return (
    <div className="form-card" role="form" aria-label="Meal planning wizard">
      {/* Step Indicator */}
      <nav className="step-indicator" aria-label="Form progress">
        {[1, 2, 3].map((s, index) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
            {index > 0 && (
              <div
                className={`step-line ${step > index ? 'step-line--active' : ''}`}
                aria-hidden="true"
              />
            )}
            <div
              className={`step-dot ${
                step === s
                  ? 'step-dot--active'
                  : step > s
                  ? 'step-dot--completed'
                  : ''
              }`}
              aria-current={step === s ? 'step' : undefined}
              aria-label={`Step ${s}${step > s ? ' (completed)' : step === s ? ' (current)' : ''}`}
            >
              {step > s ? '✓' : s}
            </div>
          </div>
        ))}
      </nav>

      {/* ── Step 1: Day & Basics ───────────────────────────────── */}
      {step === 1 && (
        <div className="form-step" key="step-1">
          <h3 className="form-step__title">Tell us about your day</h3>
          <p className="form-step__description">
            How busy is your day? This helps us tailor meal complexity.
          </p>

          {/* Day Type */}
          <div className="form-group">
            <label className="form-label" id="day-type-label">
              What kind of day are you having?
            </label>
            <div
              className="radio-group"
              role="radiogroup"
              aria-labelledby="day-type-label"
            >
              {[
                { value: 'busy', icon: '⚡', label: 'Busy' },
                { value: 'moderate', icon: '☀️', label: 'Moderate' },
                { value: 'relaxed', icon: '🧘', label: 'Relaxed' },
              ].map(({ value, icon, label }) => (
                <div className="radio-option" key={value}>
                  <input
                    type="radio"
                    name="dayType"
                    id={`day-${value}`}
                    value={value}
                    checked={formData.dayType === value}
                    onChange={() => updateField('dayType', value)}
                  />
                  <label className="radio-option__label" htmlFor={`day-${value}`}>
                    <span className="radio-option__icon" aria-hidden="true">
                      {icon}
                    </span>
                    <span className="radio-option__text">{label}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Servings */}
          <div className="form-group">
            <label className="form-label" htmlFor="servings-input">
              Number of servings
            </label>
            <input
              className="form-input"
              type="number"
              id="servings-input"
              name="servings"
              min={1}
              max={20}
              value={formData.servings}
              onChange={(e) =>
                updateField('servings', Math.max(1, Math.min(20, Number(e.target.value))))
              }
              aria-describedby="servings-hint"
            />
            <small id="servings-hint" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              How many people are you cooking for? (1-20)
            </small>
          </div>

          {/* Cuisine */}
          <div className="form-group">
            <label className="form-label" htmlFor="cuisine-select">
              Cuisine preference
            </label>
            <select
              className="form-select"
              id="cuisine-select"
              name="cuisine"
              value={formData.cuisine}
              onChange={(e) => updateField('cuisine', e.target.value)}
            >
              <option value="any">Any Cuisine</option>
              <option value="indian">🇮🇳 Indian</option>
              <option value="italian">🇮🇹 Italian</option>
              <option value="mexican">🇲🇽 Mexican</option>
              <option value="chinese">🇨🇳 Chinese</option>
              <option value="japanese">🇯🇵 Japanese</option>
              <option value="mediterranean">🫒 Mediterranean</option>
              <option value="american">🇺🇸 American</option>
              <option value="thai">🇹🇭 Thai</option>
              <option value="korean">🇰🇷 Korean</option>
              <option value="middle-eastern">🧆 Middle Eastern</option>
              <option value="french">🇫🇷 French</option>
            </select>
          </div>
        </div>
      )}

      {/* ── Step 2: Dietary Preferences ────────────────────────── */}
      {step === 2 && (
        <div className="form-step" key="step-2">
          <h3 className="form-step__title">Dietary Preferences</h3>
          <p className="form-step__description">
            Help us pick ingredients that work for you.
          </p>

          {/* Diet Type */}
          <div className="form-group">
            <label className="form-label" id="diet-label">
              Diet type
            </label>
            <div
              className="radio-group"
              role="radiogroup"
              aria-labelledby="diet-label"
            >
              {[
                { value: 'omnivore', icon: '🍖', label: 'Omnivore' },
                { value: 'vegetarian', icon: '🥗', label: 'Vegetarian' },
                { value: 'vegan', icon: '🌱', label: 'Vegan' },
                { value: 'pescatarian', icon: '🐟', label: 'Pescatarian' },
                { value: 'keto', icon: '🥑', label: 'Keto' },
                { value: 'paleo', icon: '🦴', label: 'Paleo' },
              ].map(({ value, icon, label }) => (
                <div className="radio-option" key={value}>
                  <input
                    type="radio"
                    name="diet"
                    id={`diet-${value}`}
                    value={value}
                    checked={formData.diet === value}
                    onChange={() => updateField('diet', value)}
                  />
                  <label className="radio-option__label" htmlFor={`diet-${value}`}>
                    <span className="radio-option__icon" aria-hidden="true">
                      {icon}
                    </span>
                    <span className="radio-option__text">{label}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Allergies */}
          <div className="form-group">
            <label className="form-label" id="allergies-label">
              Allergies / Restrictions
            </label>
            <div
              className="checkbox-group"
              role="group"
              aria-labelledby="allergies-label"
            >
              {ALLERGY_OPTIONS.map((allergy) => (
                <div className="checkbox-tag" key={allergy}>
                  <input
                    type="checkbox"
                    id={`allergy-${allergy.toLowerCase()}`}
                    checked={formData.allergies.includes(allergy)}
                    onChange={() => toggleAllergy(allergy)}
                  />
                  <label
                    className="checkbox-tag__label"
                    htmlFor={`allergy-${allergy.toLowerCase()}`}
                  >
                    {allergy}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Dislikes */}
          <div className="form-group">
            <label className="form-label" htmlFor="dislikes-input">
              Foods you dislike (optional)
            </label>
            <textarea
              className="form-textarea"
              id="dislikes-input"
              name="dislikes"
              placeholder="e.g., cilantro, mushrooms, olives..."
              value={formData.dislikes}
              onChange={(e) => updateField('dislikes', e.target.value)}
              maxLength={300}
              aria-describedby="dislikes-hint"
            />
            <small id="dislikes-hint" style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              We&apos;ll make sure to avoid these ingredients.
            </small>
          </div>
        </div>
      )}

      {/* ── Step 3: Budget & Skill ─────────────────────────────── */}
      {step === 3 && (
        <div className="form-step" key="step-3">
          <h3 className="form-step__title">Budget & Cooking Level</h3>
          <p className="form-step__description">
            Set your budget and let us match the complexity to your skill.
          </p>

          {/* Budget Slider */}
          <div className="form-group">
            <label className="form-label" htmlFor="budget-range">
              Daily food budget
            </label>
            <div className="range-wrapper">
              <div className="range-display">
                <span className="range-value" aria-live="polite">
                  ${formData.budget}
                </span>
                <span className="range-unit">USD / day</span>
              </div>
              <input
                type="range"
                id="budget-range"
                name="budget"
                min={5}
                max={200}
                step={5}
                value={formData.budget}
                onChange={(e) => updateField('budget', Number(e.target.value))}
                aria-valuemin={5}
                aria-valuemax={200}
                aria-valuenow={formData.budget}
                aria-valuetext={`$${formData.budget} per day`}
              />
            </div>
          </div>

          {/* Skill Level */}
          <div className="form-group">
            <label className="form-label" id="skill-label">
              Cooking skill level
            </label>
            <div
              className="radio-group"
              role="radiogroup"
              aria-labelledby="skill-label"
            >
              {[
                { value: 'beginner', icon: '🌟', label: 'Beginner' },
                { value: 'intermediate', icon: '👨‍🍳', label: 'Intermediate' },
                { value: 'advanced', icon: '🏆', label: 'Advanced' },
              ].map(({ value, icon, label }) => (
                <div className="radio-option" key={value}>
                  <input
                    type="radio"
                    name="skillLevel"
                    id={`skill-${value}`}
                    value={value}
                    checked={formData.skillLevel === value}
                    onChange={() => updateField('skillLevel', value)}
                  />
                  <label className="radio-option__label" htmlFor={`skill-${value}`}>
                    <span className="radio-option__icon" aria-hidden="true">
                      {icon}
                    </span>
                    <span className="radio-option__text">{label}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Available Time */}
          <div className="form-group">
            <label className="form-label" htmlFor="time-range">
              Available cooking time (total for all meals)
            </label>
            <div className="range-wrapper">
              <div className="range-display">
                <span className="range-value" aria-live="polite">
                  {formData.availableTime}
                </span>
                <span className="range-unit">minutes</span>
              </div>
              <input
                type="range"
                id="time-range"
                name="availableTime"
                min={10}
                max={180}
                step={10}
                value={formData.availableTime}
                onChange={(e) => updateField('availableTime', Number(e.target.value))}
                aria-valuemin={10}
                aria-valuemax={180}
                aria-valuenow={formData.availableTime}
                aria-valuetext={`${formData.availableTime} minutes`}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Navigation ─────────────────────────────────────────── */}
      <div className="form-nav">
        <button
          className="btn btn--ghost"
          onClick={handlePrev}
          type="button"
          aria-label={step === 1 ? 'Go back to home' : `Go back to step ${step - 1}`}
        >
          ← {step === 1 ? 'Home' : 'Back'}
        </button>

        <button
          className={`btn ${step === TOTAL_STEPS ? 'btn--primary btn--large' : 'btn--primary'}`}
          onClick={handleNext}
          type="button"
          disabled={!isStepValid}
          aria-label={
            step === TOTAL_STEPS
              ? 'Generate your meal plan'
              : `Continue to step ${step + 1}`
          }
        >
          {step === TOTAL_STEPS ? '✨ Generate Meal Plan' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
