/**
 * @fileoverview Tests for input validation utilities.
 * Ensures security (sanitization) and business rule enforcement.
 */

import { sanitizeString, validateFormData } from '@/app/lib/validators';

describe('sanitizeString', () => {
  it('should trim whitespace', () => {
    expect(sanitizeString('  hello  ')).toBe('hello');
  });

  it('should strip HTML angle brackets', () => {
    expect(sanitizeString('<script>alert("xss")</script>')).toBe('scriptalert("xss")/script');
  });

  it('should strip javascript: protocol', () => {
    expect(sanitizeString('javascript:alert(1)')).toBe('alert(1)');
  });

  it('should strip event handlers', () => {
    const result = sanitizeString('onerror=alert(1)');
    // The regex strips "onerror=" leaving the function call
    expect(result).not.toContain('onerror=');
  });

  it('should enforce max length', () => {
    const longString = 'a'.repeat(1000);
    expect(sanitizeString(longString, 100)).toHaveLength(100);
  });

  it('should return empty string for non-string input', () => {
    expect(sanitizeString(null)).toBe('');
    expect(sanitizeString(undefined)).toBe('');
    expect(sanitizeString(123)).toBe('');
  });
});

describe('validateFormData', () => {
  const validData = {
    dayType: 'moderate',
    servings: 2,
    cuisine: 'any',
    diet: 'omnivore',
    allergies: [],
    budget: 30,
    skillLevel: 'intermediate',
    availableTime: 60,
  };

  it('should accept valid data', () => {
    const result = validateFormData(validData);
    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it('should reject null input', () => {
    const result = validateFormData(null);
    expect(result.valid).toBe(false);
  });

  it('should reject invalid day type', () => {
    const result = validateFormData({ ...validData, dayType: 'chaotic' });
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('day type'))).toBe(true);
  });

  it('should reject servings out of range', () => {
    expect(validateFormData({ ...validData, servings: 0 }).valid).toBe(false);
    expect(validateFormData({ ...validData, servings: 21 }).valid).toBe(false);
  });

  it('should reject invalid diet', () => {
    const result = validateFormData({ ...validData, diet: 'breatharian' });
    expect(result.valid).toBe(false);
  });

  it('should reject budget out of range', () => {
    expect(validateFormData({ ...validData, budget: 3 }).valid).toBe(false);
    expect(validateFormData({ ...validData, budget: 600 }).valid).toBe(false);
  });

  it('should accept valid allergies array', () => {
    const result = validateFormData({ ...validData, allergies: ['Gluten', 'Dairy'] });
    expect(result.valid).toBe(true);
  });

  it('should reject non-array allergies', () => {
    const result = validateFormData({ ...validData, allergies: 'Gluten' });
    expect(result.valid).toBe(false);
  });

  it('should collect multiple errors', () => {
    const result = validateFormData({
      ...validData,
      dayType: 'invalid',
      diet: 'invalid',
      budget: 1,
    });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });
});
