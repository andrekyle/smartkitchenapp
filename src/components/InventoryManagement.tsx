import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { 
  Warning, 
  CalendarBlank, 
  Copy
  // We're using native emojis for food icons now
} from "@/components/ui/phosphor-icons";
import { InventoryItem } from "@/lib/types";

// Food icon mapping using emojis organized by categories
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

// Category -> Commodities mapping for Add Item dependent dropdown
const CATEGORY_COMMODITIES: Record<string, string[]> = {
  "Meat and Sausages": ["Mince","Beef Stew","Wors","Polony","Viennas"],
  "Fish Products": ["Pilchards","Tuna"],
  "Poultry Products": ["Chicken Mixed Portions","Chicken Polony","Chicken Livers","Chicken Breast Fillet"],
  "Spices": ["BBQ Spice","Chicken Spice","Flavourmate","Paprika","Vegetable Seasoning","Salt"],
  "Dairy Products": ["Cheese, Cheddar","Milk, Long Life","Romi, Low Fat Margarine","Cheese Slices"],
  "Fresh & Frozen Vegetables, Fruit": ["Apples","Banana","Beetroot","Cabbage","Carrots","Green Peppers","Mixed Vegetables","Onions","Potatoes","Tomatoes"],
  "Eggs": ["Eggs","Eggs, Medium"],
  "Bakery": ["Bread, Brown","Buns"],
  "Dry Goods": [
    "Baking Powder","Beans, Baked","Beans, Sugar","Chutney","Coffee, Jacobs","Coffee, Ricoffy","Coffee, Urn Bags","Gravy Powder","Liqui Fruit Breakfast  Punch","Liqui Fruit Tropical","Liqui Fruit Orange","Maize Meal","Oats","Pasta, Macaroni","Pasta, Spaghetti","Rice","Salad Dressing, C&B Low Oil","Samp","Soup Powder, Beef & Onion","Soup Powder, Chicken","Soup Powder, Minestrone","Soup Powder, Mushroom","Stock, Beef","Stock, Chicken","Sugar, Brown","Sweet Chilli Sauce","Tea, Five Roses","Tea, Rooibos","Tomato & Onion Tin","Peas, Tinned","Tea, Rooibos Urn Bags","Tomato Sauce","Vinegar","Worcester Sauce","Yeast"
  ],
  "Snacks": ["Biscuits, Tennis","Biscuits, Marie","Biscuits, Choice Assorted","Nik Naks","Water Valpre 500ml","Juice Liqui Fruit 300ml","Juice Rhodes 200ml"],
  "Packaging and Cleaning": ["Clingwrap","Disposable Aprons","Fomo Cup 250ml","Fomo Pack 40","Greaseproof Bags","Mop Caps","Paper Towel Jumbo Roll","Refuse Bags","Tin Foil","Toilet Roll","Carrier Bags"],
};

// Category to food emoji mapping - matching the food emojis used in ChatbotPanel but with more variety
const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  "Meat and Sausages": "🍖",
  "Fish Products": "🐠",
  "Poultry Products": "🐓",
  "Spices": "🔥", // Changed from salt emoji to flame emoji as requested
  "Dairy Products": "🧀",
  "Fresh & Frozen Vegetables, Fruit": "🫐",
  "Eggs": "🥚",
  "Bakery": "🍞",
  "Dry Goods": "🌾",
  "Snacks": "🥨",
  "Packaging and Cleaning": "🧹",
};

// Derive sorted mapping & category list
const SORTED_CATEGORY_COMMODITIES: Record<string, string[]> = Object.fromEntries(
  Object.entries(CATEGORY_COMMODITIES).map(([cat, list]) => [cat, [...list].sort((a,b)=>a.localeCompare(b))])
);
const ALL_CATEGORIES = Object.keys(SORTED_CATEGORY_COMMODITIES).sort((a,b)=>a.localeCompare(b));

