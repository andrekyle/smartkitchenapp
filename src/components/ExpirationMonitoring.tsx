import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { InventoryItem } from '@/lib/types';
import { checkExpiringItems } from '@/lib/ai-helpers';
import { Badge } from '@/components/ui/badge';
import { Warning, Clock } from '@/components/ui/phosphor-icons';
import { toast } from 'sonner';

interface ExpirationMonitoringProps {
  inventory: InventoryItem[];
  onUpdateItem?: (updatedItem: InventoryItem) => void;
}

export function ExpirationMonitoring({ inventory, onUpdateItem }: ExpirationMonitoringProps) {
  const [activeTab, setActiveTab] = useState('expiring');
  const [isLoading, setIsLoading] = useState(false);
  const [filteredCategory, setFilteredCategory] = useState<string | null>(null);
  
  const { expiringItems, expiredItems } = checkExpiringItems(inventory);
  
  const uniqueCategories = [...new Set(inventory.map(item => item.category))];
  
  // Filter items based on selected category
  const filteredExpiringItems = filteredCategory 
    ? expiringItems.filter(item => item.category === filteredCategory)
    : expiringItems;
    
  const filteredExpiredItems = filteredCategory 
    ? expiredItems.filter(item => item.category === filteredCategory)
    : expiredItems;
  
  // Calculate expiration statistics
  const expiringCount = {
    critical: expiringItems.filter(item => item.daysUntilExpiration <= 3).length,
    warning: expiringItems.filter(item => item.daysUntilExpiration > 3 && item.daysUntilExpiration <= 7).length,
    upcoming: expiringItems.filter(item => item.daysUntilExpiration > 7).length,
    total: expiringItems.length
  };
  
  const expiredCount = expiredItems.length;
  
  // Format date for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-ZA', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric'
    });
  };
  
  // Get appropriate badge color based on days until expiration
  const getExpirationBadge = (days: number) => {
    if (days <= 3) return <Badge variant="destructive">{days} days</Badge>;
    if (days <= 7) return <Badge variant="secondary" className="bg-amber-500/20 text-amber-700 hover:bg-amber-500/30">{days} days</Badge>;
    return <Badge variant="outline">{days} days</Badge>;
  };
  
  // Handle discard action for expired items
  const handleDiscardItem = (item: InventoryItem) => {
    if (!onUpdateItem) {
      toast.error("Update functionality is not available");
      return;
    }
    
    setIsLoading(true);
    setTimeout(() => {
      // Update item with zero stock to mark as discarded
      onUpdateItem({
        ...item,
        currentStock: 0
      });
      toast.success(`${item.commodity} has been marked as discarded`);
      setIsLoading(false);
    }, 500);
  };
  
  // Calculate total value of expiring and expired items
  const calculateTotalValue = (items: InventoryItem[]) => {
    return items.reduce((total, item) => total + (item.currentStock * item.unitCost), 0);
  };
  
  const expiringValue = calculateTotalValue(expiringItems);
  const expiredValue = calculateTotalValue(expiredItems);
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4">
        <Card className="flex-1">
          <CardHeader className="pb-2">
            <CardTitle>Expiration Summary</CardTitle>
            <CardDescription>Overview of inventory expiration status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-lg">
                <span className="text-2xl font-bold">{expiringCount.total}</span>
                <span className="text-sm text-muted-foreground">Expiring Items</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-destructive/10 rounded-lg">
                <span className="text-2xl font-bold">{expiringCount.critical}</span>
                <span className="text-sm text-muted-foreground">Critical (≤3 days)</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-amber-500/10 rounded-lg">
                <span className="text-2xl font-bold">{expiringCount.warning}</span>
                <span className="text-sm text-muted-foreground">Warning (≤7 days)</span>
              </div>
              <div className="flex flex-col items-center justify-center p-4 bg-destructive/20 rounded-lg">
                <span className="text-2xl font-bold">{expiredCount}</span>
                <span className="text-sm text-muted-foreground">Expired Items</span>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <div className="w-full flex flex-col gap-2">
              <div className="text-sm text-muted-foreground">
                Total value of expiring items: <span className="font-medium">R {expiringValue.toFixed(2)}</span>
              </div>
              <div className="text-sm text-muted-foreground">
                Total value of expired items: <span className="font-medium">R {expiredValue.toFixed(2)}</span>
              </div>
            </div>
          </CardFooter>
        </Card>
      </div>
      
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
          <h2 className="text-2xl font-bold">Expiration Monitoring</h2>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setFilteredCategory(null)} 
              className={!filteredCategory ? 'bg-primary/10' : ''}
            >
              All Categories
            </Button>
            {uniqueCategories.map(category => (
              <Button 
                key={category} 
                variant="outline" 
                size="sm" 
                onClick={() => setFilteredCategory(category)}
                className={filteredCategory === category ? 'bg-primary/10' : ''}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
        
        <Tabs defaultValue="expiring" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="expiring" className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Expiring Soon ({expiringItems.length})
            </TabsTrigger>
            <TabsTrigger value="expired" className="flex items-center gap-2">
              <Warning className="h-4 w-4" />
              Expired Items ({expiredItems.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="expiring">
            {filteredExpiringItems.length > 0 ? (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Supplier</TableHead>
                        <TableHead>Expiration Date</TableHead>
                        <TableHead>Time Remaining</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExpiringItems.map(item => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.commodity}</TableCell>
                          <TableCell>{item.category}</TableCell>
                          <TableCell>{item.supplier}</TableCell>
                          <TableCell>{formatDate(item.expirationDate)}</TableCell>
                          <TableCell>{getExpirationBadge(item.daysUntilExpiration)}</TableCell>
                          <TableCell>{item.currentStock} {item.uom}</TableCell>
                          <TableCell>R {(item.currentStock * item.unitCost).toFixed(2)}</TableCell>
                          <TableCell>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => {
                                toast.info(`Use soon: ${item.commodity} - ${item.daysUntilExpiration} days left`);
                              }}
                            >
                              Mark for Use
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-8 flex flex-col items-center justify-center">
                  <Clock className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium mb-2">No expiring items found</p>
                  <p className="text-sm text-muted-foreground">
                    {filteredCategory 
                      ? `No items in the "${filteredCategory}" category are expiring within 30 days.` 
                      : 'None of your inventory items are expiring within 30 days.'}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="expired">
            {filteredExpiredItems.length > 0 ? (
              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead>Expiration Date</TableHead>
                        <TableHead>Expired For</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExpiredItems.map(item => (
                        <TableRow key={item.id} className="bg-destructive/5">
                          <TableCell className="font-medium">{item.commodity}</TableCell>
                          <TableCell>{item.category}</TableCell>
                          <TableCell>{formatDate(item.expirationDate)}</TableCell>
                          <TableCell><Badge variant="destructive">{item.daysSinceExpiration} days</Badge></TableCell>
                          <TableCell>{item.currentStock} {item.uom}</TableCell>
                          <TableCell>R {(item.currentStock * item.unitCost).toFixed(2)}</TableCell>
                          <TableCell>
                            <Button 
                              variant="destructive" 
                              size="sm" 
                              disabled={isLoading}
                              onClick={() => handleDiscardItem(item)}
                            >
                              Discard
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-8 flex flex-col items-center justify-center">
                  <Warning className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium mb-2">No expired items found</p>
                  <p className="text-sm text-muted-foreground">
                    {filteredCategory 
                      ? `No expired items in the "${filteredCategory}" category.` 
                      : 'None of your inventory items have expired.'}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
