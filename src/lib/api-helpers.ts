// API utility functions for ChatbotPanelEnhanced.tsx
import { InventoryItem } from '@/lib/types';

/**
 * Call the local Azure Functions API for meal suggestions
 * @param message User message to analyze
 * @param inventoryData Current inventory items
 * @returns Formatted response from the API
 */
export const callLocalApi = async (message: string, inventoryData: InventoryItem[]) => {
  try {
    if (message.toLowerCase().includes("inventory") || 
        message.toLowerCase().includes("stock") || 
        message.toLowerCase().includes("analysis") ||
        message.toLowerCase().includes("analyze")) {
      // For inventory analysis questions
      const response = await fetch("/api/inventoryAnalysis", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inventory: inventoryData
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Format the inventory analysis into a nice response
      let reply = "Here's the analysis of your current inventory:\n\n";
      
      reply += `**Total Items:** ${data.analysis.totalItems}\n`;
      reply += `**Total Value:** $${data.analysis.totalValue}\n\n`;
      
      if (data.analysis.lowStockItems.length > 0) {
        reply += "**Low Stock Items:**\n";
        data.analysis.lowStockItems.forEach(item => {
          reply += `- ${item.commodity}: ${item.quantity} ${item.unit}\n`;
        });
        reply += "\n";
      }
      
      if (data.analysis.expiringItems.length > 0) {
        reply += "**Items Expiring Soon:**\n";
        data.analysis.expiringItems.forEach(item => {
          reply += `- ${item.commodity}: Expires on ${item.expirationDate}\n`;
        });
        reply += "\n";
      }
      
      reply += "**Insights:**\n";
      data.analysis.insights.forEach(insight => {
        reply += `- ${insight}\n`;
      });
      
      return reply;
    } else if (message.toLowerCase().includes("meal") || 
        message.toLowerCase().includes("recipe") || 
        message.toLowerCase().includes("cook") ||
        message.toLowerCase().includes("food")) {
      // For meal-related questions, use our meal suggestions API
      const response = await fetch("/api/mealSuggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          inventory: inventoryData
        })
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      
      // Format the meal suggestions into a nice response
      let reply = "Here are some meal suggestions based on your current inventory:\n\n";
      
      data.mealSuggestions.forEach((meal: any, index: number) => {
        reply += `**${index + 1}. ${meal.name}**\n`;
        reply += `Description: ${meal.description}\n`;
        reply += `Ingredients needed: ${meal.ingredients.join(', ')}\n`;
        
        if (meal.canMake) {
          reply += "✅ You have all ingredients needed!\n";
        } else {
          reply += `⚠️ Missing: ${meal.missingIngredients.join(', ')}\n`;
        }
        
        reply += `Match: ${Math.round(meal.percentageAvailable)}%\n\n`;
      });
      
      return reply;
    } else {
      // For general messages, use the simple message API
      const response = await fetch("/api/message");
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      return data.text + "\n\nNote: For more complex queries, I can help with meal planning and recipe suggestions based on your inventory.";
    }
  } catch (error) {
    console.error("Error calling local API:", error);
    return "Sorry, there was an error connecting to the Azure Functions API. The serverless backend may be initializing or there might be a connection issue. Please try again in a moment.";
  }
};