// Direct mapping for specific commodities in inventory
const COMMODITY_SPECIFIC_ICONS: Record<string, React.ReactNode> = {
  // Meat and Sausages
  "Mince": "🥩",
  "Beef Stew": "🍲",
  "Wors": "🌭",
  "Polony": "🥓",
  "Viennas": "🌭",
  
  // Fish Products
  "Pilchards": "🐟",
  "Tuna": "🐠",
  
  // Poultry Products
  "Chicken Mixed Portions": "🍗",
  "Chicken Polony": "🥪",
  "Chicken Livers": "🫀",
  "Chicken Breast Fillet": "🍗",
  
  // Spices
  "BBQ Spice": "🔥",
  "Chicken Spice": "🐔",
  "Flavourmate": "🫚", // Changed to jar of spices emoji
  "Paprika": "🌶️", // Changed to red chili emoji as requested
  "Vegetable Seasoning": "🥬",
  "Salt": "🧂",
  
  // Dairy Products
  "Cheese, Cheddar": "🧀",
  "Milk, Long Life": "🥛",
  "Romi, Low Fat Margarine": "🧈",
  "Cheese Slices": "🧀",
  
  // Fresh & Frozen Vegetables, Fruit
  "Apples": "🍎",
  "Banana": "🍌",
  "Beetroot": "🫘",
  "Cabbage": "🥬",
  "Carrots": "🥕",
  "Green Peppers": "🫑",
  "Mixed Vegetables": "🥗",
  "Onions": "🧅",
  "Potatoes": "🥔",
  "Tomatoes": "🍅",
  
  // Eggs
  "Eggs": "🥚",
  "Eggs, Medium": "🥚",
  
  // Bakery
  "Bread, Brown": "🍞",
  "Buns": "🥐",
  
  // Dry Goods
  "Baking Powder": "🧁",
  "Beans, Baked": "🫘",
  "Beans, Sugar": "🫘",
  "Chutney": "🫙",
  "Coffee, Jacobs": "☕",
  "Coffee, Ricoffy": "☕",
  "Coffee, Urn Bags": "☕",
  "Gravy Powder": "🥣",
  "Liqui Fruit Breakfast Punch": "🧃",
  "Liqui Fruit Tropical": "🍹",
  "Liqui Fruit Orange": "🍊",
  "Maize Meal": "🌽",
  "Oats": "🥣",
  "Pasta, Macaroni": "🍝",
  "Pasta, Spaghetti": "🍝",
  "Rice": "🍚",
  "Salad Dressing, C&B Low Oil": "🥗",
  "Samp": "🌾",
  "Soup Powder, Beef & Onion": "🍲",
  "Soup Powder, Chicken": "🐔",
  "Soup Powder, Minestrone": "🍲",
  "Soup Powder, Mushroom": "🍄",
  "Stock, Beef": "🥩",
  "Stock, Chicken": "🐔",
  "Sugar, Brown": "🧂",
  "Sweet Chilli Sauce": "🌶️",
  "Tea, Five Roses": "🍵",
  "Tea, Rooibos": "🍵",
  "Tomato & Onion Tin": "🍅",
  "Peas, Tinned": "🫛",
  "Tea, Rooibos Urn Bags": "🍵",
  "Tomato Sauce": "🍅",
  "Vinegar": "🫙",
  "Worcester Sauce": "🫙",
  "Yeast": "🧫",
  
  // Snacks
  "Biscuits, Tennis": "🍪",
  "Biscuits, Marie": "🍪",
  "Biscuits, Choice Assorted": "🍪",
  "Nik Naks": "🍟",
  "Water Valpre 500ml": "💧",
  "Juice Liqui Fruit 300ml": "🧃",
  "Juice Rhodes 200ml": "🧃",
  
  // Packaging and Cleaning
  "Clingwrap": "🌯",
  "Disposable Aprons": "👕",
  "Fomo Cup 250ml": "🥤",
  "Fomo Pack 40": "📦",
  "Greaseproof Bags": "🛍️",
  "Mop Caps": "🧢",
  "Paper Towel Jumbo Roll": "🧻",
  "Refuse Bags": "🗑️",
  "Tin Foil": "✨",
  "Toilet Roll": "🧻",
  "Carrier Bags": "👜"
};

