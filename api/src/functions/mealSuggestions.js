const { app } = require('@azure/functions');

// API function to generate meal suggestions based on inventory items
app.http('mealSuggestions', {
    methods: ['POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        try {
            const requestBody = await request.json();
            const { inventory } = requestBody;
            
            // Validate request
            if (!inventory || !Array.isArray(inventory) || inventory.length === 0) {
                return {
                    status: 400,
                    body: JSON.stringify({ error: 'Invalid request. Please provide inventory items.' })
                };
            }

            // Get available ingredients from inventory
            const availableIngredients = inventory
                .filter(item => item.quantity > 0)
                .map(item => item.commodity.toLowerCase());

            // Simple meal suggestion logic
            const mealSuggestions = generateMealSuggestions(availableIngredients);

            return {
                status: 200,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    mealSuggestions,
                    message: 'Meal suggestions generated based on available inventory'
                })
            };
        } catch (error) {
            context.error(`Error in mealSuggestions function: ${error.message}`);
            return {
                status: 500,
                body: JSON.stringify({ error: 'Failed to process the request' })
            };
        }
    }
});

// Simple function to generate meal suggestions based on available ingredients
function generateMealSuggestions(availableIngredients) {
    // Common recipes and their required ingredients
    const recipes = [
        {
            name: 'Vegetable Stew',
            ingredients: ['potato', 'carrot', 'onion', 'tomato'],
            description: 'A hearty vegetable stew with root vegetables'
        },
        {
            name: 'Rice and Beans',
            ingredients: ['rice', 'beans', 'onion'],
            description: 'Simple and nutritious rice and beans dish'
        },
        {
            name: 'Pasta with Tomato Sauce',
            ingredients: ['pasta', 'tomato', 'garlic', 'onion'],
            description: 'Classic pasta with homemade tomato sauce'
        },
        {
            name: 'Chicken Curry',
            ingredients: ['chicken', 'onion', 'garlic', 'tomato'],
            description: 'Flavorful chicken curry with vegetables'
        },
        {
            name: 'Vegetable Soup',
            ingredients: ['carrot', 'potato', 'onion', 'celery'],
            description: 'Nutritious vegetable soup'
        }
    ];
    
    // Find recipes that can be made with the available ingredients
    return recipes
        .map(recipe => {
            const missingIngredients = recipe.ingredients.filter(
                ingredient => !availableIngredients.some(item => 
                    item.includes(ingredient) || ingredient.includes(item)
                )
            );
            
            const percentageAvailable = ((recipe.ingredients.length - missingIngredients.length) / recipe.ingredients.length) * 100;
            
            return {
                ...recipe,
                missingIngredients,
                percentageAvailable,
                canMake: missingIngredients.length === 0
            };
        })
        .sort((a, b) => b.percentageAvailable - a.percentageAvailable)
        .slice(0, 3); // Return top 3 suggestions
}
