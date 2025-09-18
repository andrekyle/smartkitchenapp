import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Calculator, 
  Plus, 
  Trash, 
  Lightbulb,
  ChartLineUp,
  Sparkle,
  Eye,
  BookOpen,
  PiggyBank,
  ChefHat,
  Coffee
  // Using native emojis for the other icons
} from "@/components/ui/phosphor-icons";
import { InventoryItem, MealPlan, RecipeSuggestion, CostOptimization } from "@/lib/types";
import { 
  generateRecipeSuggestions, 
  optimizeMealCost, 
  calculateNutritionalInfo,
  generateCookingInstructions,
  getMealPlanningInsights
} from "@/lib/meal-helpers";
import { EnhancedRequestQueue } from "@/lib/EnhancedRequestQueue";
import { toast } from "sonner";

// Create a component-specific request queue for meal planning operations
const mealPlanningQueue = new EnhancedRequestQueue({
  delayBetweenRequests: 300,
  retryCount: 2,
  cacheMaxAge: 300000 // 5 minute cache for meal planning data
});

// Food icon mapping using emojis organized by categories - same as in ChatbotPanel
const FOOD_ICONS: Record<string, React.ReactNode> = {
  // Bakery - 🥖
  bread: "🥖",
  roll: "🥖",
  bun: "🥖",
  bagel: "🥯",
  croissant: "🥐",
  pastry: "🥐",
  donut: "🍩",
  cake: "🍰",
  cookie: "🍪",
  cookies: "🍪",
  biscuit: "🍪",
  biscuits: "🍪",
  sandwich: "🥪",

  // Dairy Products - 🥛
  dairy: "🥛",
  milk: "🥛",
  cheese: "🧀",
  yogurt: "🥛",
  yoghurt: "🥛",
  butter: "🧈",
  cream: "🥛",
  
  // Dry Goods - 🌾
  grain: "🌾",
  grains: "🌾",
  rice: "🍚",
  pasta: "🍝",
  noodle: "🍜",
  noodles: "🍜",
  cereal: "🥣",
  oats: "🥣",
  flour: "🌾",
  wheat: "🌾",
  maize: "🌽",
  corn: "🌽",
  
  // Eggs - 🥚
  egg: "🥚",
  eggs: "🥚",
  
  // Fish Products - 🐟
  fish: "🐟",
  salmon: "🐟",
  tuna: "🐟",
  seafood: "🦐",
  shrimp: "🦐",
  prawn: "🦐",
  shellfish: "🦪",
  oyster: "🦪",
  
  // Fresh & Frozen Vegetables, Fruit - 🥬
  vegetable: "🥬",
  vegetables: "🥬",
  fruit: "🍎",
  fruits: "🍎",
  salad: "🥗",
  carrot: "🥕",
  potato: "🥔",
  tomato: "🍅",
  onion: "🧅",
  garlic: "🧄",
  pepper: "🫑",
  chili: "🌶️",
  lettuce: "🥬",
  cabbage: "🥬",
  broccoli: "🥦",
  cucumber: "🥒",
  celery: "🥬",
  mushroom: "🍄",
  avocado: "🥑",
  olive: "🫒",
  lemon: "🍋",
  orange: "🍊",
  apple: "🍎",
  banana: "🍌",
  berry: "🫐",
  berries: "🫐",
  grape: "🍇",
  strawberry: "🍓",
  watermelon: "🍉",
  mango: "🥭",
  pineapple: "🍍",
  coconut: "🥥",
  peach: "🍑",
  
  // Meat And Sausages - 🥩
  meat: "🥩",
  beef: "🥩",
  pork: "🥩",
  lamb: "🥩",
  mutton: "🥩",
  sausage: "🌭",
  bacon: "🥓",
  ham: "🍖",
  steak: "🥩",
  burger: "🍔",
  protein: "🥩",
  proteins: "🥩",
  
  // Packaging And Cleaning - 🧽
  cleaning: "🧽",
  package: "📦",
  packaging: "📦",
  
  // Poultry Products - 🐔
  chicken: "🍗",
  turkey: "🦃",
  poultry: "🐔",
  duck: "🦆",
  
  // Snacks - 🍿
  snack: "🍿",
  snacks: "🍿",
  popcorn: "🍿",
  chips: "🍟",
  crisps: "🍟",
  pretzel: "🥨",
  chocolate: "🍫",
  candy: "🍬",
  pizza: "🍕",
  
  // Spices - 🔥
  spice: "🔥", // Changed to flame emoji as requested
  spices: "🔥", // Changed to flame emoji as requested
  herb: "🌿",
  herbs: "🌿",
  salt: "🧂",
  pepper_spice: "🔥", // Changed to flame emoji as requested
  seasoning: "🧂",
  
  // Beverages - 🥤
  beverage: "🥤",
  drink: "🥤",
  water: "💧",
  juice: "🧃",
  coffee: "☕",
  tea: "🍵",
  wine: "🍷",
  beer: "🍺",
  
  // Prepared Foods & Other
  meal: "🍲",
  dish: "🍲",
  soup: "🍲",
  stew: "🍲",
  breakfast: "🍳",
  lunch: "🥪",
  dinner: "🍽️",
  dessert: "🧁",
  sauce: "🫙",
  oil: "🫙",
  vinegar: "🫙",
  honey: "🍯",
  sugar: "🧂"
};