// Function to get appropriate food emoji for a commodity based on keywords in its name
const getCommodityIcon = (commodity: string, category: string): React.ReactNode => {
  const commodityLower = commodity.toLowerCase();
  
  // Return the category icon if no specific mapping
  if (!commodity) return CATEGORY_ICONS[category] || null;
  
  // Check if we have a direct specific mapping for this commodity
  if (COMMODITY_SPECIFIC_ICONS[commodity]) {
    return COMMODITY_SPECIFIC_ICONS[commodity];
  }
  
  // Generic mappings based on keywords for any new or unspecified items
  // Meat and proteins
  if (commodityLower.includes('chicken')) {
    if (commodityLower.includes('breast')) return "🍗";
    if (commodityLower.includes('liver')) return "🫀";
    if (commodityLower.includes('mixed')) return "🐓";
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
    return "🔥"; // Changed to flame emoji as requested
  }
    
  // Spices and seasonings
  if (commodityLower.includes('spice')) {
    if (commodityLower.includes('bbq')) return "🔥";
    if (commodityLower.includes('chicken')) return "🐔";
    return "🔥"; // Changed to flame emoji as requested
  }
  if (commodityLower.includes('salt')) return "🧂";
  if (commodityLower.includes('seasoning')) return "🌿";
  if (commodityLower.includes('paprika')) return "🌶️"; // Changed to red chili emoji as requested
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
    
  // Packaging and cleaning
  if (commodityLower.includes('bag')) return "👜";
  if (commodityLower.includes('roll')) return "📜";
  if (commodityLower.includes('wrap')) return "🌯";
  if (commodityLower.includes('foil')) return "✨";
  
  // Default to category icon
  return CATEGORY_ICONS[category] || "🍲";
};

// Unit of Measure options (alphabetical)
const UOM_OPTIONS = ["1000s","100s","20s","300ml","48s","500ml","75s","A10","bott","ea","kg","loaf","ltr","pkt","roll","tray30"].sort((a,b)=>a.localeCompare(b));
// Supplier options (alphabetical)
const SUPPLIER_OPTIONS = ["Checkers","J Bag","Mackro","On the Run","Pick n Pay","Pioneer Foods"].sort((a,b)=>a.localeCompare(b));

interface InventoryManagementProps {
  inventory: InventoryItem[];
  onUpdateItem: (item: InventoryItem) => void;
  onAddItem: (item: Omit<InventoryItem, 'id'>) => void;
  onDeleteItem: (itemId: string) => void;
}

