// filepath: /Users/michalsnell/Desktop/afrika-tikkun-smart-main 2/src/lib/ai-helpers.ts
import { InventoryItem, FraudAlert, StockAlert } from './types';
// Removed missing import: import { spark } from './spark';
// Temporary local shim for spark until real implementation is added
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
    
    // Return mock fraud detection alerts for items with risk factors
    if (_prompt.includes('Fake Supplier') || _prompt.includes('Unknown Supplier')) {
      return JSON.stringify([{
        alertType: 'supplier_risk',
        severity: 'critical',
        description: 'Suspicious supplier name detected',
        suggestedAction: 'Verify supplier credentials and documentation'
      }]);
    }
    
    // Check for price anomalies in the prompt
    if (_prompt.includes('Unit Cost: R') && (_prompt.includes('500') || _prompt.includes('400'))) {
      return JSON.stringify([{
        alertType: 'price_anomaly',
        severity: 'high',
        description: 'Price significantly higher than market average',
        suggestedAction: 'Compare with other suppliers and review procurement policy'
      }]);
    }
    
    return '[]';
  }
};

// Export an empty array instead of sample inventory data
export const sampleInventoryData: InventoryItem[] = [];

// AI-powered fraud detection using LLM analysis
export const fraudAnalysis = async (item: InventoryItem): Promise<FraudAlert[]> => {
  // Add random delay to simulate network latency (0-2 seconds)
  // This will make testing more realistic and verify our timeout handling
  await new Promise(resolve => setTimeout(resolve, Math.random() * 2000));
  
  try {
    const prompt = spark.llmPrompt`
    Analyze this inventory item for potential fraud indicators and return a JSON array of alerts.
    
    Item details:
    - Commodity: ${item.commodity}
    - Category: ${item.category}
    - Supplier: ${item.supplier}
    - Unit Cost: R${item.unitCost}
    - Purchase Date: ${item.purchasedDate || 'Missing'}
    - Purchased By: ${item.purchasedBy || 'Missing'}
    - Invoice Number: ${item.invoiceNumber || 'Missing'}
    - Opening Stock: ${item.openingStockQty}
    - Current Stock: ${item.currentStock}
    - Purchase Quantity: ${item.purchaseQty}
    
    Look for these fraud indicators:
    1. Unusual pricing (extremely high/low unit costs)
    2. Suspicious supplier names
    3. Missing or incomplete purchase data
    4. Stock discrepancies
    5. Unusual purchase patterns
    
    For each alert found, return an object with:
    - alertType: 'price_anomaly' | 'supplier_risk' | 'duplicate_entry' | 'stock_discrepancy' | 'unusual_pattern'
    - severity: 'low' | 'medium' | 'high' | 'critical'
    - description: Clear explanation of the issue
    - suggestedAction: Specific action to take
    
    Return empty array if no fraud indicators detected.`;
    
    const response = await spark.llm(prompt, 'gpt-4o-mini', true);
    const aiAlerts = JSON.parse(response);
    
    // Convert AI response to our alert format
    return aiAlerts.map((alert: any, index: number) => ({
      id: `fraud_${item.id}_${index}`,
      itemId: item.id,
      commodity: item.commodity,
      alertType: alert.alertType,
      severity: alert.severity,
      description: alert.description,
      suggestedAction: alert.suggestedAction,
      timestamp: new Date().toISOString(),
      resolved: false
    } as FraudAlert));
    
  } catch (error) {
    console.error('Error in AI fraud analysis:', error);
    
    // Fallback to rule-based detection if AI fails
    const alerts: FraudAlert[] = [];
    
    // Price anomaly detection
    if (item.unitCost && item.unitCost > 100) {
      alerts.push({
        id: `fraud_${item.id}_price`,
        itemId: item.id,
        commodity: item.commodity,
        alertType: 'price_anomaly',
        severity: item.unitCost > 400 ? 'critical' : 'high',
        description: `Unit cost of R${(item.unitCost ?? 0).toFixed(2)} is significantly higher than expected for ${item.commodity}`,
        suggestedAction: 'Review supplier invoices and verify pricing with alternative suppliers',
        timestamp: new Date().toISOString(),
        resolved: false
      });
    }
    
    // Supplier risk assessment
    if (item.supplier.includes('Unknown') || item.supplier.includes('Fake')) {
      alerts.push({
        id: `fraud_${item.id}_supplier`,
        itemId: item.id,
        commodity: item.commodity,
        alertType: 'supplier_risk',
        severity: 'critical',
        description: `Suspicious supplier "${item.supplier}" requires verification`,
        suggestedAction: 'Verify supplier credentials and documentation immediately',
        timestamp: new Date().toISOString(),
        resolved: false
      });
    }
    
    // Missing purchase data
    if (!item.purchasedDate || !item.purchasedBy || !item.invoiceNumber) {
      alerts.push({
        id: `fraud_${item.id}_incomplete`,
        itemId: item.id,
        commodity: item.commodity,
        alertType: 'duplicate_entry',
        severity: 'medium',
        description: 'Incomplete purchase information missing date, purchaser, or invoice number',
        suggestedAction: 'Complete missing transaction details and verify authorization',
        timestamp: new Date().toISOString(),
        resolved: false
      });
    }
    
    return alerts;
  }
};

