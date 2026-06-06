/**
 * @fileoverview API route for generating AI-powered meal plans.
 * Uses the Google Gemini API for generation, with a demo fallback.
 *
 * POST /api/generate
 * - Validates user input
 * - Calls Gemini 2.0 Flash for meal plan generation
 * - Returns structured JSON with meals, grocery list, substitutions, and budget
 */

import { NextResponse } from 'next/server';
import { validateFormData, sanitizeString } from '@/app/lib/validators';
import { generateDemoResponse } from '@/app/lib/demo-data';

/** Gemini API configuration */
const GEMINI_MODEL = 'gemini-2.0-flash';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

/**
 * Constructs the meal planning prompt for the Gemini model.
 * @param {object} data - Validated form data
 * @returns {string} The formatted prompt
 */
function buildPrompt(data) {
  const allergiesText =
    data.allergies?.length > 0
      ? `Allergies/restrictions: ${data.allergies.join(', ')}`
      : 'No known allergies';

  return `You are an expert nutritionist and meal planner. Create a personalized cooking to-do list for a ${data.dayType} day.

USER PROFILE:
- Day type: ${data.dayType}
- Servings needed: ${data.servings} people
- Cuisine preference: ${data.cuisine || 'any'}
- Diet: ${data.diet}
- ${allergiesText}
- Dislikes: ${data.dislikes || 'None specified'}
- Budget: $${data.budget} total for all meals
- Cooking skill: ${data.skillLevel || 'intermediate'}
- Available cooking time: ${data.availableTime || 60} minutes total

RESPOND ONLY WITH VALID JSON matching this exact schema (no markdown, no code blocks):
{
  "meals": [
    {
      "type": "breakfast" | "lunch" | "dinner",
      "name": "string - creative dish name",
      "description": "string - 1-2 sentence appetizing description",
      "ingredients": ["string array of required ingredients"],
      "prepTime": "string e.g. '10 min'",
      "cookTime": "string e.g. '15 min'"
    }
  ],
  "groceryList": [
    {
      "category": "string with emoji prefix e.g. '🥬 Produce'",
      "items": [
        {
          "name": "string",
          "quantity": "string with unit",
          "estimatedCost": number
        }
      ]
    }
  ],
  "substitutions": [
    {
      "original": "string - ingredient to substitute",
      "substitute": "string - replacement ingredient",
      "reason": "string - why this substitution works"
    }
  ],
  "budget": {
    "total": number,
    "breakdown": { "breakfast": number, "lunch": number, "dinner": number },
    "feasibility": "within" | "over" | "under",
    "tips": ["string array of 3-4 money-saving tips"]
  }
}

Provide exactly 3 meals (breakfast, lunch, dinner), 3-4 grocery categories, 3-5 substitutions, and realistic budget estimates in USD. Make the meals practical, delicious, and aligned with the user's constraints.`;
}

/**
 * Calls the Gemini API to generate a meal plan.
 * @param {string} prompt - The formatted prompt
 * @param {string} apiKey - The Gemini API key
 * @returns {Promise<object>} Parsed meal plan response
 */
async function callGeminiAPI(prompt, apiKey) {
  const url = `${GEMINI_API_BASE}/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      `Gemini API error (${response.status}): ${errorData?.error?.message || 'Unknown error'}`
    );
  }

  const result = await response.json();

  // Extract text from Gemini response
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API');
  }

  // Parse the JSON response, stripping any markdown code fences
  const cleanedText = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  return JSON.parse(cleanedText);
}

/**
 * POST handler — generates a meal plan from user preferences.
 * @param {Request} request
 * @returns {Promise<NextResponse>}
 */
export async function POST(request) {
  try {
    // Parse request body
    const body = await request.json().catch(() => null);

    if (!body) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body.' },
        { status: 400 }
      );
    }

    // Sanitize string fields
    const sanitizedData = {
      ...body,
      dislikes: sanitizeString(body.dislikes || '', 300),
      cuisine: sanitizeString(body.cuisine || 'any', 50),
    };

    // Validate
    const { valid, errors } = validateFormData(sanitizedData);
    if (!valid) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    // Check for API key
    const apiKey = process.env.GEMINI_API_KEY;

    let mealPlan;

    if (apiKey && apiKey !== 'your_api_key_here') {
      // Use Gemini API
      const prompt = buildPrompt(sanitizedData);
      mealPlan = await callGeminiAPI(prompt, apiKey);
    } else {
      // Demo mode — generate mock response
      console.info('[MealMind] No GEMINI_API_KEY configured. Using demo mode.');
      // Simulate slight delay for realistic UX
      await new Promise((resolve) => setTimeout(resolve, 1200));
      mealPlan = generateDemoResponse(sanitizedData);
    }

    return NextResponse.json({ success: true, data: mealPlan });
  } catch (error) {
    console.error('[MealMind] Generation error:', error.message);

    // Don't expose internal errors to the client
    const isGeminiError = error.message?.includes('Gemini API');
    return NextResponse.json(
      {
        error: isGeminiError
          ? 'AI service is temporarily unavailable. Please try again.'
          : 'An unexpected error occurred. Please try again.',
      },
      { status: isGeminiError ? 502 : 500 }
    );
  }
}

/**
 * Reject non-POST methods with 405.
 */
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed. Use POST.' },
    { status: 405 }
  );
}
