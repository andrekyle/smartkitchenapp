
const { app } = require('@azure/functions');

/**
 * API endpoint for handling chat messages and returning AI-powered responses
 * @param {Object} request - HTTP request containing message data in the body
 * @returns {Object} Response containing the AI's reply
 */
app.http('message', {
    methods: ['POST'],
    authLevel: 'anonymous',
    handler: async (request, context) => {
        try {
            // Parse the request body
            const requestBody = await request.json();
            const { message, history } = requestBody;

            if (!message) {
                return {
                    status: 400,
                    body: JSON.stringify({ 
                        error: 'Bad Request', 
                        message: 'Message content is required.'
                    })
                };
            }

            // Process the message and generate a response
            const response = await processMessage(message, history || []);

            return {
                status: 200,
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(response)
            };
        } catch (error) {
            context.error(`Error in message function: ${error.message}`);
            return {
                status: 500,
                body: JSON.stringify({ 
                    error: 'Internal Server Error',
                    message: 'An error occurred while processing your message.'
                })
            };
        }
    }
});

/**
 * Process a message and generate an appropriate response
 * @param {string} message - The user's message
 * @param {Array} history - Previous messages in the conversation
 * @returns {Object} Response containing the AI's reply
 */
async function processMessage(message, history = []) {
    // This is a placeholder implementation
    // In a real application, this would call an AI service or implement response logic
    
    // Sample response patterns based on keywords
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
        return {
            reply: "Hello! How can I assist you with your kitchen inventory today?",
            timestamp: new Date().toISOString()
        };
    }
    
    if (lowerMessage.includes('recipe') || lowerMessage.includes('meal') || lowerMessage.includes('cook')) {
        return {
            reply: "I'd be happy to suggest recipes based on your inventory. Could you tell me what ingredients you have available?",
            timestamp: new Date().toISOString()
        };
    }
    
    if (lowerMessage.includes('inventory') || lowerMessage.includes('stock')) {
        return {
            reply: "To check your inventory, please go to the Inventory tab where you can view and manage all your items.",
            timestamp: new Date().toISOString()
        };
    }
    
    // Default response
    return {
        reply: "I'm your Afrika Tikkun Kitchen Assistant. I can help with inventory management, meal planning, and recipes. What would you like assistance with today?",
        timestamp: new Date().toISOString()
    };
}