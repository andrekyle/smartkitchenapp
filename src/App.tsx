// filepath: /Users/michalsnell/Documents/afrika-tikkun-smart-main45/src/App.tsx
import { useState, useEffect, useMemo } from 'react';
import { useLocalStorage } from './lib/useLocalStorage';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";
// No longer need these Phosphor icons as we're using native emojis
import { 
  CheckCircle 
} from "@/components/ui/phosphor-icons";
import { checkExpiringItems } from "@/lib/ai-helpers";
import { sleep, retry } from "@/lib/utils";
import { EnhancedRequestQueue } from "@/lib/EnhancedRequestQueue";
import "./styles/layout.css";

// Create a global request queue for operations using the enhanced implementation
const kvQueue = new EnhancedRequestQueue({
  delayBetweenRequests: 500,
  retryCount: 3,
  baseDelay: 300,
  maxDelay: 10000,
  cacheMaxAge: 60000 // 1 minute cache lifetime
});

import { Dashboard } from "./components/Dashboard";
import { InventoryManagement } from "./components/InventoryManagement";
import { AlertsManagement } from "./components/AlertsManagement";
import { MealPlanning } from "./components/MealPlanning";
import { ChatbotPanel } from "./components/ChatbotPanelEnhanced";
import { ReportGeneration } from "./components/ReportGeneration";
import { ExpirationMonitoring } from "./components/ExpirationMonitoring";
import { Footer } from "./components/Footer";
import { InventoryItem, FraudAlert, StockAlert, MealPlan } from "./lib/types";
import { sampleInventoryData, fraudAnalysis, checkStockLevels } from "./lib/ai-helpers";

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisType, setAnalysisType] = useState<string>("");
  
  // Use localStorage for data persistence
  const [inventory, setInventory] = useLocalStorage<InventoryItem[]>("inventory-items", []);
  const [fraudAlerts, setFraudAlerts] = useLocalStorage<FraudAlert[]>("fraud-alerts", []);
  const [stockAlerts, setStockAlerts] = useLocalStorage<StockAlert[]>("stock-alerts", []);
  const [mealPlans, setMealPlans] = useLocalStorage<MealPlan[]>("meal-plans", []);
  
  // Log initial data on app startup
  useEffect(() => {
    console.log("App initialized with data from localStorage:");
    console.log("- Inventory items:", inventory?.length || 0);
    console.log("- Fraud alerts:", fraudAlerts?.length || 0);
    console.log("- Stock alerts:", stockAlerts?.length || 0);
    console.log("- Meal plans:", mealPlans?.length || 0);
  }, [inventory, fraudAlerts, stockAlerts, mealPlans]);

  // Safety effect to ensure analyzing state resets after a timeout
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    
    if (isAnalyzing) {
      // Safety timeout to reset analyzing state after 15 seconds if it gets stuck
      timeout = setTimeout(() => {
        console.warn("Analysis timeout reached - forcing reset of analyzing state");
        setIsAnalyzing(false);
        setAnalysisType("");
        toast.warning("Analysis took too long and was automatically cancelled. Please try again.");
      }, 15000); // 15 seconds max analysis time
    }
    
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [isAnalyzing]);

  // Initialize AI analysis on first load with enhanced batch processing
  useEffect(() => {
    // Track whether this effect is mounted to avoid state updates after unmount
    let isMounted = true;
    
    const runInitialAnalysis = async () => {
      // Skip analysis if we already have alerts or if we're currently analyzing
      if (isAnalyzing || (fraudAlerts && fraudAlerts.length > 0)) {
        return;
      }
      
      try {
        if (inventory && inventory.length > 0) {
          setIsAnalyzing(true);
          setAnalysisType("fraud detection");
          const allFraudAlerts: FraudAlert[] = [];
          
          // Create a batch of operations for all inventory items
          const fraudOperations = inventory.map((item, index) => async () => {
            if (!isMounted) return []; // Check if still mounted
            
            try {
              // Add progressive delays as the batch processes to avoid rate limits
              if (index > 0) {
                await sleep(300 + (index * 50)); // Incremental delay strategy
              }
              
              const alerts = await fraudAnalysis(item);
              return alerts;
            } catch (error) {
              console.error(`Failed to analyze ${item.commodity}:`, error);
              return []; // Return empty array on error to continue batch
            }
          });
          
          // Process in batches of 5 items at a time
          for (let i = 0; i < fraudOperations.length; i += 5) {
            if (!isMounted) break;
            
            const batchOperations = fraudOperations.slice(i, i + 5);
            const batchResults = await kvQueue.batchOperations(batchOperations, {
              priority: 3,
              cacheKey: `initial-fraud-batch-${i}`
            });
            
            // Flatten results and add to all alerts
            batchResults.forEach(alertArray => {
              if (Array.isArray(alertArray)) {
                allFraudAlerts.push(...alertArray);
              }
            });
            
            // Wait between batches
            if (i + 5 < fraudOperations.length) {
              await sleep(800);
            }
          }
          
          if (isMounted) {
            // Update state with all results
            setFraudAlerts(allFraudAlerts);
            
            if (allFraudAlerts.length > 0) {
              toast.success(`Fraud analysis complete: ${allFraudAlerts.length} alerts generated`);
            }
          }
        }

        if (isMounted && inventory && inventory.length > 0) {
          await sleep(800); // Increased delay before starting stock analysis
          
          setAnalysisType("stock levels");
          
          // Use the queue for stock analysis (this is less intensive, but still benefit from queue)
          const alerts = await kvQueue.add(async () => {
            // Since checkStockLevels is synchronous and not API-intensive, we can process all at once
            return checkStockLevels(inventory);
          }, {
            priority: 2,
            cacheKey: 'initial-stock-analysis'
          });
          
          // Update local state
          setStockAlerts(alerts);
          
          if (alerts.length > 0) {
            toast.info(`Stock analysis complete: ${alerts.length} stock alerts`);
          }
          
          // Log queue performance stats
          console.info("Queue stats after initial analysis:", kvQueue.getStats());
        }
      } catch (error) {
        console.error('Error during analysis:', error);
      } finally {
        // Always set isAnalyzing to false and clear analysis type when all analysis is complete or errors out
        if (isMounted) {
          setIsAnalyzing(false);
          setAnalysisType("");
        }
      }
    };

    runInitialAnalysis();
    
    return () => {
      isMounted = false;
    };
  // Only run on mount and when inventory changes, not when fraud alerts change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inventory]);  
  
  const handleUpdateItem = async (updatedItem: InventoryItem) => {
    // Update the inventory first
    setInventory(currentInventory => 
      currentInventory?.map(item => 
        item.id === updatedItem.id ? updatedItem : item
      ) || []
    );

    // Start analysis
    setIsAnalyzing(true);
    setAnalysisType(`${updatedItem.commodity}`);
    
    try {
      // Run the analyses with proper timeouts
      const fraudAnalysisPromise = Promise.race([
        fraudAnalysis(updatedItem),
        new Promise<FraudAlert[]>((_, reject) => 
          setTimeout(() => reject(new Error('Fraud analysis timeout')), 10000)
        )
      ]);
      
      const newAlerts = await fraudAnalysisPromise;
      
      // Update fraud alerts
      const updatedFraudAlerts = [
        ...(fraudAlerts?.filter(alert => alert.itemId !== updatedItem.id) || []),
        ...newAlerts
      ];
      setFraudAlerts(updatedFraudAlerts);
      
      // Update stock alerts (this is synchronous so no timeout needed for calculation)
      const newStockAlerts = checkStockLevels([updatedItem]);
      const updatedStockAlerts = [
        ...(stockAlerts?.filter(alert => alert.itemId !== updatedItem.id) || []),
        ...newStockAlerts
      ];
      
      // Update local state
      setStockAlerts(updatedStockAlerts);

      toast.success(`${updatedItem.commodity} updated successfully`);
    } catch (error) {
      console.error('Failed to analyze updated item:', error);
      toast.error('Analysis failed, but item was updated');
    } finally {
      // Ensure analyzing indicator is always turned off when complete
      setIsAnalyzing(false);
      setAnalysisType("");
    }
  };

  const handleAddItem = async (newItemData: Omit<InventoryItem, 'id'>) => {
    const newItem: InventoryItem = {
      ...newItemData,
      id: Date.now().toString()
    };

    // Add the item to inventory first
    setInventory(currentInventory => [...(currentInventory || []), newItem]);

    // Start analysis
    setIsAnalyzing(true);
    setAnalysisType(`new item: ${newItem.commodity}`);
    try {
      // Run fraud analysis with timeout protection
      const fraudAnalysisPromise = Promise.race([
        fraudAnalysis(newItem),
        new Promise<FraudAlert[]>((_, reject) => 
          setTimeout(() => reject(new Error('Fraud analysis timeout')), 10000)
        )
      ]);
      
      const alerts = await fraudAnalysisPromise;
      
      // Update local state
      const updatedFraudAlerts = [...(fraudAlerts || []), ...alerts];
      setFraudAlerts(updatedFraudAlerts);
      
      // Check stock levels for new item (synchronous operation)
      const stockAlert = checkStockLevels([newItem]);
      
      // Update local state
      const updatedStockAlerts = [...(stockAlerts || []), ...stockAlert];
      setStockAlerts(updatedStockAlerts);
      
      toast.success(`${newItem.commodity} added to inventory`);
    } catch (error) {
      console.error('Failed to analyze new item:', error);
      toast.error('Analysis failed, but item was added');
    } finally {
      // Ensure analyzing indicator is always turned off when complete
      setIsAnalyzing(false);
      setAnalysisType("");
    }
  };

  const handleDeleteItem = async (itemId: string) => {
    // Find the item to be deleted for the success message
    const itemToDelete = inventory?.find(item => item.id === itemId);
    
    // Remove the item from inventory
    setInventory(currentInventory => 
      currentInventory?.filter(item => item.id !== itemId) || []
    );
    
    // Remove any associated alerts from local state
    const updatedFraudAlerts = fraudAlerts?.filter(alert => alert.itemId !== itemId) || [];
    setFraudAlerts(updatedFraudAlerts);
    
    const updatedStockAlerts = stockAlerts?.filter(alert => alert.itemId !== itemId) || [];
    setStockAlerts(updatedStockAlerts);
    
    // Clear any cached data related to this item
    kvQueue.clearCache();
    
    if (itemToDelete) {
      toast.success(`${itemToDelete.commodity} deleted from inventory`);
    } else {
      toast.success(`Item deleted from inventory`);
    }
  };

  const handleResolveAlert = async (alertId: string, type: 'fraud' | 'stock') => {
    try {
      if (type === 'fraud') {
        // Update local state
        const updatedAlerts = fraudAlerts?.map(alert => 
          alert.id === alertId ? { ...alert, resolved: true } : alert
        ) || [];
        setFraudAlerts(updatedAlerts);
        
        toast.success("Fraud alert resolved");
      } else {
        // Update local state
        const updatedAlerts = stockAlerts?.map(alert => 
          alert.id === alertId ? { ...alert, acknowledged: true } : alert
        ) || [];
        setStockAlerts(updatedAlerts);
        
        toast.success("Stock alert acknowledged");
      }
    } catch (error) {
      console.error('Failed to update alert:', error);
      toast.warning('There was an issue updating the alert status.');
    }
  };
  
  // New function to handle resolving multiple alerts at once
  const handleResolveMultipleAlerts = async (alertIds: string[], type: 'fraud' | 'stock') => {
    try {
      if (type === 'fraud') {
        // Update local state
        const updatedAlerts = fraudAlerts?.map(alert => 
          alertIds.includes(alert.id) ? { ...alert, resolved: true } : alert
        ) || [];
        setFraudAlerts(updatedAlerts);
        
        toast.success(`${alertIds.length} fraud alerts resolved`);
      } else {
        // Update local state
        const updatedAlerts = stockAlerts?.map(alert => 
          alertIds.includes(alert.id) ? { ...alert, acknowledged: true } : alert
        ) || [];
        setStockAlerts(updatedAlerts);
        
        toast.success(`${alertIds.length} stock alerts acknowledged`);
      }
    } catch (error) {
      console.error('Failed to update multiple alerts:', error);
      toast.warning('There was an issue updating the alert statuses.');
    }
  };

  const handleSaveMealPlan = async (mealPlanData: Omit<MealPlan, 'id'>) => {
    const newMealPlan: MealPlan = {
      ...mealPlanData,
      id: Date.now().toString()
    };

    try {
      // Update local state
      const updatedMealPlans = [...(mealPlans || []), newMealPlan];
      setMealPlans(updatedMealPlans);
      
      toast.success(`Meal plan "${newMealPlan.name}" saved successfully`);
    } catch (error) {
      console.error('Failed to save meal plan:', error);
      toast.warning(`There was an issue saving meal plan "${newMealPlan.name}".`);
    }
  };

  const unresolvedFraudAlerts = fraudAlerts?.filter(alert => !alert.resolved) || [];
  const unacknowledgedStockAlerts = stockAlerts?.filter(alert => !alert.acknowledged) || [];
  const criticalAlerts = unresolvedFraudAlerts.filter(alert => alert.severity === 'critical').length;

  return (
    <div className="app-wrapper min-h-screen bg-background flex flex-col relative">
      <div className="border-b app-header">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="logo-container">
                {/* Logo placeholder */}
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Afrika Tikkun Kitchen</h1>
                <p className="text-sm text-muted-foreground">Inventory Management System</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isAnalyzing && (
                <Badge variant="secondary" className="animate-pulse flex items-center gap-1">
                  <span className="text-sm">⚙️</span>
                  Analyzing {analysisType ? analysisType : "inventory"}... 
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="ml-1 h-5 w-5 p-0" 
                    title="Cancel analysis"
                    onClick={() => {
                      setIsAnalyzing(false);
                      setAnalysisType("");
                      toast.info("Analysis cancelled");
                    }}
                  >
                    <span className="text-xs">✕</span>
                  </Button>
                </Badge>
              )}
              {criticalAlerts > 0 && (
                <Badge variant="destructive" className="alert-pulse">
                  {criticalAlerts} Critical Alert{criticalAlerts !== 1 ? 's' : ''}
                </Badge>
              )}
              <Button variant="ghost" size="sm">
                <span className="text-lg">⚙️</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 flex-grow main-content">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-7 app-nav">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <span className="text-lg">🏠</span>
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="inventory" className="flex items-center gap-2">
              <span className="text-lg">📦</span>
              Inventory
            </TabsTrigger>
            <TabsTrigger value="alerts" className="flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              Alerts
              {(unresolvedFraudAlerts.length + unacknowledgedStockAlerts.length) > 0 && (
                <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                  {unresolvedFraudAlerts.length + unacknowledgedStockAlerts.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="expiration" className="flex items-center gap-2">
              <span className="text-lg">📅</span>
              Expiry
              {checkExpiringItems(inventory || []).expiringItems.filter(item => item.daysUntilExpiration <= 3).length > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                  {checkExpiringItems(inventory || []).expiringItems.filter(item => item.daysUntilExpiration <= 3).length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="meals" className="flex items-center gap-2">
              <span className="text-lg">👨‍🍳</span>
              Meals
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <span className="text-lg">📊</span>
              Reports
            </TabsTrigger>
            <TabsTrigger value="chatbot" className="flex items-center gap-2">
              <span className="text-lg">💬</span>
              Assistant
            </TabsTrigger>
          </TabsList>

          <div className="mt-6">
            <TabsContent value="dashboard">
              <Dashboard
                inventory={inventory || []}
                fraudAlerts={unresolvedFraudAlerts}
                stockAlerts={unacknowledgedStockAlerts}
                onViewInventory={() => setActiveTab("inventory")}
                onViewAlerts={() => setActiveTab("alerts")}
              />
            </TabsContent>

            <TabsContent value="inventory">
              <InventoryManagement
                inventory={inventory || []}
                onUpdateItem={handleUpdateItem}
                onAddItem={handleAddItem}
                onDeleteItem={handleDeleteItem}
              />
            </TabsContent>

            <TabsContent value="alerts">
              <AlertsManagement
                fraudAlerts={fraudAlerts || []}
                stockAlerts={stockAlerts || []}
                onResolveAlert={handleResolveAlert}
              />
            </TabsContent>

            <TabsContent value="expiration">
              <ExpirationMonitoring
                inventory={inventory || []}
                onUpdateItem={handleUpdateItem}
              />
            </TabsContent>

            <TabsContent value="meals">
              <MealPlanning
                inventory={inventory || []}
                mealPlans={mealPlans || []}
                onSaveMealPlan={handleSaveMealPlan}
              />
            </TabsContent>

            <TabsContent value="reports" className="reports-content">
              <ReportGeneration inventory={inventory || []} />
            </TabsContent>

            <TabsContent value="chatbot" className="chatbot-content-wrapper">
              <ChatbotPanel
                inventory={inventory || []}
                mealPlans={mealPlans || []}
              />
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Add the Footer component */}
      <Footer />
      
      <Toaster />
    </div>
  );
}

export default App;
