// filepath: /Users/michalsnell/Desktop/afrika-tikkun-smart-main 2/src/lib/meal-helpers.ts
import { InventoryItem, RecipeSuggestion, CostOptimization, MealPlan } from "./types";

// Similar mock spark implementation as in ai-helpers.ts
const spark = {
  llmPrompt(strings: TemplateStringsArray, ...expr: any[]) {
    return strings.reduce((acc, s, i) => acc + s + (i < expr.length ? expr[i] : ''), '');
  },
  async llm(_prompt: string, _model?: string, _json?: boolean): Promise<string> {
    // Return empty JSON array string to satisfy existing JSON.parse usage
    if (typeof window !== 'undefined') {
      // eslint-disable-next-line no-console
      console.warn('Mock spark.llm called – returning empty result. Provide real implementation in ./spark.ts');
    }
    
    // Simulate a small delay to mimic API call
    await new Promise(resolve => setTimeout(resolve, 500));
    return '[]';
  }
};

// Recipe database with South African and nutritious meal options suitable for community feeding
const communityRecipeDatabase: Omit<RecipeSuggestion, 'id' | 'estimatedCost' | 'costPerServing' | 'availableIngredients'>[] = [
  {
    name: "Maize Meal Porridge with Vegetables",
    description: "Nutritious porridge with mixed vegetables - a healthy and filling meal",
    servings: 100,
    category: "breakfast",
    estimatedPrepTime: 40,
    difficulty: "easy",
    nutritionalScore: 7,
    ingredients: [
      { commodity: "Maize Meal", quantity: 15, uom: "kg", available: false },
      { commodity: "Mixed Vegetables", quantity: 8, uom: "kg", available: false },
      { commodity: "Onions", quantity: 3, uom: "kg", available: false },
      { commodity: "Salt", quantity: 0.2, uom: "kg", available: false }
    ],
    totalIngredients: 4
  },
  {
    name: "Chicken and Rice Stew",
    description: "Hearty chicken and rice stew with vegetables - provides complete protein and carbohydrates",
    servings: 100,
    category: "lunch",
    estimatedPrepTime: 60,
    difficulty: "medium",
    nutritionalScore: 8,
    ingredients: [
      { commodity: "Chicken", quantity: 12, uom: "kg", available: false },
      { commodity: "Rice", quantity: 10, uom: "kg", available: false },
      { commodity: "Mixed Vegetables", quantity: 8, uom: "kg", available: false },
      { commodity: "Onions", quantity: 2, uom: "kg", available: false },
      { commodity: "Tomato", quantity: 3, uom: "kg", available: false },
      { commodity: "Salt", quantity: 0.2, uom: "kg", available: false },
      { commodity: "Spices", quantity: 0.1, uom: "kg", available: false }
    ],
    totalIngredients: 7
  },
  {
    name: "Samp and Beans",
    description: "Traditional South African samp and beans - high in protein and fiber",
    servings: 100,
    category: "lunch",
    estimatedPrepTime: 90,
    difficulty: "easy",
    nutritionalScore: 7,
    ingredients: [
      { commodity: "Samp", quantity: 10, uom: "kg", available: false },
      { commodity: "Beans", quantity: 10, uom: "kg", available: false },
      { commodity: "Onions", quantity: 2, uom: "kg", available: false },
      { commodity: "Salt", quantity: 0.2, uom: "kg", available: false }
    ],
    totalIngredients: 4
  },
  {
    name: "Beef Stew with Vegetables",
    description: "Hearty beef stew packed with vegetables and protein",
    servings: 100,
    category: "dinner",
    estimatedPrepTime: 75,
    difficulty: "medium",
    nutritionalScore: 8,
    ingredients: [
      { commodity: "Beef", quantity: 12, uom: "kg", available: false },
      { commodity: "Potatoes", quantity: 10, uom: "kg", available: false },
      { commodity: "Carrots", quantity: 5, uom: "kg", available: false },
      { commodity: "Onions", quantity: 3, uom: "kg", available: false },
      { commodity: "Cabbage", quantity: 5, uom: "kg", available: false },
      { commodity: "Salt", quantity: 0.2, uom: "kg", available: false },
      { commodity: "Spices", quantity: 0.1, uom: "kg", available: false }
    ],
    totalIngredients: 7
  },
  {
    name: "Vegetable Soup",
    description: "Hearty vegetable soup with beans - nutritious and cost-effective",
    servings: 100,
    category: "lunch",
    estimatedPrepTime: 50,
    difficulty: "easy",
    nutritionalScore: 6,
    ingredients: [
      { commodity: "Mixed Vegetables", quantity: 15, uom: "kg", available: false },
      { commodity: "Beans", quantity: 5, uom: "kg", available: false },
      { commodity: "Onions", quantity: 3, uom: "kg", available: false },
      { commodity: "Tomato", quantity: 4, uom: "kg", available: false },
      { commodity: "Salt", quantity: 0.2, uom: "kg", available: false },
      { commodity: "Spices", quantity: 0.1, uom: "kg", available: false }
    ],
    totalIngredients: 6
  }
];

