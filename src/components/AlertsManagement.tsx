import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { CheckCircle } from "@/components/ui/phosphor-icons";
import { FraudAlert, StockAlert } from "@/lib/types";
import { EnhancedRequestQueue } from "@/lib/EnhancedRequestQueue";

interface AlertsManagementProps {
  fraudAlerts: FraudAlert[];
  stockAlerts: StockAlert[];
  onResolveAlert: (alertId: string, type: 'fraud' | 'stock') => void;
}

export function AlertsManagement({ fraudAlerts, stockAlerts, onResolveAlert }: AlertsManagementProps) {
  const [selectedAlert, setSelectedAlert] = useState<FraudAlert | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'default';
      default: return 'default';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    return `📅 ${new Date(timestamp).toLocaleString()}`;
  };

  const unresolvedFraudAlerts = fraudAlerts.filter(alert => !alert.resolved);
  const unacknowledgedStockAlerts = stockAlerts.filter(alert => !alert.acknowledged);
  
  const openAlertDetails = (alert: FraudAlert) => {
    setSelectedAlert(alert);
    setDetailsOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Alerts Management</h2>
        <p className="text-muted-foreground">Monitor and respond to system alerts</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Fraud Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-xl text-destructive">🚨</span>
              Fraud Detection Alerts
              <Badge variant="destructive" className="ml-auto">
                {unresolvedFraudAlerts.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {unresolvedFraudAlerts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="text-4xl mx-auto mb-4 block text-green-500 h-10 w-10" />
                <p>No active fraud alerts</p>
              </div>
            ) : (
              unresolvedFraudAlerts.map((alert) => (
                <div key={alert.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={getSeverityColor(alert.severity) as any}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                        <span className="font-medium">{alert.commodity}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {alert.description}
                      </p>
                      <div className="bg-muted p-3 rounded-md">
                        <p className="text-sm font-medium text-primary">Recommended Action:</p>
                        <p className="text-sm">{alert.suggestedAction}</p>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <span className="text-md">⏱️</span>
                      {formatTimestamp(alert.timestamp)}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openAlertDetails(alert)}
                      >
                        <span className="text-md mr-1">👁️</span>
                        Details
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onResolveAlert(alert.id, 'fraud')}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Resolve
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Stock Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-xl text-accent">📉</span>
              Stock Level Alerts
              <Badge variant="secondary" className="ml-auto">
                {unacknowledgedStockAlerts.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {unacknowledgedStockAlerts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <CheckCircle className="text-4xl mx-auto mb-4 block text-green-500 h-10 w-10" />
                <p>All stock levels adequate</p>
              </div>
            ) : (
              unacknowledgedStockAlerts.map((alert) => (
                <div key={alert.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={alert.alertType === 'out_of_stock' ? 'destructive' : 'secondary'}>
                          {alert.alertType === 'out_of_stock' ? 'OUT OF STOCK' : 'LOW STOCK'}
                        </Badge>
                        <span className="font-medium">{alert.commodity}</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Current Stock:</p>
                          <p className="font-medium">{alert.currentStock} units</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Threshold:</p>
                          <p className="font-medium">{alert.threshold} units</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Days Remaining:</p>
                          <p className="font-medium">{alert.estimatedDaysRemaining} days</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Suggested Order:</p>
                          <p className="font-medium">{alert.suggestedOrderQty} units</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <span className="text-md">⏱️</span>
                      {formatTimestamp(alert.timestamp)}
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          // This would create a purchase order in a real app
                          console.log('Creating order for:', alert.commodity);
                        }}
                      >
                        <span className="text-md mr-1">🛒</span>
                        Order Now
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onResolveAlert(alert.id, 'stock')}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Acknowledge
                      </Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Summary Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Alert Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-destructive">
                {fraudAlerts.filter(a => a.severity === 'critical' && !a.resolved).length}
              </div>
              <p className="text-sm text-muted-foreground">Critical Fraud Alerts</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">
                {stockAlerts.filter(a => a.alertType === 'out_of_stock' && !a.acknowledged).length}
              </div>
              <p className="text-sm text-muted-foreground">Out of Stock Items</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary-foreground">
                {fraudAlerts.filter(a => a.resolved).length}
              </div>
              <p className="text-sm text-muted-foreground">Resolved Fraud Alerts</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary-foreground">
                {stockAlerts.filter(a => a.acknowledged).length}
              </div>
              <p className="text-sm text-muted-foreground">Acknowledged Stock Alerts</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alert Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedAlert && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Badge variant={getSeverityColor(selectedAlert.severity) as any}>
                    {selectedAlert.severity.toUpperCase()}
                  </Badge>
                  <span>{selectedAlert.commodity} Alert</span>
                </DialogTitle>
                <DialogDescription>
                  Alert Type: {selectedAlert.alertType.replace('_', ' ').toUpperCase()}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedAlert.description}</p>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium">Recommended Action</h4>
                  <div className="bg-muted p-3 rounded-md">
                    <p className="text-sm">{selectedAlert.suggestedAction}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-sm">Alert ID</h4>
                    <p className="text-xs text-muted-foreground">{selectedAlert.id}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">Reported</h4>
                    <p className="text-xs text-muted-foreground">{new Date(selectedAlert.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              <DialogFooter className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setDetailsOpen(false)}
                >
                  Close
                </Button>
                <Button 
                  onClick={() => {
                    onResolveAlert(selectedAlert.id, 'fraud');
                    setDetailsOpen(false);
                  }}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Resolve
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}