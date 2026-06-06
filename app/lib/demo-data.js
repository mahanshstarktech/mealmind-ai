/**
 * @fileoverview Demo/fallback meal plan data.
 * Used when the Gemini API key is not configured (e.g., demo mode).
 * This ensures the app can be fully tested and evaluated without an API key.
 */

/**
 * Generates a demo meal plan response based on user preferences.
 * @param {object} formData - User's form input
 * @returns {object} A structured meal plan matching the API response schema
 */
export function generateDemoResponse(formData) {
  const isVeg = ['vegetarian', 'vegan'].includes(formData.diet);
  const budget = Number(formData.budget) || 30;
  const servings = Number(formData.servings) || 2;

  return {
    meals: [
      {
        type: 'breakfast',
        name: isVeg ? 'Avocado & Chickpea Toast Bowl' : 'Smoked Salmon Eggs Benedict',
        description: isVeg
          ? 'Crispy sourdough topped with mashed avocado, roasted chickpeas, cherry tomatoes, and a drizzle of tahini lemon dressing.'
          : 'Perfectly poached eggs on toasted English muffins with smoked salmon, hollandaise sauce, and fresh dill.',
        ingredients: isVeg
          ? ['Sourdough bread', 'Avocado', 'Chickpeas', 'Cherry tomatoes', 'Tahini', 'Lemon', 'Olive oil', 'Paprika']
          : ['English muffins', 'Eggs', 'Smoked salmon', 'Butter', 'Lemon juice', 'Dill', 'Black pepper'],
        prepTime: '10 min',
        cookTime: '15 min',
      },
      {
        type: 'lunch',
        name: isVeg ? 'Mediterranean Quinoa Power Bowl' : 'Thai Basil Chicken Stir-Fry',
        description: isVeg
          ? 'Fluffy quinoa with roasted vegetables, kalamata olives, cucumber, feta crumbles, and a herby lemon vinaigrette.'
          : 'Wok-tossed chicken with fresh Thai basil, bell peppers, chili, and garlic over jasmine rice.',
        ingredients: isVeg
          ? ['Quinoa', 'Bell peppers', 'Zucchini', 'Kalamata olives', 'Cucumber', 'Feta cheese', 'Lemon', 'Oregano']
          : ['Chicken breast', 'Thai basil', 'Bell peppers', 'Garlic', 'Chili', 'Soy sauce', 'Jasmine rice', 'Fish sauce'],
        prepTime: '15 min',
        cookTime: '20 min',
      },
      {
        type: 'dinner',
        name: isVeg ? 'Creamy Coconut Lentil Curry' : 'Pan-Seared Salmon with Herb Risotto',
        description: isVeg
          ? 'Rich and warming red lentil curry simmered in coconut milk with spinach, served with basmati rice and naan.'
          : 'Crispy-skin Atlantic salmon on a bed of creamy Parmesan risotto with sautéed asparagus and lemon butter.',
        ingredients: isVeg
          ? ['Red lentils', 'Coconut milk', 'Spinach', 'Onion', 'Garlic', 'Ginger', 'Turmeric', 'Cumin', 'Basmati rice']
          : ['Salmon fillet', 'Arborio rice', 'Parmesan', 'Asparagus', 'Butter', 'White wine', 'Lemon', 'Thyme'],
        prepTime: '15 min',
        cookTime: '35 min',
      },
    ],
    groceryList: [
      {
        category: '🥬 Produce',
        items: [
          { name: 'Avocado', quantity: `${servings}`, estimatedCost: 2.5 * servings },
          { name: 'Spinach (bunch)', quantity: '1', estimatedCost: 2.99 },
          { name: 'Bell peppers', quantity: `${servings + 1}`, estimatedCost: 1.5 * (servings + 1) },
          { name: 'Cherry tomatoes', quantity: '1 pint', estimatedCost: 3.49 },
          { name: 'Onions', quantity: '2', estimatedCost: 1.2 },
          { name: 'Garlic', quantity: '1 head', estimatedCost: 0.75 },
          { name: 'Lemon', quantity: '2', estimatedCost: 1.0 },
        ],
      },
      {
        category: '🥩 Protein',
        items: isVeg
          ? [
              { name: 'Chickpeas (canned)', quantity: '2 cans', estimatedCost: 2.58 },
              { name: 'Red lentils', quantity: '1 lb', estimatedCost: 3.49 },
              { name: 'Quinoa', quantity: '1 lb', estimatedCost: 4.99 },
            ]
          : [
              { name: 'Salmon fillet', quantity: `${servings} pieces`, estimatedCost: 8.99 * servings },
              { name: 'Chicken breast', quantity: `${servings} pieces`, estimatedCost: 4.99 },
              { name: 'Eggs', quantity: '1 dozen', estimatedCost: 3.99 },
            ],
      },
      {
        category: '🧈 Dairy & Pantry',
        items: [
          { name: 'Coconut milk', quantity: '1 can', estimatedCost: 2.49 },
          { name: 'Olive oil', quantity: '1 bottle', estimatedCost: 5.99 },
          { name: 'Soy sauce', quantity: '1 bottle', estimatedCost: 3.29 },
          { name: 'Basmati rice', quantity: '2 lb', estimatedCost: 4.49 },
        ],
      },
    ],
    substitutions: [
      {
        original: isVeg ? 'Quinoa' : 'Salmon',
        substitute: isVeg ? 'Couscous or Bulgur wheat' : 'Trout or Arctic Char',
        reason: 'Similar texture and nutritional profile at a lower price point.',
      },
      {
        original: 'Olive oil',
        substitute: 'Avocado oil',
        reason: 'Higher smoke point, better for high-heat cooking.',
      },
      {
        original: isVeg ? 'Feta cheese' : 'Parmesan',
        substitute: isVeg ? 'Nutritional yeast' : 'Pecorino Romano',
        reason: isVeg ? 'Vegan-friendly alternative with umami flavor.' : 'Sharper flavor so less is needed, reducing cost.',
      },
      {
        original: 'Fresh herbs (basil, dill)',
        substitute: 'Dried herbs (½ the amount)',
        reason: 'Longer shelf life and significantly cheaper per serving.',
      },
    ],
    budget: {
      total: Math.min(budget * 0.85, budget),
      breakdown: {
        breakfast: Math.round(budget * 0.2 * 100) / 100,
        lunch: Math.round(budget * 0.3 * 100) / 100,
        dinner: Math.round(budget * 0.35 * 100) / 100,
      },
      feasibility: budget >= 25 ? 'within' : 'over',
      tips: [
        'Buy seasonal produce for 20-40% savings',
        'Purchase grains and legumes in bulk for better value',
        `Cook ${servings} servings at once to reduce per-meal cost`,
        'Use frozen vegetables — they are just as nutritious and cheaper',
      ],
    },
  };
}