export async function generateRecipeSuggestions(inventory: InventoryItem[]): Promise<RecipeSuggestion[]> {
  const suggestions: RecipeSuggestion[] = [];

  for (const recipe of communityRecipeDatabase) {
    let totalCost = 0;
    let availableIngredients = 0;
    const enhancedIngredients = recipe.ingredients.map(ingredient => {
      // Find matching inventory item (flexible matching)
      const inventoryItem = inventory.find(item => 
        item.commodity.toLowerCase().includes(ingredient.commodity.toLowerCase()) ||
        ingredient.commodity.toLowerCase().includes(item.commodity.toLowerCase())
      );

      if (inventoryItem) {
        const hasStock = inventoryItem.currentStock >= ingredient.quantity;
        if (hasStock) {
          availableIngredients++;
          totalCost += (inventoryItem.unitCost || 0) * (ingredient.quantity || 0);
        }
        
        return {
          ...ingredient,
          available: hasStock,
          itemId: inventoryItem.id
        };
      }

      return {
        ...ingredient,
        available: false
      };
    });

    suggestions.push({
      id: `recipe-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...recipe,
      ingredients: enhancedIngredients,
      availableIngredients,
      estimatedCost: totalCost,
      costPerServing: totalCost / (recipe.servings || 1)
    });
  }

  // Sort by availability and cost efficiency
  return suggestions.sort((a, b) => {
    const aAvailabilityRatio = a.availableIngredients / a.totalIngredients;
    const bAvailabilityRatio = b.availableIngredients / b.totalIngredients;
    
    if (aAvailabilityRatio !== bAvailabilityRatio) {
      return bAvailabilityRatio - aAvailabilityRatio;
    }
    
    return a.costPerServing - b.costPerServing;
  });
}

export async function optimizeMealCost(
  mealPlan: Omit<MealPlan, 'id'>, 
  inventory: InventoryItem[]
): Promise<CostOptimization> {
  const prompt = `
    Analyze this meal plan and provide cost optimization suggestions:
    
    Meal: ${mealPlan.name}
    Description: ${mealPlan.description || 'None provided'}
    Servings: ${mealPlan.servings}
    Total Cost: R${mealPlan.totalCost?.toFixed(2)}
    Cost Per Serving: R${mealPlan.costPerServing?.toFixed(2)}
    
    Ingredients:
    ${mealPlan.ingredients.map(ing => 
      `- ${ing.commodity}: ${ing.quantityNeeded} ${ing.uom} @ R${(ing.unitCost || 0).toFixed(2)}/${ing.uom} = R${(ing.cost || 0).toFixed(2)}`
    ).join('\n')}
    
    Available Inventory:
    ${inventory.map(item => 
      `- ${item.commodity}: ${item.currentStock} ${item.uom} @ R${(item.unitCost || 0).toFixed(2)}/${item.uom} (Category: ${item.category})`
    ).join('\n')}
    
    Provide cost optimization suggestions focusing on:
    1. Ingredient substitutions using available cheaper alternatives
    2. Quantity adjustments to reduce waste
    3. Bulk purchasing recommendations
    4. Seasonal ingredient considerations
    
    Return optimization suggestions with estimated savings.
  `;

  try {
    const response = await spark.llm(prompt, "gpt-4o-mini", true);
    const analysis = JSON.parse(response);
    
    return {
      originalCost: mealPlan.totalCost,
      optimizedCost: analysis.optimizedCost || mealPlan.totalCost * 0.85,
      savings: analysis.savings || mealPlan.totalCost * 0.15,
      savingsPercentage: analysis.savingsPercentage || 15,
      suggestions: analysis.suggestions || [
        {
          type: 'substitute',
          description: 'Consider replacing premium ingredients with cost-effective alternatives',
          impact: mealPlan.totalCost * 0.07
        },
        {
          type: 'reduce',
          description: 'Adjust quantities to minimize waste based on consumption patterns',
          impact: mealPlan.totalCost * 0.03
        },
        {
          type: 'bulk_buy',
          description: 'Consider bulk purchasing for frequently used ingredients',
          impact: mealPlan.totalCost * 0.05
        }
      ]
    };
  } catch (error) {
    // Return default optimization data if the spark API call fails
    return {
      originalCost: mealPlan.totalCost,
      optimizedCost: mealPlan.totalCost * 0.85,
      savings: mealPlan.totalCost * 0.15,
      savingsPercentage: 15,
      suggestions: [
        {
          type: 'substitute',
          description: 'Consider replacing premium ingredients with cost-effective alternatives',
          impact: mealPlan.totalCost * 0.07
        },
        {
          type: 'reduce',
          description: 'Adjust quantities to minimize waste based on consumption patterns',
          impact: mealPlan.totalCost * 0.03
        },
        {
          type: 'bulk_buy',
          description: 'Consider bulk purchasing for frequently used ingredients',
          impact: mealPlan.totalCost * 0.05
        }
      ]
    };
  }
}

export function calculateNutritionalInfo(ingredients: MealPlan['ingredients']): MealPlan['nutritionalInfo'] {
  // Simplified nutritional calculation based on ingredient categories
  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fat = 0;

  ingredients.forEach(ing => {
    const quantity = ing.quantityNeeded;
    const commodityLower = ing.commodity.toLowerCase();
    
    // Basic nutritional estimates per 100g/100ml
    if (commodityLower.includes('meat') || commodityLower.includes('mince') || commodityLower.includes('chicken')) {
      calories += quantity * 250; // kcal per kg
      protein += quantity * 25;   // grams per kg
      fat += quantity * 15;       // grams per kg
    } 
    else if (commodityLower.includes('egg')) {
      // Average egg is about 50g, so multiplying for accurate kg-based calculation
      // One egg is ~70 kcal, ~6g protein, ~5g fat
      calories += quantity * 1400; // kcal per kg (70 kcal × 20 eggs per kg)
      protein += quantity * 120;   // grams per kg (6g × 20)
      fat += quantity * 100;       // grams per kg (5g × 20)
    } 
    else if (commodityLower.includes('pasta') || commodityLower.includes('bread') || commodityLower.includes('samp')) {
      calories += quantity * 350;  // kcal per kg
      carbs += quantity * 70;      // grams per kg
      protein += quantity * 10;    // grams per kg
    } 
    else if (commodityLower.includes('milk') || commodityLower.includes('margarine')) {
      calories += quantity * 60;   // kcal per 100g/ml
      fat += quantity * 4;         // grams per 100g/ml
      protein += quantity * 3;     // grams per 100g/ml
    } 
    else if (commodityLower.includes('carrot') || commodityLower.includes('pepper') || 
             commodityLower.includes('onion') || commodityLower.includes('vegetable')) {
      calories += quantity * 40;   // kcal per 100g
      carbs += quantity * 8;       // grams per 100g
      protein += quantity * 1;     // grams per 100g
    }
    // Default case for any other ingredients to ensure they contribute something
    else {
      calories += quantity * 50;   // kcal per 100g
      carbs += quantity * 5;       // grams per 100g
      protein += quantity * 1;     // grams per 100g
      fat += quantity * 0.5;       // grams per 100g
    }
  });

  return {
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fat: Math.round(fat * 10) / 10
  };
}

export function generateCookingInstructions(mealName: string, ingredients: MealPlan['ingredients']): string[] {
  // Simple cooking instructions based on meal name and ingredients
  const commonInstructions = [
    `Prepare all ingredients for ${mealName}.`,
    `Clean and chop vegetables.`,
    `Heat a large pot over medium heat.`,
    `Cook until ingredients are properly prepared.`,
    `Serve hot and enjoy!`
  ];
  
  // Add specific instructions based on ingredients
  if (ingredients.some(ing => ing.commodity.toLowerCase().includes('meat') || ing.commodity.toLowerCase().includes('mince'))) {
    commonInstructions.splice(2, 0, `Brown the meat in a pan with a little oil.`);
  }
  
  if (ingredients.some(ing => ing.commodity.toLowerCase().includes('onion'))) {
    commonInstructions.splice(3, 0, `Sauté onions until translucent.`);
  }
  
  if (ingredients.some(ing => ing.commodity.toLowerCase().includes('pasta') || ing.commodity.toLowerCase().includes('rice'))) {
    commonInstructions.splice(commonInstructions.length - 1, 0, `Cook pasta/rice according to package instructions and combine with other ingredients.`);
  }
  
  return commonInstructions;
}

export function getMealPlanningInsights(inventory: InventoryItem[], mealPlans: MealPlan[]): {
  totalMealsPlanned: number;
  avgCostPerServing: number;
  mostUsedIngredients: { commodity: string; usageCount: number }[];
  costTrends: { efficient: string[]; expensive: string[] };
  stockUtilization: number;
} {
  const totalMealsPlanned = mealPlans.length;
  const avgCostPerServing = mealPlans.length > 0 
    ? mealPlans.reduce((sum, plan) => sum + (plan.costPerServing || 0), 0) / mealPlans.length 
    : 0;

  // Track ingredient usage
  const ingredientUsage = new Map<string, number>();
  mealPlans.forEach(plan => {
    plan.ingredients.forEach(ing => {
      const current = ingredientUsage.get(ing.commodity) || 0;
      ingredientUsage.set(ing.commodity, current + 1);
    });
  });

  const mostUsedIngredients = Array.from(ingredientUsage.entries())
    .map(([commodity, usageCount]) => ({ commodity, usageCount }))
    .sort((a, b) => b.usageCount - a.usageCount)
    .slice(0, 5);

  // Analyze cost efficiency
  const mealCosts = mealPlans.map(plan => ({
    name: plan.name,
    costPerServing: plan.costPerServing || 0
  })).sort((a, b) => a.costPerServing - b.costPerServing);

  const efficient = mealCosts.slice(0, 3).map(m => m.name);
  const expensive = mealCosts.slice(-3).map(m => m.name);

  // Calculate stock utilization
  const usedIngredients = new Set(
    mealPlans.flatMap(plan => plan.ingredients.map(ing => ing.itemId))
  );
  const stockUtilization = inventory.length > 0 ? (usedIngredients.size / inventory.length) * 100 : 0;

  return {
    totalMealsPlanned,
    avgCostPerServing,
    mostUsedIngredients,
    costTrends: { efficient, expensive },
    stockUtilization
  };
}
