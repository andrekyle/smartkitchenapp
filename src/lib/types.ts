export interface InventoryItem {
  id: string;
  commodity: string;
  category: string;
  supplier: string;
  uom: string;
  openingStockQty: number;
  openingStockValue: number;
  purchaseQty: number;
  purchaseValue: number;
  purchasedDate: string;
  purchasedBy: string;
  currentStock: number;
  totalValue: number;
  unitCost: number;
  lowStockThreshold: number;
  invoiceNumber?: string;
  expirationDate?: string;  // Date when the item expires in ISO format
  fraudRiskScore: number;
  numberOfItems?: number;  // Number of individual items in the stock
}

export interface FraudAlert {
  id: string;
  itemId: string;
  commodity: string;
  alertType: 'price_anomaly' | 'supplier_risk' | 'quantity_unusual' | 'duplicate_entry' | 'stock_discrepancy' | 'unusual_pattern';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  suggestedAction: string;
  timestamp: string;
  resolved: boolean;
}

export interface StockAlert {
  id: string;
  itemId: string;
  commodity: string;
  alertType: 'low_stock' | 'out_of_stock' | 'expiring_soon';
  currentStock: number;
  threshold: number;
  estimatedDaysRemaining: number;
  suggestedOrderQty: number;
  timestamp: string;
  acknowledged: boolean;
  expirationDate?: string;        // Only for 'expiring_soon' alerts
  daysUntilExpiration?: number;   // Only for 'expiring_soon' alerts
}

export interface MealPlan {
  id: string;
  name: string;
  description?: string;
  servings: number;
  ingredients: {
    itemId: string;
    commodity: string;
    quantityNeeded: number;
    uom: string;
    cost: number;
    unitCost: number;
  }[];
  totalCost: number;
  costPerServing: number;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  estimatedPrepTime: number; // in minutes
  difficulty: 'easy' | 'medium' | 'hard';
  nutritionalInfo?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  instructions?: string[];
  tags?: string[];
  createdDate: string;
  isOptimized?: boolean;
}

export interface RecipeSuggestion {
  id: string;
  name: string;
  description: string;
  estimatedCost: number;
  costPerServing: number;
  servings: number;
  availableIngredients: number;
  totalIngredients: number;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  estimatedPrepTime: number;
  difficulty: 'easy' | 'medium' | 'hard';
  nutritionalScore: number;
  ingredients: {
    commodity: string;
    quantity: number;
    uom: string;
    available: boolean;
    itemId?: string;
  }[];
}

export interface CostOptimization {
  originalCost: number;
  optimizedCost: number;
  savings: number;
  savingsPercentage: number;
  suggestions: {
    type: 'substitute' | 'reduce' | 'bulk_buy' | 'seasonal';
    description: string;
    impact: number;
  }[];
}