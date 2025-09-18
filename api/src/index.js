// Entry point for the Azure Functions app
const { app } = require('@azure/functions');

// Import all function modules
require('./functions/message');
require('./functions/mealSuggestions');
require('./functions/inventoryAnalysis');

module.exports = app;
