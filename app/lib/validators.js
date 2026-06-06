/**
 * @fileoverview Input validation and sanitization utilities.
 * Prevents injection attacks and ensures data integrity.
 */

/** Allowed values for enum-type fields */
const ALLOWED_VALUES = {
  dayType: ['busy', 'moderate', 'relaxed'],
  diet: ['omnivore', 'vegetarian', 'vegan', 'pescatarian', 'keto', 'paleo'],
  skillLevel: ['beginner', 'intermediate', 'advanced'],
  cuisine: [
    'any',
    'indian',
    'italian',
    'mexican',
    'chinese',
    'japanese',
    'mediterranean',
    'american',
    'thai',
    'korean',
    'middle-eastern',
    'french',
  ],
};

/**
 * Sanitizes a string to prevent XSS and injection attacks.
 * @param {string} input - Raw user input
 * @param {number} [maxLength=500] - Maximum allowed length
 * @returns {string} Sanitized string
 */
export function sanitizeString(input, maxLength = 500) {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .slice(0, maxLength)
    .replace(/[<>]/g, '') // Strip angle brackets
    .replace(/javascript:/gi, '') // Strip JS protocol
    .replace(/on\w+\s*=/gi, ''); // Strip event handlers
}

/**
 * Validates the complete form data object.
 * @param {object} data - Form data from the client
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateFormData(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { valid: false, errors: ['Invalid request body.'] };
  }

  // Day type
  if (!ALLOWED_VALUES.dayType.includes(data.dayType)) {
    errors.push(`Invalid day type. Must be one of: ${ALLOWED_VALUES.dayType.join(', ')}`);
  }

  // Servings
  const servings = Number(data.servings);
  if (!Number.isInteger(servings) || servings < 1 || servings > 20) {
    errors.push('Servings must be a whole number between 1 and 20.');
  }

  // Cuisine
  if (data.cuisine && !ALLOWED_VALUES.cuisine.includes(data.cuisine)) {
    errors.push(`Invalid cuisine preference.`);
  }

  // Diet
  if (!ALLOWED_VALUES.diet.includes(data.diet)) {
    errors.push(`Invalid diet type. Must be one of: ${ALLOWED_VALUES.diet.join(', ')}`);
  }

  // Allergies — must be an array of strings
  if (data.allergies) {
    if (!Array.isArray(data.allergies)) {
      errors.push('Allergies must be an array.');
    } else if (data.allergies.length > 20) {
      errors.push('Too many allergies specified.');
    }
  }

  // Budget
  const budget = Number(data.budget);
  if (isNaN(budget) || budget < 5 || budget > 500) {
    errors.push('Budget must be between $5 and $500.');
  }

  // Skill level
  if (data.skillLevel && !ALLOWED_VALUES.skillLevel.includes(data.skillLevel)) {
    errors.push('Invalid skill level.');
  }

  // Available time (minutes)
  if (data.availableTime) {
    const time = Number(data.availableTime);
    if (isNaN(time) || time < 10 || time > 480) {
      errors.push('Available time must be between 10 and 480 minutes.');
    }
  }

  return { valid: errors.length === 0, errors };
}
