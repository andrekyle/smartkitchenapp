import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
// No longer need these Phosphor icons as we're using native emojis
import { InventoryItem, FraudAlert, StockAlert } from "@/lib/types";

interface DashboardProps {
  inventory: InventoryItem[];
  fraudAlerts: FraudAlert[];
  stockAlerts: StockAlert[];
  onViewInventory: () => void;
  onViewAlerts: () => void;
}

export function Dashboard({ 
  inventory, 
  fraudAlerts, 
  stockAlerts, 
  onViewInventory,
  onViewAlerts 
}: DashboardProps) {
  const totalItems = inventory.length;
  const totalValue = inventory.reduce((sum, item) => sum + (item.totalValue || 0), 0);
  const lowStockItems = stockAlerts.length;
  const criticalAlerts = fraudAlerts.filter(alert => alert.severity === 'critical').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Kitchen Inventory Dashboard</h1>
          <p className="text-muted-foreground">Monitor stock levels, detect fraud, and optimize operations</p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <span className="text-lg text-muted-foreground">📦</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Active inventory items</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <span className="text-lg text-muted-foreground">💰</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">R{totalValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Current inventory value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <span className="text-lg text-muted-foreground">📊</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{lowStockItems}</div>
            <p className="text-xs text-muted-foreground">Need reordering</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <span className="text-lg text-muted-foreground">⚠️</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{criticalAlerts}</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Alerts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-xl text-destructive">🚨</span>
              Fraud Alerts
            </CardTitle>
            <CardDescription>AI-detected suspicious activities</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {fraudAlerts.slice(0, 3).map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 p-3 border rounded-lg">
                <Badge 
                  variant={alert.severity === 'critical' ? 'destructive' : 'secondary'}
                  className={alert.severity === 'critical' ? 'alert-pulse' : ''}
                >
                  {alert.severity}
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{alert.commodity}</p>
                  <p className="text-xs text-muted-foreground">{alert.description}</p>
                </div>
              </div>
            ))}
            <Button onClick={onViewAlerts} variant="outline" className="w-full">
              View All Alerts
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-xl text-accent">📉</span>
              Stock Alerts
            </CardTitle>
            <CardDescription>Items requiring reorder</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stockAlerts.slice(0, 3).map((alert) => (
              <div key={alert.id} className="flex items-start gap-3 p-3 border rounded-lg">
                <Badge variant={alert.alertType === 'out_of_stock' ? 'destructive' : 'secondary'}>
                  {alert.currentStock} left
                </Badge>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{alert.commodity}</p>
                  <p className="text-xs text-muted-foreground">
                    Suggest order: {alert.suggestedOrderQty} units
                  </p>
                </div>
              </div>
            ))}
            <Button onClick={onViewInventory} variant="outline" className="w-full">
              View Inventory
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}