export function InventoryManagement({ inventory, onUpdateItem, onAddItem, onDeleteItem }: InventoryManagementProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [newCommodity, setNewCommodity] = useState("");
  const [newUom, setNewUom] = useState("");
  const [newSupplier, setNewSupplier] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editCommodity, setEditCommodity] = useState("");
  const [editSupplier, setEditSupplier] = useState("");
  // Delete functionality state
  const [itemToDelete, setItemToDelete] = useState<InventoryItem | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Admin password for deletion - in a real app, this would be stored securely
  const ADMIN_PASSWORD = "admin123";

  // Function to handle delete confirmation
  const handleDeleteConfirm = () => {
    if (deletePassword === ADMIN_PASSWORD) {
      if (itemToDelete) {
        try {
          onDeleteItem(itemToDelete.id);
          toast.success(`${itemToDelete.commodity} deleted from inventory`);
          handleCloseDeleteDialog();
        } catch (error) {
          console.error("Error deleting item:", error);
          toast.error("Failed to delete item. Please try again.");
        }
      }
    } else {
      setPasswordError("Incorrect password. Please try again.");
    }
  };
  
  // Function to open delete dialog
  const handleOpenDeleteDialog = (item: InventoryItem) => {
    setItemToDelete(item);
    setDeletePassword("");
    setPasswordError("");
    setIsDeleteDialogOpen(true);
  };

  // Function to close delete dialog
  const handleCloseDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletePassword("");
    setPasswordError("");
    setItemToDelete(null);
  };

  // Ensure category filter dropdown (derived from inventory) is alphabetical
  const categories = Array.from(new Set(inventory.map(item => item.category))).sort((a,b)=>a.localeCompare(b));
  
  const filteredInventory = inventory.filter(item => {
    // Text search filter
    const matchesSearch = item.commodity.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (item.invoiceNumber && item.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Category filter
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
    
    // Date filter
    let matchesDate = true;
    if (dateFilter !== "all") {
      const itemDate = new Date(item.purchasedDate);
      const today = new Date();
      
      if (dateFilter === "day") {
        // Filter for items from today
        matchesDate = itemDate.setHours(0, 0, 0, 0) === today.setHours(0, 0, 0, 0);
      } else if (dateFilter === "week") {
        // Filter for items from the past week
        const weekAgo = new Date();
        weekAgo.setDate(today.getDate() - 7);
        matchesDate = itemDate >= weekAgo && itemDate <= today;
      } else if (dateFilter === "month") {
        // Filter for items from the past month
        const monthAgo = new Date();
        monthAgo.setMonth(today.getMonth() - 1);
        matchesDate = itemDate >= monthAgo && itemDate <= today;
      }
    }
    
    return matchesSearch && matchesCategory && matchesDate;
  });

  const getStockStatus = (item: InventoryItem) => {
    if (item.currentStock === 0) return { status: "Out of Stock", variant: "destructive" as const };
    if (item.currentStock <= item.lowStockThreshold) return { status: "Low Stock", variant: "secondary" as const };
    return { status: "In Stock", variant: "default" as const };
  };

  const getRiskBadge = (score: number) => {
    if (score >= 0.8) return { level: "High Risk", variant: "destructive" as const };
    if (score >= 0.5) return { level: "Medium Risk", variant: "secondary" as const };
    return { level: "Low Risk", variant: "default" as const };
  };

  const handleEditSubmit = (formData: FormData) => {
    if (!editingItem) return;
    
    const updatedItem: InventoryItem = {
      ...editingItem,
      commodity: editCommodity, // Use state variable for commodity
      category: editCategory,   // Use state variable for category
      supplier: editSupplier,   // Use state variable for supplier
      currentStock: parseInt(formData.get('currentStock') as string),
      numberOfItems: parseInt(formData.get('numberOfItems') as string) || 1,
      lowStockThreshold: parseInt(formData.get('lowStockThreshold') as string),
      invoiceNumber: formData.get('invoiceNumber') as string || editingItem.invoiceNumber,
    };
    
    onUpdateItem(updatedItem);
    setEditingItem(null);
    setEditCategory("");
    setEditCommodity("");
    setEditSupplier("");
  };

  const handleAddSubmit = (formData: FormData) => {
    const currentStock = parseInt(formData.get('currentStock') as string);
    const numberOfItems = parseInt(formData.get('numberOfItems') as string) || 1; // This is the quantity
    const unitCost = parseFloat(formData.get('unitCost') as string);
    
    const newItem: Omit<InventoryItem, 'id'> = {
      commodity: formData.get('commodity') as string,
      category: formData.get('category') as string,
      supplier: formData.get('supplier') as string,
      uom: formData.get('uom') as string,
      currentStock: currentStock,
      openingStockQty: currentStock,
      openingStockValue: unitCost * currentStock,
      purchaseQty: currentStock, // Set purchase quantity to current stock
      purchaseValue: unitCost * currentStock, // Calculate purchase value based on unit cost and quantity
      purchasedDate: formData.get('purchasedDate') as string || new Date().toISOString().split('T')[0],
      purchasedBy: `${formData.get('firstName') as string} ${formData.get('lastName') as string}`.trim() || 'System',
      totalValue: unitCost * currentStock,
      unitCost: unitCost,
      lowStockThreshold: parseInt(formData.get('lowStockThreshold') as string),
      invoiceNumber: formData.get('invoiceNumber') as string || '',
      expirationDate: formData.get('expirationDate') as string || undefined,
      fraudRiskScore: 0.1,
      numberOfItems: numberOfItems
    };
    
    // Log the new item details for debugging
    console.log('Adding new inventory item:', {
      commodity: newItem.commodity,
      purchaseValue: newItem.purchaseValue,
      purchasedDate: newItem.purchasedDate,
      invoiceNumber: newItem.invoiceNumber
    });
    
    onAddItem(newItem);
    setIsAddDialogOpen(false);
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Inventory Management</h2>
          <p className="text-muted-foreground">Manage stock levels and track items</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline">
              <span className="text-md mr-1">➕</span>
              Add Food Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Inventory Item</DialogTitle>
            </DialogHeader>
            <form action={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={newCategory} onValueChange={(val) => { setNewCategory(val); setNewCommodity(""); }}>
                    <SelectTrigger id="category" className="flex items-center gap-2 w-full">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat} className="flex items-center gap-2">
                          <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
                          <span>{cat}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input type="hidden" name="category" value={newCategory} />
                </div>
                <div>
                  <Label htmlFor="commodity">Commodity</Label>
                  <Select
                    value={newCommodity}
                    onValueChange={setNewCommodity}
                    disabled={!newCategory}
                  >
                    <SelectTrigger id="commodity" className="flex items-center gap-2 w-full">
                      <SelectValue placeholder={newCategory ? "Select commodity" : "Select category first"} />
                    </SelectTrigger>
                    <SelectContent>
                      {newCategory && SORTED_CATEGORY_COMMODITIES[newCategory]?.map(cmd => (
                        <SelectItem key={cmd} value={cmd} className="flex items-center gap-2">
                          <span className="text-xl">{getCommodityIcon(cmd, newCategory)}</span>
                          <span>{cmd}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input type="hidden" name="commodity" value={newCommodity} />
                </div>
                <div>
                  <Label htmlFor="supplier">Supplier</Label>
                  <Select value={newSupplier} onValueChange={setNewSupplier}>
                    <SelectTrigger id="supplier" className="w-full">
                      <SelectValue placeholder="Select supplier" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUPPLIER_OPTIONS.map(s => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input type="hidden" name="supplier" value={newSupplier} />
                </div>
                <div>
                  <Label htmlFor="uom">Unit of Measure</Label>
                  <Select value={newUom} onValueChange={setNewUom}>
                    <SelectTrigger id="uom" className="w-full">
                      <SelectValue placeholder="Select UOM" />
                    </SelectTrigger>
                    <SelectContent>
                      {UOM_OPTIONS.map(u => (
                        <SelectItem key={u} value={u}>{u}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input type="hidden" name="uom" value={newUom} />
                </div>
                <div>
                  <Label htmlFor="currentStock">Initial Stock</Label>
                  <Input id="currentStock" name="currentStock" type="number" required />
                </div>
                <div>
                  <Label htmlFor="numberOfItems">Quantity</Label>
                  <Input id="numberOfItems" name="numberOfItems" type="number" defaultValue="1" required />
                </div>
                <div>
                  <Label htmlFor="unitCost">Unit Cost (R)</Label>
                  <Input id="unitCost" name="unitCost" type="number" step="0.01" required />
                </div>
                <div>
                  <Label htmlFor="lowStockThreshold">Low Stock Threshold</Label>
                  <Input id="lowStockThreshold" name="lowStockThreshold" type="number" required />
                </div>
                <div>
                  <Label htmlFor="purchasedDate">
                    <span className="mr-2">📅</span>
                    Purchased Date
                  </Label>
                  <Input id="purchasedDate" name="purchasedDate" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
                <div>
                  <Label htmlFor="expirationDate" className="flex items-center text-primary">
                    <CalendarBlank className="h-4 w-4 mr-2" />
                    Expiration Date
                  </Label>
                  <Input 
                    id="expirationDate" 
                    name="expirationDate" 
                    type="date" 
                    defaultValue={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]} 
                    className="border-primary/50" 
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" name="firstName" placeholder="Your first name" />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" name="lastName" placeholder="Your last name" />
                </div>
                <div>
                  <Label htmlFor="invoiceNumber">Invoice Number</Label>
                  <Input 
                    id="invoiceNumber" 
                    name="invoiceNumber" 
                    placeholder="Enter invoice number" 
                    defaultValue={`INV-${Date.now().toString().substring(6)}-${new Date().toISOString().split('T')[0].replace(/-/g, '')}`}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={!newCategory || !newCommodity || !newUom || !newSupplier}>Add Item</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">🔍</span>
                <Input
                  placeholder="Search by item, supplier, or invoice..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(category => (
                  <SelectItem key={category} value={category} className="flex items-center gap-2">
                    <span className="mr-2">{CATEGORY_ICONS[category]}</span>
                    <span>{category}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="day" className="flex items-center gap-2">
                  <span className="mr-2">📅</span>
                  <span>Today</span>
                </SelectItem>
                <SelectItem value="week" className="flex items-center gap-2">
                  <span className="mr-2">📅</span>
                  <span>This Week</span>
                </SelectItem>
                <SelectItem value="month" className="flex items-center gap-2">
                  <span className="mr-2">📅</span>
                  <span>This Month</span>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Inventory Items ({filteredInventory.length})</CardTitle>
        </CardHeader>
        <CardContent className="overflow-auto">
          <div className="min-w-full w-max max-w-[1400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[15%]">Item</TableHead>
                  <TableHead className="w-[12%]">Category</TableHead>
                  <TableHead className="w-[10%]">Supplier</TableHead>
                  <TableHead className="w-[10%]">Invoice</TableHead>
                  <TableHead className="w-[8%]">Stock</TableHead>
                  <TableHead className="w-[8%]">Items</TableHead>
                  <TableHead className="w-[10%]">Unit Cost</TableHead>
                  <TableHead className="w-[10%]">Total Value</TableHead>
                  <TableHead className="w-[8%]">Status</TableHead>
                  <TableHead className="w-[7%]">Risk</TableHead>
                  <TableHead className="w-[7%]">Actions</TableHead>
                </TableRow>
              </TableHeader>
            <TableBody>
              {filteredInventory.map((item) => {
                const stockStatus = getStockStatus(item);
                const riskBadge = getRiskBadge(item.fraudRiskScore);
                
                return (
                  <TableRow key={item.id} className="table-hover-row">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getCommodityIcon(item.commodity, item.category)}</span>
                        <span>{item.commodity}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{CATEGORY_ICONS[item.category]}</span>
                        <span>{item.category}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {item.supplier}
                      {item.supplier.includes('Unknown') || item.supplier.includes('Fake') && (
                        <Warning className="h-4 w-4 text-destructive ml-1 inline" />
                      )}
                    </TableCell>
                    <TableCell>
                      {item.invoiceNumber ? (
                        <div className="flex items-center gap-2">
                          <span>{item.invoiceNumber}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 ml-auto"
                            onClick={() => {
                              navigator.clipboard.writeText(item.invoiceNumber || '');
                            }}
                            aria-label="Copy invoice number"
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      ) : (
                        '-' 
                      )}
                    </TableCell>
                    <TableCell>{item.currentStock} {item.uom}</TableCell>
                    <TableCell>{item.numberOfItems || 1}</TableCell>
                    <TableCell>R{(item.unitCost || 0).toFixed(2)}</TableCell>
                    <TableCell>R{(item.totalValue || 0).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge variant={stockStatus.variant}>{stockStatus.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={riskBadge.variant}>{riskBadge.level}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-1">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                setEditingItem(item);
                                setEditCategory(item.category);
                                setEditCommodity(item.commodity);
                                setEditSupplier(item.supplier);
                              }}
                            >
                              <span className="text-md">✏️</span>
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit {item.commodity}</DialogTitle>
                            </DialogHeader>
                            <form action={handleEditSubmit} className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label htmlFor="edit-category">Category</Label>
                                  <Select value={editCategory} onValueChange={(val) => { setEditCategory(val); setEditCommodity(""); }}>
                                    <SelectTrigger id="edit-category" className="flex items-center gap-2 w-full">
                                      <SelectValue placeholder="Select category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {ALL_CATEGORIES.map(cat => (
                                        <SelectItem key={cat} value={cat} className="flex items-center gap-2">
                                          <span className="text-xl">{CATEGORY_ICONS[cat]}</span>
                                          <span>{cat}</span>
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <input type="hidden" name="category" value={editCategory} />
                                </div>
                                <div>
                                  <Label htmlFor="edit-commodity">Commodity</Label>
                                  <Select
                                    value={editCommodity}
                                    onValueChange={setEditCommodity}
                                    disabled={!editCategory}
                                  >
                                    <SelectTrigger id="edit-commodity" className="flex items-center gap-2 w-full">
                                      <SelectValue placeholder={editCategory ? "Select commodity" : "Select category first"} />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {editCategory && SORTED_CATEGORY_COMMODITIES[editCategory]?.map(cmd => (
                                        <SelectItem key={cmd} value={cmd} className="flex items-center gap-2">
                                          <span className="text-xl">{getCommodityIcon(cmd, editCategory)}</span>
                                          <span>{cmd}</span>
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <input type="hidden" name="commodity" value={editCommodity} />
                                </div>
                                <div>
                                  <Label htmlFor="edit-supplier">Supplier</Label>
                                  <Select value={editSupplier} onValueChange={setEditSupplier}>
                                    <SelectTrigger id="edit-supplier" className="w-full">
                                      <SelectValue placeholder="Select supplier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {SUPPLIER_OPTIONS.map(s => (
                                        <SelectItem key={s} value={s}>{s}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <input type="hidden" name="supplier" value={editSupplier} />
                                </div>
                                <div>
                                  <Label htmlFor="edit-currentStock">Current Stock</Label>
                                  <Input 
                                    id="edit-currentStock" 
                                    name="currentStock" 
                                    type="number"
                                    defaultValue={editingItem?.currentStock}
                                    required 
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="edit-numberOfItems">Number of Items</Label>
                                  <Input 
                                    id="edit-numberOfItems" 
                                    name="numberOfItems" 
                                    type="number"
                                    defaultValue={editingItem?.numberOfItems || 1}
                                    required 
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="edit-lowStockThreshold">Low Stock Threshold</Label>
                                  <Input 
                                    id="edit-lowStockThreshold" 
                                    name="lowStockThreshold" 
                                    type="number"
                                    defaultValue={editingItem?.lowStockThreshold}
                                    required 
                                  />
                                </div>
                                <div>
                                  <Label htmlFor="edit-invoiceNumber">Invoice Number</Label>
                                  <Input 
                                    id="edit-invoiceNumber" 
                                    name="invoiceNumber" 
                                    defaultValue={editingItem?.invoiceNumber || ''}
                                  />
                                </div>
                              </div>
                              <Button type="submit" className="w-full" disabled={!editCategory || !editCommodity || !editSupplier}>Update Item</Button>
                            </form>
                          </DialogContent>
                        </Dialog>
                        
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenDeleteDialog(item);
                          }}
                          aria-label="Delete item"
                          title="Delete item"
                        >
                          <span className="text-md">🗑️</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={(open) => {
        if (!open) handleCloseDeleteDialog();
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {itemToDelete && (
              <div className="text-center pb-2">
                <div className="text-xl mb-2">{getCommodityIcon(itemToDelete.commodity, itemToDelete.category)}</div>
                <p>Are you sure you want to delete <strong>{itemToDelete.commodity}</strong>?</p>
                <p className="text-sm text-muted-foreground">This action cannot be undone.</p>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="delete-password">
                <div className="flex items-center gap-2">
                  <span>🔒</span>
                  <span>Administrator Password</span>
                </div>
              </Label>
              <Input 
                id="delete-password" 
                type="password" 
                placeholder="Enter password to confirm deletion"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && deletePassword) {
                    e.preventDefault();
                    handleDeleteConfirm();
                  }
                }}
                autoFocus
              />
              {passwordError && (
                <p className="text-sm text-destructive">{passwordError}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Please enter the administrator password to delete this inventory item.
                (Use "admin123" for this demo)
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={handleCloseDeleteDialog}>Cancel</Button>
              <Button 
                variant="destructive" 
                onClick={handleDeleteConfirm}
                disabled={!deletePassword}
              >
                Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}