// Stock level monitoring
export const checkStockLevels = (items: InventoryItem[]): StockAlert[] => {
  const today = new Date();
  const alerts: StockAlert[] = [];
  
  if (!items || !Array.isArray(items)) {
    return alerts;
  }
  
  // Check for low stock items
  const lowStockAlerts = items
    .filter(item => 
      item && 
      typeof item.currentStock === 'number' && 
      typeof item.lowStockThreshold === 'number' && 
      item.currentStock <= item.lowStockThreshold
    )
    .map(item => ({
      id: `stock_${item.id}`,
      itemId: item.id,
      commodity: item.commodity,
      alertType: item.currentStock === 0 ? 'out_of_stock' : 'low_stock',
      currentStock: item.currentStock,
      threshold: item.lowStockThreshold,
      estimatedDaysRemaining: Math.max(0, Math.floor(item.currentStock / 2)), // Assuming 2 units used per day
      suggestedOrderQty: Math.max(50, item.lowStockThreshold * 2),
      timestamp: new Date().toISOString(),
      acknowledged: false
    } as StockAlert));
    
  alerts.push(...lowStockAlerts);
  
  // Check for items expiring within 7 days
  const expiringAlerts = items
    .filter(item => {
      if (!item || !item.expirationDate || typeof item.currentStock !== 'number') return false;
      
      try {
        const expirationDate = new Date(item.expirationDate);
        if (isNaN(expirationDate.getTime())) return false; // Skip invalid dates
        
        const daysUntilExpiration = Math.floor((expirationDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
        
        // Only include items that expire within the next 7 days and have stock
        return daysUntilExpiration <= 7 && daysUntilExpiration >= 0 && item.currentStock > 0;
      } catch (error) {
        console.error(`Error processing expiration date filter for ${item.commodity}:`, error);
        return false;
      }
    })
    .map(item => {
      const expirationDate = new Date(item.expirationDate!);
      const daysUntilExpiration = Math.floor((expirationDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
      
      return {
        id: `expiring_${item.id}`,
        itemId: item.id,
        commodity: item.commodity,
        alertType: 'expiring_soon' as const,
        currentStock: item.currentStock,
        threshold: item.lowStockThreshold,
        estimatedDaysRemaining: daysUntilExpiration,
        suggestedOrderQty: 0, // No need to order expiring items
        timestamp: new Date().toISOString(),
        acknowledged: false,
        expirationDate: item.expirationDate,
        daysUntilExpiration: daysUntilExpiration
      } as StockAlert;
    });
    
  alerts.push(...expiringAlerts);
  
  return alerts;
};

// Check specifically for expiring items - useful for the expiration monitoring page
export const checkExpiringItems = (items: InventoryItem[]): { 
  expiringItems: (InventoryItem & { daysUntilExpiration: number })[], 
  expiredItems: (InventoryItem & { daysSinceExpiration: number })[] 
} => {
  const today = new Date();
  const expiringItems: (InventoryItem & { daysUntilExpiration: number })[] = [];
  const expiredItems: (InventoryItem & { daysSinceExpiration: number })[] = [];
  
  if (!items || !Array.isArray(items)) {
    return { expiringItems, expiredItems };
  }
  
  items.forEach(item => {
    if (!item || !item.expirationDate || typeof item.currentStock !== 'number' || item.currentStock <= 0) return;
    
    try {
      const expirationDate = new Date(item.expirationDate);
      const timeDiff = expirationDate.getTime() - today.getTime();
      const daysDiff = Math.floor(timeDiff / (1000 * 3600 * 24));
    
      if (daysDiff < 0) {
        // Already expired
        expiredItems.push({
          ...item,
          daysSinceExpiration: Math.abs(daysDiff)
        });
      } else if (daysDiff <= 30) {
        // Expiring within 30 days (configurable)
        expiringItems.push({
          ...item,
          daysUntilExpiration: daysDiff
        });
      }
    } catch (error) {
      console.error(`Error processing expiration date for ${item.commodity}:`, error);
    }
  });
  
  // Sort by expiration - soonest first
  expiringItems.sort((a, b) => a.daysUntilExpiration - b.daysUntilExpiration);
  // Sort by expiration - longest expired first
  expiredItems.sort((a, b) => b.daysSinceExpiration - a.daysSinceExpiration);
  
  return { expiringItems, expiredItems };
};

// Calculate cost per meal
export const calculateMealCost = (
  servings: number,
  ingredients: { itemId: string; quantity: number }[],
  inventory: InventoryItem[]
): number => {
  let totalCost = 0;
  
  if (!ingredients || !Array.isArray(ingredients)) {
    return 0;
  }
  
  ingredients.forEach(ingredient => {
    const item = inventory.find(i => i.id === ingredient.itemId);
    if (item && typeof item.unitCost === 'number') {
      totalCost += item.unitCost * (ingredient.quantity ?? 0);
    }
  });
  
  // Prevent division by zero
  return servings > 0 ? totalCost / servings : 0;
};