// Function to get appropriate food emoji for a commodity based on keywords
const getCommodityIcon = (commodity: string): React.ReactNode => {
  if (!commodity) return "🍲";
  
  const commodityLower = commodity.toLowerCase();
  
  // Enhanced commodity mappings with more emoji variety
  // Meat and proteins
  if (commodityLower.includes('chicken')) {
    if (commodityLower.includes('breast')) return "🍗";
    if (commodityLower.includes('liver')) return "🫀";
    if (commodityLower.includes('mixed')) return "🐓";
    if (commodityLower.includes('polony')) return "🥪";
    return "🍗";
  }
  
  if (commodityLower.includes('beef')) {
    if (commodityLower.includes('stew')) return "🍲";
    if (commodityLower.includes('mince')) return "🥩";
    return "🥩";
  }
  
  if (commodityLower.includes('wors')) return "🌭";
  if (commodityLower.includes('sausage')) return "🌭";
  if (commodityLower.includes('polony')) return "🥪";
  if (commodityLower.includes('viennas')) return "🌭";
    
  // Fish and seafood
  if (commodityLower.includes('fish')) return "🐟";
  if (commodityLower.includes('tuna')) return "🐠";
  if (commodityLower.includes('pilchards')) return "🐡";
    
  // Eggs
  if (commodityLower.includes('egg')) return "🥚";
    
  // Bakery
  if (commodityLower.includes('bread')) {
    if (commodityLower.includes('brown')) return "🍞";
    if (commodityLower.includes('white')) return "🥖";
    return "🍞";
  }
  if (commodityLower.includes('bun')) return "🥐";
    
  // Vegetables
  if (commodityLower.includes('vegetable')) {
    if (commodityLower.includes('mixed')) return "🥗";
    return "🥬";
  }
  if (commodityLower.includes('carrot')) return "🥕";
  if (commodityLower.includes('onion')) return "🧅";
  if (commodityLower.includes('tomato')) return "🍅";
  if (commodityLower.includes('potato')) return "🥔";
  if (commodityLower.includes('cabbage')) return "🥬";
  if (commodityLower.includes('beetroot')) return "🫒";
  if (commodityLower.includes('pepper')) {
    if (commodityLower.includes('green')) return "🫑";
    return "🌶️";
  }
    
  // Spices and seasonings
  if (commodityLower.includes('spice')) {
    if (commodityLower.includes('bbq')) return "🔥";
    if (commodityLower.includes('chicken')) return "🐔";
    return "🌶️";
  }
  if (commodityLower.includes('salt')) return "🧂";
  if (commodityLower.includes('seasoning')) return "🌿";
  if (commodityLower.includes('paprika')) return "🌶️";
  if (commodityLower.includes('flavourmate')) return "🫚"; // Changed to jar of spices emoji
    
  // Dairy
  if (commodityLower.includes('cheese')) {
    if (commodityLower.includes('slice')) return "🧀";
    if (commodityLower.includes('cheddar')) return "🧀";
    return "🧀";
  }
  if (commodityLower.includes('milk')) return "🥛";
  if (commodityLower.includes('margarine') || commodityLower.includes('romi')) return "🧈";
    
  // Snacks and processed foods
  if (commodityLower.includes('biscuit')) return "🍪";
  if (commodityLower.includes('nik naks')) return "🍟";
    
  // Beverages
  if (commodityLower.includes('juice')) return "🧃";
  if (commodityLower.includes('fruit')) {
    if (commodityLower.includes('apple')) return "🍏";
    if (commodityLower.includes('banana')) return "🍌";
    return "🍎";
  }
  if (commodityLower.includes('coffee')) return "☕";
  if (commodityLower.includes('tea')) return "🍵";
  
  // Grains and starches
  if (commodityLower.includes('rice')) return "🍚";
  if (commodityLower.includes('pasta')) return "🍝";
  if (commodityLower.includes('maize')) return "🌽";
  
  // Meal types
  if (commodityLower.includes('soup')) return "🥣";
  if (commodityLower.includes('stew')) return "🍲";
  if (commodityLower.includes('salad')) return "🥗";
  if (commodityLower.includes('sandwich')) return "🥪";
  if (commodityLower.includes('breakfast')) return "🌄";
  if (commodityLower.includes('lunch')) return "☀️";
  if (commodityLower.includes('dinner')) return "🌙";
  
  // Default icon if no specific match
  return "🍲";
};

