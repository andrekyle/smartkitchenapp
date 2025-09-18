
const { app } = require('@azure/functions');

/**
 * Generate meal suggestions based on available inventory
 * @param {Object} request - HTTP request containing inventory data and preferences
 * @returns {Object} Meal suggestions based on available inventory
 */
app.http('mealSuggestions', {
    methods: ['POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        try {
            // Parse the request body
            const requestBody = await request.json();
            const { inventory, preferences } = requestBody;

            if (!inventory || !Array.isArray(inventory)) {
                return {
                    status: 400,
                    body: JSON.stringify({ 
                        error: 'Bad Request', 
                        message: 'Invalid inventory data. Expected an array.'
                    })
                };
            }

            // Generate meal suggestions based on available inventory
            const mealSuggestions = generateMealSuggestions(inventory, preferences || {});

            return {
                status: 200,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(mealSuggestions)
            };
        } catch (error) {
            context.error(`Error in mealSuggestions: ${error.message}`);
            return {
                status: 500,
                body: JSON.stringify({ 
                    error: 'Internal Server Error',
                    message: 'An error occurred while generating meal suggestions.'
                })
            };
        }
    }
});

/**
 * Generate meal suggestions based on available inventory
 * @param {Array} inventory - Array of inventory items
 * @param {Object} preferences - Meal preferences (optional)
 * @returns {Object} Meal suggestions
 */
function generateMealSuggestions(inventory, preferences = {}) {
    // Group inventory items by category for easier meal planning
    const categorizedItems = {
        proteins: inventory.filter(item => 
            ['chicken', 'beef', 'fish', 'eggs', 'beans', 'tofu'].some(
                protein => item.commodity.toLowerCase().includes(protein)
            )
        ),
        carbs: inventory.filter(item => 
            ['rice', 'potato', 'pasta', 'bread', 'flour'].some(
                carb => item.commodity.toLowerCase().includes(carb)
            )
        ),
        vegetables: inventory.filter(item => 
            ['vegetable', 'carrot', 'tomato', 'onion', 'spinach', 'cabbage'].some(
                veg => item.commodity.toLowerCase().includes(veg)
            )
        ),
        fruits: inventory.filter(item => 
            ['fruit', 'apple', 'banana', 'orange', 'grape'].some(
                fruit => item.commodity.toLowerCase().includes(fruit)
            )
        ),
        dairy: inventory.filter(item => 
            ['milk', 'cheese', 'yogurt', 'butter'].some(
                dairy => item.commodity.toLowerCase().includes(dairy)
            )
        ),
        spices: inventory.filter(item => 
            ['spice', 'salt', 'pepper', 'herb'].some(
                spice => item.commodity.toLowerCase().includes(spice)
            )
        )
    };

    // Generate meal suggestions (sample implementation)
    const breakfastSuggestions = generateBreakfastSuggestions(categorizedItems, preferences);
    const lunchSuggestions = generateLunchSuggestions(categorizedItems, preferences);
    const dinnerSuggestions = generateDinnerSuggestions(categorizedItems, preferences);

    return {
        breakfast: breakfastSuggestions,
        lunch: lunchSuggestions,
        dinner: dinnerSuggestions,
        generatedAt: new Date().toISOString()
    };
}

/**
 * Generate breakfast suggestions
 */
function generateBreakfastSuggestions(categorizedItems, preferences) {
    // Sample implementation - would be more sophisticated in a real app
    const suggestions = [];

    if (categorizedItems.eggs && categorizedItems.eggs.length > 0) {
        suggestions.push({
            name: 'Scrambled Eggs',
            ingredients: ['eggs', 'salt', 'pepper'],
            nutritionalValue: 'High protein breakfast'
        });
    }

    if (categorizedItems.dairy && categorizedItems.dairy.length > 0 && 
        categorizedItems.fruits && categorizedItems.fruits.length > 0) {
        suggestions.push({
            name: 'Fruit and Yogurt Parfait',
            ingredients: ['yogurt', 'mixed fruits', 'honey'],
            nutritionalValue: 'Balanced breakfast with protein and vitamins'
        });
    }

    // Add a default option if no specific ingredients are available
    if (suggestions.length === 0) {
        suggestions.push({
            name: 'Simple Porridge',
            ingredients: ['oats', 'water', 'salt'],
            nutritionalValue: 'Basic nutritious breakfast'
        });
    }

    return suggestions;
}

/**
 * Generate lunch suggestions
 */
function generateLunchSuggestions(categorizedItems, preferences) {
    // Sample implementation
    const suggestions = [];

    if (categorizedItems.proteins && categorizedItems.proteins.length > 0 &&
        categorizedItems.vegetables && categorizedItems.vegetables.length > 0) {
        suggestions.push({
            name: 'Protein and Vegetable Stir Fry',
            ingredients: ['protein source', 'mixed vegetables', 'oil', 'spices'],
            nutritionalValue: 'Balanced meal with protein and fiber'
        });
    }

    if (categorizedItems.carbs && categorizedItems.carbs.length > 0) {
        suggestions.push({
            name: 'Simple Sandwich',
            ingredients: ['bread', 'protein filling', 'vegetables'],
            nutritionalValue: 'Quick and balanced meal'
        });
    }

    // Add a default option
    if (suggestions.length === 0) {
        suggestions.push({
            name: 'Bean Soup',
            ingredients: ['beans', 'water', 'spices'],
            nutritionalValue: 'High fiber meal'
        });
    }

    return suggestions;
}

/**
 * Generate dinner suggestions
 */
function generateDinnerSuggestions(categorizedItems, preferences) {
    // Sample implementation
    const suggestions = [];

    if (categorizedItems.proteins && categorizedItems.proteins.length > 0 &&
        categorizedItems.carbs && categorizedItems.carbs.length > 0 &&
        categorizedItems.vegetables && categorizedItems.vegetables.length > 0) {
        suggestions.push({
            name: 'Complete Dinner Plate',
            ingredients: ['protein source', 'starchy side', 'vegetables', 'spices'],
            nutritionalValue: 'Balanced dinner with all food groups'
        });
    }

    if (categorizedItems.carbs && categorizedItems.carbs.length > 0 &&
        categorizedItems.vegetables && categorizedItems.vegetables.length > 0) {
        suggestions.push({
            name: 'Vegetable Pasta',
            ingredients: ['pasta', 'mixed vegetables', 'oil', 'spices'],
            nutritionalValue: 'Carbohydrate-rich dinner with vegetables'
        });
    }

    // Add a default option
    if (suggestions.length === 0) {
        suggestions.push({
            name: 'Simple Rice Bowl',
            ingredients: ['rice', 'beans', 'spices'],
            nutritionalValue: 'Basic nutritious dinner'
        });
    }

    return suggestions;
}