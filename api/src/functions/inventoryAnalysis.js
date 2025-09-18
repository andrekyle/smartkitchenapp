
const { app } = require('@azure/functions');

/**
 * Analyze inventory data for fraud detection and anomalies
 * @param {Object} request - HTTP request containing inventory data in the body
 * @returns {Object} Analysis results with detected issues
 */
app.http('inventoryAnalysis', {
    methods: ['POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        try {
            // Parse the request body
            const requestBody = await request.json();
            const { inventory } = requestBody;

            if (!inventory || !Array.isArray(inventory)) {
                return {
                    status: 400,
                    body: JSON.stringify({ 
                        error: 'Bad Request', 
                        message: 'Invalid inventory data. Expected an array.'
                    })
                };
            }

            // Perform inventory analysis (sample implementation)
            const result = analyzeInventory(inventory);

            return {
                status: 200,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(result)
            };
        } catch (error) {
            context.error(`Error in inventoryAnalysis: ${error.message}`);
            return {
                status: 500,
                body: JSON.stringify({ 
                    error: 'Internal Server Error',
                    message: 'An error occurred during inventory analysis.'
                })
            };
        }
    }
});

/**
 * Analyze inventory for irregularities
 * @param {Array} inventory - Array of inventory items
 * @returns {Object} Analysis results
 */
function analyzeInventory(inventory) {
    // Sample implementation - in a real app, this would have more sophisticated analysis
    const anomalies = [];
    const lowStockItems = [];

    inventory.forEach(item => {
        // Check for price anomalies (sample logic)
        if (item.unitCost && item.unitCost > 500) {
            anomalies.push({
                id: `anomaly-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                itemId: item.id,
                itemName: item.commodity,
                type: 'price',
                message: `Unusually high unit cost: $${item.unitCost}`,
                severity: 'medium',
                timestamp: new Date().toISOString()
            });
        }

        // Check for quantity issues
        if (item.quantity && item.quantity < 5) {
            lowStockItems.push({
                id: `stock-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                itemId: item.id,
                itemName: item.commodity,
                type: 'stock',
                message: `Low stock alert: ${item.quantity} ${item.unit} remaining`,
                severity: item.quantity < 2 ? 'high' : 'medium',
                timestamp: new Date().toISOString()
            });
        }
    });

    return {
        anomalies,
        lowStockItems,
        analysisTimestamp: new Date().toISOString(),
        itemsAnalyzed: inventory.length
    };
}