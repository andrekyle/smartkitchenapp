const { app } = require('@azure/functions');

// API function to analyze inventory items
app.http('inventoryAnalysis', {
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

            // Perform inventory analysis
            const analysis = analyzeInventory(inventory);

            return {
                status: 200,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    analysis,
                    message: 'Inventory analysis completed successfully'
                })
            };
        } catch (error) {
            context.error(`Error in inventoryAnalysis function: ${error.message}`);
            return {
                status: 500,
                body: JSON.stringify({ error: 'Failed to process the request' })
            };
        }
    }
});

// Analyze inventory for low stock, expiring items, and other insights
function analyzeInventory(inventory) {
    // Calculate total number of items
    const totalItems = inventory.length;
    
    // Find low stock items (less than 20% of average quantity)
    const averageQuantity = inventory.reduce((sum, item) => sum + item.quantity, 0) / totalItems;
    const lowStockThreshold = averageQuantity * 0.2;
    const lowStockItems = inventory.filter(item => item.quantity <= lowStockThreshold);
    
    // Find items expiring soon (within 7 days)
    const today = new Date();
    const expiringItems = inventory.filter(item => {
        if (!item.expirationDate) return false;
        const expDate = new Date(item.expirationDate);
        const daysUntilExpiration = Math.floor((expDate - today) / (1000 * 60 * 60 * 24));
        return daysUntilExpiration >= 0 && daysUntilExpiration <= 7;
    });
    
    // Calculate categories distribution
    const categories = {};
    inventory.forEach(item => {
        const category = item.category || 'Uncategorized';
        if (!categories[category]) {
            categories[category] = 0;
        }
        categories[category]++;
    });
    
    // Calculate total inventory value
    const totalValue = inventory.reduce((sum, item) => {
        const itemCost = parseFloat(item.cost) || 0;
        return sum + (itemCost * item.quantity);
    }, 0);
    
    return {
        totalItems,
        lowStockItems: lowStockItems.map(item => ({
            id: item.id,
            commodity: item.commodity,
            quantity: item.quantity,
            unit: item.unit
        })),
        expiringItems: expiringItems.map(item => ({
            id: item.id,
            commodity: item.commodity,
            expirationDate: item.expirationDate
        })),
        categories,
        totalValue: totalValue.toFixed(2),
        insights: generateInsights(inventory, lowStockItems, expiringItems)
    };
}

// Generate insights based on inventory data
function generateInsights(inventory, lowStockItems, expiringItems) {
    const insights = [];
    
    if (lowStockItems.length > 0) {
        insights.push(`You have ${lowStockItems.length} items with low stock that may need reordering.`);
    }
    
    if (expiringItems.length > 0) {
        insights.push(`You have ${expiringItems.length} items expiring within the next week.`);
    }
    
    // Find most and least stocked items
    const sortedByQuantity = [...inventory].sort((a, b) => b.quantity - a.quantity);
    if (sortedByQuantity.length > 0) {
        insights.push(`Your most stocked item is ${sortedByQuantity[0].commodity} with ${sortedByQuantity[0].quantity} ${sortedByQuantity[0].unit}.`);
        insights.push(`Your least stocked item is ${sortedByQuantity[sortedByQuantity.length - 1].commodity} with ${sortedByQuantity[sortedByQuantity.length - 1].quantity} ${sortedByQuantity[sortedByQuantity.length - 1].unit}.`);
    }
    
    return insights;
}
