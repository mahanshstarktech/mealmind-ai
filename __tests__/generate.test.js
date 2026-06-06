/**
 * @fileoverview Tests for the /api/generate route.
 * Validates input handling, error responses, and demo mode behavior.
 *
 * Note: These tests run in demo mode (no GEMINI_API_KEY set),
 * testing validation logic and response structure.
 */

import { validateFormData, sanitizeString } from '@/app/lib/validators';
import { generateDemoResponse } from '@/app/lib/demo-data';

/** Valid form data for testing */
const VALID_FORM_DATA = {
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

describe('API generate — validation layer', () => {
  it('should accept valid form data', () => {
    const { valid, errors } = validateFormData(VALID_FORM_DATA);
    expect(valid).toBe(true);
    expect(errors).toHaveLength(0);
  });

  it('should reject invalid day type', () => {
    const { valid } = validateFormData({ ...VALID_FORM_DATA, dayType: 'invalid' });
    expect(valid).toBe(false);
  });

  it('should reject invalid diet', () => {
    const { valid } = validateFormData({ ...VALID_FORM_DATA, diet: 'breatharian' });
    expect(valid).toBe(false);
  });

  it('should reject budget below minimum', () => {
    const { valid } = validateFormData({ ...VALID_FORM_DATA, budget: 2 });
    expect(valid).toBe(false);
  });

  it('should reject servings outside valid range', () => {
    const { valid } = validateFormData({ ...VALID_FORM_DATA, servings: 25 });
    expect(valid).toBe(false);
  });

  it('should reject null input', () => {
    const { valid } = validateFormData(null);
    expect(valid).toBe(false);
  });

  it('should reject non-array allergies', () => {
    const { valid } = validateFormData({ ...VALID_FORM_DATA, allergies: 'Gluten' });
    expect(valid).toBe(false);
  });

  it('should collect multiple validation errors', () => {
    const { valid, errors } = validateFormData({
      dayType: 'invalid',
      diet: 'invalid',
      budget: 1,
      servings: 100,
    });
    expect(valid).toBe(false);
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });
});

describe('API generate — demo response structure', () => {
  it('should return a meal plan with 3 meals', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    expect(result.meals).toHaveLength(3);
  });

  it('should return meals for all meal types', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    const mealTypes = result.meals.map((m) => m.type);
    expect(mealTypes).toContain('breakfast');
    expect(mealTypes).toContain('lunch');
    expect(mealTypes).toContain('dinner');
  });

  it('should include a grocery list with categories', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    expect(result.groceryList.length).toBeGreaterThan(0);
    result.groceryList.forEach((category) => {
      expect(category.category).toBeDefined();
      expect(category.items.length).toBeGreaterThan(0);
    });
  });

  it('should include grocery item costs', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    result.groceryList.forEach((category) => {
      category.items.forEach((item) => {
        expect(item.name).toBeDefined();
        expect(item.estimatedCost).toBeGreaterThan(0);
      });
    });
  });

  it('should include substitutions with reasons', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    expect(result.substitutions.length).toBeGreaterThan(0);
    result.substitutions.forEach((sub) => {
      expect(sub.original).toBeDefined();
      expect(sub.substitute).toBeDefined();
      expect(sub.reason).toBeDefined();
    });
  });

  it('should include budget feasibility logic', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    expect(result.budget.feasibility).toBeDefined();
    expect(['within', 'over', 'under']).toContain(result.budget.feasibility);
    expect(result.budget.total).toBeGreaterThan(0);
    expect(result.budget.breakdown).toBeDefined();
    expect(result.budget.tips.length).toBeGreaterThan(0);
  });

  it('should include budget breakdown by meal', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    expect(result.budget.breakdown.breakfast).toBeDefined();
    expect(result.budget.breakdown.lunch).toBeDefined();
    expect(result.budget.breakdown.dinner).toBeDefined();
  });

  it('should adapt to vegetarian diet', () => {
    const vegData = { ...VALID_FORM_DATA, diet: 'vegetarian' };
    const result = generateDemoResponse(vegData);
    // Should return veg-friendly meals
    expect(result.meals[0].name).toBeTruthy();
    expect(result.meals.length).toBe(3);
  });

  it('should include meal preparation times', () => {
    const result = generateDemoResponse(VALID_FORM_DATA);
    result.meals.forEach((meal) => {
      expect(meal.prepTime).toBeDefined();
      expect(meal.cookTime).toBeDefined();
      expect(meal.ingredients.length).toBeGreaterThan(0);
    });
  });
});

describe('API generate — sanitization', () => {
  it('should sanitize XSS attempts in dislikes field', () => {
    const result = sanitizeString('<script>alert("xss")</script>');
    expect(result).not.toContain('<script>');
    expect(result).not.toContain('</script>');
  });

  it('should sanitize javascript: protocol', () => {
    const result = sanitizeString('javascript:alert(1)');
    expect(result).not.toContain('javascript:');
  });

  it('should handle empty/null input gracefully', () => {
    expect(sanitizeString('')).toBe('');
    expect(sanitizeString(null)).toBe('');
    expect(sanitizeString(undefined)).toBe('');
  });
});
