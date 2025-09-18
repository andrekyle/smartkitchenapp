
/**
 * Entry point for Afrika Tikkun Kitchen API
 * This file imports all Azure Functions and handles initialization
 */

// Import function modules
require('./functions/inventoryAnalysis');
require('./functions/mealSuggestions');
require('./functions/message');

// Log startup information
console.log('Afrika Tikkun Kitchen API starting up...');
console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
console.log('Available functions:');
console.log(' - inventoryAnalysis');
console.log(' - mealSuggestions');
console.log(' - message');