interface MealPlanningProps {
  inventory: InventoryItem[];
  mealPlans: MealPlan[];
  onSaveMealPlan: (mealPlan: Omit<MealPlan, 'id'>) => void;
}

export function MealPlanning({ inventory, mealPlans, onSaveMealPlan }: MealPlanningProps) {
  const [activeTab, setActiveTab] = useState("create");
  const [mealName, setMealName] = useState("");
  const [mealDescription, setMealDescription] = useState("");
  const [servings, setServings] = useState(100);
  const [category, setCategory] = useState<MealPlan['category']>("lunch");
  const [estimatedPrepTime, setEstimatedPrepTime] = useState(45);
  const [difficulty, setDifficulty] = useState<MealPlan['difficulty']>("easy");
  const [selectedIngredients, setSelectedIngredients] = useState<MealPlan['ingredients']>([]);
  const [recipeSuggestions, setRecipeSuggestions] = useState<RecipeSuggestion[]>([]);
  const [costOptimization, setCostOptimization] = useState<CostOptimization | null>(null);
  const [selectedMealPlan, setSelectedMealPlan] = useState<MealPlan | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  // Default insights state
  const [insights, setInsights] = useState<{
    totalMealsPlanned: number;
    avgCostPerServing: number;
    mostUsedIngredients: { commodity: string; usageCount: number }[];
    costTrends: { efficient: string[]; expensive: string[] };
    stockUtilization: number;
  }>({
    totalMealsPlanned: 0,
    avgCostPerServing: 0,
    mostUsedIngredients: [],
    costTrends: { efficient: [], expensive: [] },
    stockUtilization: 0
  });

  // Load recipe suggestions on component mount
  useEffect(() => {
    const loadSuggestions = async () => {
      setIsLoadingSuggestions(true);
      try {
        const suggestions = await generateRecipeSuggestions(inventory);
        setRecipeSuggestions(suggestions);
        
        // Get insights data once meal plans are available
        if (mealPlans.length > 0) {
          const insightData = getMealPlanningInsights(inventory, mealPlans);
          setInsights(insightData);
        }
      } catch (error) {
        console.error("Error loading suggestions:", error);
        toast.error("Failed to load recipe suggestions");
      } finally {
        setIsLoadingSuggestions(false);
      }
    };
    
    loadSuggestions();
  }, [inventory, mealPlans]);

  const addIngredient = (itemId: string) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return;

    const existingIndex = selectedIngredients.findIndex(ing => ing.itemId === itemId);
    if (existingIndex >= 0) return;

    setSelectedIngredients([...selectedIngredients, {
      itemId: item.id,
      commodity: item.commodity,
      quantityNeeded: 1,
      uom: item.uom,
      cost: item.unitCost || 0,
      unitCost: item.unitCost
    }]);
  };

  const updateIngredientQuantity = (itemId: string, quantity: number) => {
    setSelectedIngredients(prev => 
      prev.map(ing => 
        ing.itemId === itemId 
          ? { ...ing, quantityNeeded: quantity, cost: (ing.unitCost || 0) * quantity }
          : ing
      )
    );
  };

  const removeIngredient = (itemId: string) => {
    setSelectedIngredients(prev => prev.filter(ing => ing.itemId !== itemId));
  };

  const loadRecipeSuggestion = (suggestion: RecipeSuggestion) => {
    setMealName(suggestion.name);
    setMealDescription(suggestion.description);
    setServings(suggestion.servings);
    setCategory(suggestion.category);
    setEstimatedPrepTime(suggestion.estimatedPrepTime);
    setDifficulty(suggestion.difficulty);
    
    // Load available ingredients only
    const availableIngredients = suggestion.ingredients
      .filter(ing => ing.available && ing.itemId)
      .map(ing => {
        const item = inventory.find(i => i.id === ing.itemId);
        return {
          itemId: ing.itemId!,
          commodity: ing.commodity,
          quantityNeeded: ing.quantity,
          uom: ing.uom,
          cost: (item!.unitCost || 0) * ing.quantity,
          unitCost: item!.unitCost
        };
      });
    
    setSelectedIngredients(availableIngredients);
    setActiveTab("create");
    toast.success(`Loaded recipe: ${suggestion.name}`);
  };

  const totalCost = selectedIngredients.reduce((sum, ing) => sum + (ing.cost || 0), 0);
  const costPerServing = servings > 0 ? totalCost / servings : 0;

  const handleOptimizeCost = async () => {
    if (selectedIngredients.length === 0) return;
    
    setIsOptimizing(true);
    try {
      const currentMealPlan: Omit<MealPlan, 'id'> = {
        name: mealName || "Current Meal",
        description: mealDescription,
        servings,
        ingredients: selectedIngredients,
        totalCost,
        costPerServing,
        category,
        estimatedPrepTime,
        difficulty,
        createdDate: new Date().toISOString()
      };

      const optimization = await optimizeMealCost(currentMealPlan, inventory);
      setCostOptimization(optimization);
      toast.success("Cost optimization analysis complete!");
    } catch (error) {
      toast.error("Failed to optimize cost");
    } finally {
      setIsOptimizing(false);
    }
  };

  const handleSaveMealPlan = () => {
    if (!mealName || selectedIngredients.length === 0 || servings <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    const nutritionalInfo = calculateNutritionalInfo(selectedIngredients);
    const instructions = generateCookingInstructions(mealName, selectedIngredients);

    const newMealPlan: Omit<MealPlan, 'id'> = {
      name: mealName,
      description: mealDescription,
      servings,
      ingredients: selectedIngredients,
      totalCost,
      costPerServing,
      category,
      estimatedPrepTime,
      difficulty,
      nutritionalInfo,
      instructions,
      tags: [category, difficulty],
      createdDate: new Date().toISOString(),
      isOptimized: costOptimization !== null
    };

    onSaveMealPlan(newMealPlan);
    
    // Reset form
    setMealName("");
    setMealDescription("");
    setServings(100);
    setSelectedIngredients([]);
    setCostOptimization(null);
  };

  const checkAvailability = (itemId: string, quantityNeeded: number) => {
    const item = inventory.find(i => i.id === itemId);
    if (!item) return false;
    return item.currentStock >= quantityNeeded;
  };

  // We use insights from state now instead of calculating it here
  // This keeps it synchronized with the UI
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <span className="text-2xl">👨‍🍳</span>
          Meal Planning & Cost Optimization
        </h2>
        <p className="text-muted-foreground">Plan nutritious meals and optimize costs with AI-powered recommendations</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="create">Create Meal</TabsTrigger>
          <TabsTrigger value="suggestions">AI Suggestions</TabsTrigger>
          <TabsTrigger value="saved">Saved Plans</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Meal Creation Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Create New Meal Plan</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="meal-name">Meal Name *</Label>
                      <Input
                        id="meal-name"
                        value={mealName}
                        onChange={(e) => setMealName(e.target.value)}
                        placeholder="e.g., Hearty Vegetable Stew"
                      />
                    </div>
                    <div>
                      <Label htmlFor="servings">Number of Servings *</Label>
                      <Input
                        id="servings"
                        type="number"
                        value={servings}
                        onChange={(e) => setServings(parseInt(e.target.value) || 0)}
                        min="1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="meal-description">Description</Label>
                    <Textarea
                      id="meal-description"
                      value={mealDescription}
                      onChange={(e) => setMealDescription(e.target.value)}
                      placeholder="Brief description of the meal"
                      rows={2}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Category</Label>
                      <Select value={category} onValueChange={(value: MealPlan['category']) => setCategory(value)}>
                        <SelectTrigger className="flex items-center gap-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="breakfast" className="flex items-center gap-2">
                            <span className="text-xl">🌄</span>
                            Breakfast
                          </SelectItem>
                          <SelectItem value="lunch" className="flex items-center gap-2">
                            <span className="text-xl">☀️</span>
                            Lunch
                          </SelectItem>
                          <SelectItem value="dinner" className="flex items-center gap-2">
                            <span className="text-xl">🌙</span>
                            Dinner
                          </SelectItem>
                          <SelectItem value="snack" className="flex items-center gap-2">
                            <span className="text-xl">🍿</span>
                            Snack
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="prep-time">Prep Time (min)</Label>
                      <Input
                        id="prep-time"
                        type="number"
                        value={estimatedPrepTime}
                        onChange={(e) => setEstimatedPrepTime(parseInt(e.target.value) || 0)}
                        min="5"
                      />
                    </div>
                    <div>
                      <Label>Difficulty</Label>
                      <Select value={difficulty} onValueChange={(value: MealPlan['difficulty']) => setDifficulty(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy" className="flex items-center gap-2">
                            <Sparkle className="h-5 w-5 text-green-500" />
                            Easy
                          </SelectItem>
                          <SelectItem value="medium" className="flex items-center gap-2">
                            <ChefHat className="h-5 w-5 text-amber-500" />
                            Medium
                          </SelectItem>
                          <SelectItem value="hard" className="flex items-center gap-2">
                            <Coffee className="h-5 w-5 text-red-500" />
                            Hard
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <Label>Add Ingredients</Label>
                    <Select onValueChange={addIngredient}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an ingredient" />
                      </SelectTrigger>
                      <SelectContent>
                        {inventory
                          .filter(item => !selectedIngredients.find(ing => ing.itemId === item.id))
                          .map(item => (
                            <SelectItem key={item.id} value={item.id} className="flex items-center gap-2">
                              <span className="text-xl">{getCommodityIcon(item.commodity)}</span>
                              {item.commodity} - {item.currentStock} {item.uom} @ R{(item.unitCost || 0).toFixed(2)}/{item.uom}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Selected Ingredients */}
                  {selectedIngredients.length > 0 && (
                    <div className="space-y-3">
                      <Label>Selected Ingredients</Label>
                      {selectedIngredients.map((ingredient) => {
                        const isAvailable = checkAvailability(ingredient.itemId, ingredient.quantityNeeded);
                        
                        return (
                          <div key={ingredient.itemId} className="flex items-center gap-3 p-3 border rounded-lg">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-lg mr-1">{getCommodityIcon(ingredient.commodity)}</span>
                                <span className="font-medium">{ingredient.commodity}</span>
                                {!isAvailable && (
                                  <Badge variant="destructive">Insufficient Stock</Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                R{(ingredient.unitCost || 0).toFixed(2)} per {ingredient.uom}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                value={ingredient.quantityNeeded}
                                onChange={(e) => updateIngredientQuantity(ingredient.itemId, parseFloat(e.target.value) || 0)}
                                className="w-20"
                                min="0"
                                step="0.1"
                              />
                              <span className="text-sm text-muted-foreground w-12">{ingredient.uom}</span>
                              <span className="font-medium w-20 text-right">R{(ingredient.cost || 0).toFixed(2)}</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeIngredient(ingredient.itemId)}
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <Separator />

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Calculator className="h-4 w-4" />
                        <span className="font-medium">Cost Summary</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Total Cost: R{(totalCost || 0).toFixed(2)} | Cost per Serving: R{(costPerServing || 0).toFixed(2)}
                      </div>
                      {costOptimization && (
                        <div className="text-sm font-medium text-green-600">
                          Potential Savings: R{(costOptimization.savings || 0).toFixed(2)} ({(costOptimization.savingsPercentage || 0).toFixed(1)}%)
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline"
                        onClick={handleOptimizeCost}
                        disabled={selectedIngredients.length === 0 || isOptimizing}
                      >
                        <PiggyBank className="h-4 w-4 mr-2" />
                        {isOptimizing ? "Optimizing..." : "Optimize Cost"}
                      </Button>
                      <Button onClick={handleSaveMealPlan} disabled={!mealName || selectedIngredients.length === 0}>
                        <Plus className="h-4 w-4 mr-2" />
                        Save Meal Plan
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cost Optimization Panel */}
            <div>
              {costOptimization && (
                <Card className="mb-6">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <span className="text-xl">💰</span>
                      Cost Optimization
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Original Cost:</span>
                        <span>R{(costOptimization.originalCost || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Optimized Cost:</span>
                        <span className="text-green-600 font-medium">R{(costOptimization.optimizedCost || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Total Savings:</span>
                        <span className="text-green-600">R{(costOptimization.savings || 0).toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Recommendations:</Label>
                      {costOptimization.suggestions.map((suggestion, index) => (
                        <div key={index} className="p-2 bg-muted rounded-md">
                          <div className="text-sm font-medium capitalize flex items-center gap-2">
                            <span className="text-lg">
                              {suggestion.type.includes('substitute') && "🔄"}
                              {suggestion.type.includes('reduce') && "📉"}
                              {suggestion.type.includes('add') && "➕"}
                              {suggestion.type.includes('remove') && "🗑️"}
                              {suggestion.type.includes('portion') && "🍽️"}
                              {!suggestion.type.match(/substitute|reduce|add|remove|portion/) && "💡"}
                            </span>
                            {suggestion.type.replace('_', ' ')}
                          </div>
                          <div className="text-xs text-muted-foreground">{suggestion.description}</div>
                          <div className="text-xs text-green-600">Save: R{(suggestion.impact || 0).toFixed(2)}</div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Quick Stats */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-xl">📊</span>
                    Quick Stats
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <span className="text-lg">🍽️</span>
                      Ingredients Selected
                    </span>
                    <Badge>{selectedIngredients.length}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      <span className="text-lg">⏱️</span>
                      Estimated Prep Time
                    </span>
                    <Badge variant="outline">{estimatedPrepTime} min</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm flex items-center gap-2">
                      {difficulty === "easy" ? <Sparkle className="h-5 w-5 text-green-500" /> : 
                       difficulty === "medium" ? <ChefHat className="h-5 w-5 text-amber-500" /> : 
                       <Coffee className="h-5 w-5 text-red-500" />}
                      Difficulty Level
                    </span>
                    <Badge variant="secondary" className="capitalize">{difficulty}</Badge>
                  </div>
                  {totalCost > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm flex items-center gap-2">
                        <span className="text-lg">💸</span>
                        Budget Efficiency
                      </span>
                      <Badge variant={costPerServing < 5 ? "default" : costPerServing < 10 ? "secondary" : "destructive"}>
                        {costPerServing < 5 ? "Excellent" : costPerServing < 10 ? "Good" : "High"}
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="suggestions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkle className="h-5 w-5" />
                AI Recipe Suggestions
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                Based on your current inventory and optimized for cost efficiency
              </p>
            </CardHeader>
            <CardContent>
              {isLoadingSuggestions ? (
                <div className="text-center py-8">
                  <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                  <p className="text-muted-foreground">Loading recipe suggestions...</p>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {recipeSuggestions.map((suggestion) => (
                    <Card key={suggestion.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                            <span className="text-xl">{getCommodityIcon(suggestion.name)}</span>
                            {suggestion.name}
                          </CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">{suggestion.description}</p>
                          </div>
                          <Badge className="capitalize flex items-center gap-1">
                            <span>
                              {suggestion.category === "breakfast" && "🌄"}
                              {suggestion.category === "lunch" && "☀️"}
                              {suggestion.category === "dinner" && "🌙"}
                              {suggestion.category === "snack" && "🍿"}
                            </span>
                            {suggestion.category}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1">
                            <span className="text-md">👥</span>
                            {suggestion.servings} servings
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-md">⏱️</span>
                            {suggestion.estimatedPrepTime} min
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm">Total Cost:</span>
                            <span className="font-medium">R{(suggestion.estimatedCost || 0).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Per Serving:</span>
                            <span className="font-medium">R{(suggestion.costPerServing || 0).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Available Ingredients:</span>
                            <span className="font-medium">
                              {suggestion.availableIngredients}/{suggestion.totalIngredients}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm flex items-center gap-1">
                              {suggestion.difficulty === "easy" ? <Sparkle className="h-4 w-4 text-green-500" /> : 
                               suggestion.difficulty === "medium" ? <ChefHat className="h-4 w-4 text-amber-500" /> : 
                               <Coffee className="h-4 w-4 text-red-500" />}
                              Difficulty:
                            </span>
                            <span className="font-medium capitalize">{suggestion.difficulty}</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="flex-1"
                            onClick={() => loadRecipeSuggestion(suggestion)}
                          >
                            Use Recipe
                          </Button>
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>{suggestion.name}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <p className="text-muted-foreground">{suggestion.description}</p>
                                
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>Servings: {suggestion.servings}</div>
                                  <div>Prep Time: {suggestion.estimatedPrepTime} min</div>
                                  <div className="flex items-center gap-2">
                                    Difficulty: 
                                    {suggestion.difficulty === "easy" ? <Sparkle className="h-5 w-5 text-green-500" /> : 
                                     suggestion.difficulty === "medium" ? <ChefHat className="h-5 w-5 text-amber-500" /> : 
                                     <Coffee className="h-5 w-5 text-red-500" />}
                                    {suggestion.difficulty}
                                  </div>
                                  <div className="flex items-center gap-2">
                                    Category: 
                                    <span className="text-xl">
                                      {suggestion.category === "breakfast" && "🌄"}
                                      {suggestion.category === "lunch" && "☀️"}
                                      {suggestion.category === "dinner" && "🌙"}
                                      {suggestion.category === "snack" && "🍿"}
                                    </span>
                                    {suggestion.category}
                                  </div>
                                </div>

                                <div>
                                  <h4 className="font-medium mb-2">Ingredients:</h4>
                                  <div className="space-y-1">
                                    {suggestion.ingredients.map((ing, index) => (
                                      <div key={index} className="flex items-center justify-between text-sm">
                                        <span className={ing.available ? "" : "text-muted-foreground"}>
                                          <span className="text-lg mr-1">{getCommodityIcon(ing.commodity)}</span>
                                          {ing.commodity} - {ing.quantity} {ing.uom}
                                        </span>
                                        <Badge variant={ing.available ? "default" : "secondary"}>
                                          {ing.available ? "Available" : "Missing"}
                                        </Badge>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                <div className="pt-4 border-t">
                                  <div className="flex justify-between items-center">
                                    <span className="font-medium">Total Cost: R{(suggestion.estimatedCost || 0).toFixed(2)}</span>
                                    <span className="text-muted-foreground">R{(suggestion.costPerServing || 0).toFixed(2)} per serving</span>
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saved" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Saved Meal Plans</CardTitle>
              <p className="text-sm text-muted-foreground">
                Manage your created meal plans and track costs
              </p>
            </CardHeader>
            <CardContent>
              {mealPlans.length === 0 ? (
                <div className="text-center py-8">
                  <span className="text-5xl mx-auto mb-4 block text-muted-foreground">👨‍🍳</span>
                  <p className="text-muted-foreground">No meal plans saved yet</p>
                  <Button 
                    className="mt-4" 
                    onClick={() => setActiveTab("create")}
                  >
                    Create Your First Meal Plan
                  </Button>
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {mealPlans.map((plan) => (
                    <Card key={plan.id} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <span className="text-xl">{getCommodityIcon(plan.name)}</span>
                              {plan.name}
                            </CardTitle>
                            {plan.description && (
                              <p className="text-sm text-muted-foreground mt-1">{plan.description}</p>
                            )}
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge className="capitalize flex items-center gap-1">
                              <span>
                                {plan.category === "breakfast" && "🌄"}
                                {plan.category === "lunch" && "☀️"}
                                {plan.category === "dinner" && "🌙"}
                                {plan.category === "snack" && "🍿"}
                              </span>
                              {plan.category}
                            </Badge>
                            {plan.isOptimized && (
                              <Badge variant="secondary" className="text-xs">
                                <PiggyBank className="h-3 w-3 mr-1" />
                                Optimized
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-1">
                            <span className="text-md">👥</span>
                            {plan.servings} servings
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-md">⏱️</span>
                            {plan.estimatedPrepTime} min
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm">Total Cost:</span>
                            <span className="font-medium">R{(plan.totalCost || 0).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Per Serving:</span>
                            <span className="font-medium">R{(plan.costPerServing || 0).toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">Ingredients:</span>
                            <span className="font-medium">{plan.ingredients.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm flex items-center gap-1">
                              {plan.difficulty === "easy" ? <Sparkle className="h-4 w-4 text-green-500" /> : 
                               plan.difficulty === "medium" ? <ChefHat className="h-4 w-4 text-amber-500" /> : 
                               <Coffee className="h-4 w-4 text-red-500" />}
                              Difficulty:
                            </span>
                            <span className="font-medium capitalize">{plan.difficulty}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm flex items-center gap-1">
                              <span>📅</span>
                              Created:
                            </span>
                            <span className="font-medium">{new Date(plan.createdDate).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" className="w-full">
                              <BookOpen className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[90vh]">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                <span className="text-xl">{getCommodityIcon(plan.name)}</span>
                                {plan.name}
                              </DialogTitle>
                            </DialogHeader>
                            <ScrollArea className="max-h-[70vh]">
                              <div className="space-y-6 pr-6">
                                {plan.description && (
                                  <p className="text-muted-foreground">{plan.description}</p>
                                )}
                                
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                  <div>
                                    <span className="font-medium">Servings:</span>
                                    <div>{plan.servings}</div>
                                  </div>
                                  <div>
                                    <span className="font-medium">Prep Time:</span>
                                    <div>{plan.estimatedPrepTime} min</div>
                                  </div>
                                  <div>
                                    <span className="font-medium">Difficulty:</span>
                                    <div className="capitalize flex items-center gap-2">
                                      {plan.difficulty === "easy" ? <Sparkle className="h-5 w-5 text-green-500" /> : 
                                       plan.difficulty === "medium" ? <ChefHat className="h-5 w-5 text-amber-500" /> : 
                                       <Coffee className="h-5 w-5 text-red-500" />}
                                      {plan.difficulty}
                                    </div>
                                  </div>
                                  <div>
                                    <span className="font-medium">Category:</span>
                                    <div className="capitalize flex items-center gap-2">
                                      <span className="text-xl">
                                        {plan.category === "breakfast" && "🌄"}
                                        {plan.category === "lunch" && "☀️"}
                                        {plan.category === "dinner" && "🌙"}
                                        {plan.category === "snack" && "🍿"}
                                      </span>
                                      {plan.category}
                                    </div>
                                  </div>
                                </div>

                                <div className="mt-2 text-sm">
                                  <span className="font-medium flex items-center gap-1">
                                    <span className="text-md">📅</span>
                                    Created Date:
                                  </span>
                                  <div>{new Date(plan.createdDate).toLocaleDateString()}</div>
                                </div>

                                <div>
                                  <h4 className="font-medium mb-3">Ingredients:</h4>
                                  <div className="space-y-2">
                                    {plan.ingredients.map((ing, index) => (
                                      <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-md">
                                        <span className="flex items-center gap-2">
                                          <span className="text-lg">{getCommodityIcon(ing.commodity)}</span>
                                          {ing.commodity}
                                        </span>
                                        <span className="text-sm">
                                          {ing.quantityNeeded} {ing.uom} @ R{(ing.unitCost || 0).toFixed(2)}/{ing.uom} = R{(ing.cost || 0).toFixed(2)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {plan.instructions && (
                                  <div>
                                    <h4 className="font-medium mb-3">Cooking Instructions:</h4>
                                    <ol className="space-y-2">
                                      {plan.instructions.map((step, index) => (
                                        <li key={index} className="flex gap-3">
                                          <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm">
                                            {index + 1}
                                          </span>
                                          <span className="text-sm">{step}</span>
                                        </li>
                                      ))}
                                    </ol>
                                  </div>
                                )}

                                {plan.nutritionalInfo && (
                                  <div>
                                    <h4 className="font-medium mb-3">Nutritional Information (per serving):</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                      <div className="text-center p-3 bg-muted rounded-md">
                                        <div className="font-medium">{Math.round(plan.nutritionalInfo.calories / plan.servings)}</div>
                                        <div className="text-muted-foreground">Calories</div>
                                      </div>
                                      <div className="text-center p-3 bg-muted rounded-md">
                                        <div className="font-medium">{((plan.nutritionalInfo?.protein || 0) / (plan.servings || 1)).toFixed(1)}g</div>
                                        <div className="text-muted-foreground">Protein</div>
                                      </div>
                                      <div className="text-center p-3 bg-muted rounded-md">
                                        <div className="font-medium">{((plan.nutritionalInfo?.carbs || 0) / (plan.servings || 1)).toFixed(1)}g</div>
                                        <div className="text-muted-foreground">Carbs</div>
                                      </div>
                                      <div className="text-center p-3 bg-muted rounded-md">
                                        <div className="font-medium">{((plan.nutritionalInfo?.fat || 0) / (plan.servings || 1)).toFixed(1)}g</div>
                                        <div className="text-muted-foreground">Fat</div>
                                      </div>
                                    </div>
                                  </div>
                                )}

                                <div className="pt-4 border-t">
                                  <div className="flex justify-between items-center">
                                    <span className="font-medium">Total Cost: R{(plan.totalCost || 0).toFixed(2)}</span>
                                    <span className="text-muted-foreground">R{(plan.costPerServing || 0).toFixed(2)} per serving</span>
                                  </div>
                                </div>
                              </div>
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Meal Plans</p>
                    <p className="text-2xl font-bold">{insights.totalMealsPlanned}</p>
                  </div>
                  <span className="text-3xl text-muted-foreground">👨‍🍳</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg Cost/Serving</p>
                    <p className="text-2xl font-bold">R{(insights.avgCostPerServing || 0).toFixed(2)}</p>
                  </div>
                  <Calculator className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Stock Utilization</p>
                    <p className="text-2xl font-bold">{(insights.stockUtilization || 0).toFixed(1)}%</p>
                  </div>
                  <ChartLineUp className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Ingredients Used</p>
                    <p className="text-2xl font-bold">{insights.mostUsedIngredients.length}</p>
                  </div>
                  <Lightbulb className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Most Used Ingredients</CardTitle>
              </CardHeader>
              <CardContent>
                {insights.mostUsedIngredients.length > 0 ? (
                  <div className="space-y-3">
                    {insights.mostUsedIngredients.map((ingredient, index) => (
                      <div key={ingredient.commodity} className="flex items-center justify-between">
                        <span className="text-sm flex items-center gap-2">
                          <span className="text-lg">{getCommodityIcon(ingredient.commodity)}</span>
                          {ingredient.commodity}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${(ingredient.usageCount / insights.mostUsedIngredients[0].usageCount) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium w-8">{ingredient.usageCount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-4">No usage data available</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Cost Efficiency Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-green-600 mb-2">Most Cost-Efficient Meals</h4>
                  {insights.costTrends.efficient.length > 0 ? (
                    <div className="space-y-1">
                      {insights.costTrends.efficient.map((meal, index) => (
                        <div key={index} className="text-sm text-muted-foreground">• {meal}</div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No meals created yet</p>
                  )}
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-orange-600 mb-2">Higher Cost Meals</h4>
                  {insights.costTrends.expensive.length > 0 ? (
                    <div className="space-y-1">
                      {insights.costTrends.expensive.map((meal, index) => (
                        <div key={index} className="text-sm text-muted-foreground">• {meal}</div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No meals created yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}