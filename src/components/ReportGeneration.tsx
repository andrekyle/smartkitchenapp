import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format, endOfWeek, startOfWeek, getMonth, parseISO } from 'date-fns';
import { Trash2 } from 'lucide-react'; // Import the trash icon
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { InventoryItem } from '@/lib/types';

// Define the invoice entry type
interface InvoiceEntry {
  id: string;
  date: Date;
  program: string;
  invoiceNumber: string;
  supplier: string;
  totalIncVat: number;
  vat: number;
  totalExcVat: number;
  commodity?: string;
  category?: string;
}

interface ReportGenerationProps {
  inventory: InventoryItem[];
}

// Define months for the dropdown
const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

// Define programs for the dropdown
const PROGRAMS = [
  "Bambanani", "Ignite", "Outreach", "Talent Day", "Community Support", "Education"
];

// Define a list of common suppliers
const COMMON_SUPPLIERS = [
  "Makro",
  "Checkers",
  "Pick n Pay",
  "Shoprite",
  "Woolworths",
  "Boxer",
  "Spar",
  "Fruit & Veg City",
  "Food Lover's Market",
  "Other"
];

// Safe format function that won't crash with invalid dates
const safeFormat = (date: Date | null | undefined, formatString: string): string => {
  try {
    if (!date || isNaN(date.getTime())) {
      return format(new Date(), formatString);
    }
    return format(date, formatString);
  } catch (error) {
    console.error('Error formatting date:', error);
    return format(new Date(), formatString);
  }
};

export function ReportGeneration({ inventory }: ReportGenerationProps) {
  const [reportDate, setReportDate] = useState<Date>(new Date());
  const [selectedMonth, setSelectedMonth] = useState<string>(MONTHS[getMonth(new Date())]);
  const [centreName, setCentreName] = useState<string>("DIEPSLOOT");
  const [invoices, setInvoices] = useState<InvoiceEntry[]>([]);
  const [suppliers, setSuppliers] = useState<string[]>([]); // Add state for suppliers
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<InvoiceEntry | null>(null);
  const [deletePassword, setDeletePassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const ADMIN_PASSWORD = "delete123"; // Hardcoded password

  // Convert inventory items to invoice entries
  useEffect(() => {
    if (inventory && inventory.length > 0) {
      const inventoryInvoices: InvoiceEntry[] = inventory
        .filter(item => 
          // Include items with purchase values > 0 and a purchase date
          item.purchaseValue > 0 &&
          item.purchasedDate // Make sure there's a purchase date
        )
        .map((item, index) => {
          // Calculate VAT (15%) from purchase value
          const totalIncVat = item.purchaseValue || 0;
          // Calculate VAT at 15% - VAT is 15/115 of the VAT-inclusive amount for better accuracy
          const vat = totalIncVat * (15/115);
          const totalExcVat = totalIncVat - vat;
          
          // Safely parse the date string
          let purchaseDate = new Date();
          try {
            if (item.purchasedDate) {
              const parsedDate = parseISO(item.purchasedDate);
              if (!isNaN(parsedDate.getTime())) {
                purchaseDate = parsedDate;
              }
            }
          } catch (error) {
            console.error('Error parsing purchase date:', error);
          }
          
          const invoiceNumber = item.invoiceNumber || 
            `INV-${item.id.substring(0, 4)}-${safeFormat(purchaseDate, 'yyyyMMdd')}`;
          
          return {
            id: item.id,
            date: purchaseDate,
            program: item.category || "Unspecified",
            invoiceNumber: invoiceNumber,
            supplier: item.supplier || "Unspecified",
            totalIncVat: totalIncVat,
            vat: vat,
            totalExcVat: totalExcVat,
            commodity: item.commodity,
            category: item.category
          };
        })
        // Sort by date, most recent first
        .sort((a, b) => b.date.getTime() - a.date.getTime());
      
      // Log the converted invoices for debugging
      console.log('Inventory items converted to invoices:', {
        total: inventory.length,
        filtered: inventoryInvoices.length,
        items: inventoryInvoices
      });
      
      setInvoices(inventoryInvoices);
    } else {
      setInvoices([]);
    }
  }, [inventory]);

  // Extract unique suppliers from inventory and merge with common suppliers
  useEffect(() => {
    const inventorySuppliers = (inventory || [])
      .map(item => item.supplier)
      .filter(Boolean) as string[];
      
    const combinedSuppliers = [...COMMON_SUPPLIERS, ...inventorySuppliers];
    const uniqueSuppliers = Array.from(new Set(combinedSuppliers));
    
    setSuppliers(uniqueSuppliers.sort());
  }, [inventory]);

  // Handle opening the delete confirmation dialog
  const handleOpenDeleteDialog = (invoice: InvoiceEntry) => {
    setInvoiceToDelete(invoice);
    setIsDeleteDialogOpen(true);
    setDeletePassword("");
    setPasswordError("");
  };

  // Handle closing the delete confirmation dialog
  const handleCloseDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setInvoiceToDelete(null);
    setDeletePassword("");
    setPasswordError("");
  };

  // Handle deleting an invoice
  const handleDeleteConfirm = () => {
    if (deletePassword === ADMIN_PASSWORD) {
      if (invoiceToDelete) {
        setInvoices(invoices.filter(invoice => invoice.id !== invoiceToDelete.id));
        handleCloseDeleteDialog();
      }
    } else {
      setPasswordError("Incorrect password. Deletion cancelled.");
    }
  };

  // New invoice form state
  const [newInvoice, setNewInvoice] = useState<Partial<InvoiceEntry>>({
    date: new Date(),
    program: "",
    invoiceNumber: "",
    supplier: "",
    totalIncVat: 0,
    vat: 0,
    totalExcVat: 0
  });

  // Calculate totals
  const totalIncVat = invoices.reduce((sum, invoice) => sum + invoice.totalIncVat, 0);
  const totalVat = invoices.reduce((sum, invoice) => sum + invoice.vat, 0);
  const totalExcVat = invoices.reduce((sum, invoice) => sum + invoice.totalExcVat, 0);

  // Calculate the end of the week for the selected date
  // Ensure reportDate is valid before using it in date-fns functions
  const validReportDate = isNaN(reportDate.getTime()) ? new Date() : reportDate;
  const weekEndDate = endOfWeek(validReportDate, { weekStartsOn: 1 }); // weekStartsOn: 1 means week starts on Monday
  const weekStartDate = startOfWeek(validReportDate, { weekStartsOn: 1 });
  const numberOfDays = 7; // Standard week

  // Handle input changes for new invoice
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'totalIncVat') {
      const incVatValue = parseFloat(value) || 0;
      // Calculate VAT at 15% - VAT is 15/115 of the VAT-inclusive amount
      // This is more accurate than just taking 15% of the total
      const vatValue = incVatValue * (15/115); 
      const excVatValue = incVatValue - vatValue; // Calculate total excl VAT
      
      setNewInvoice({
        ...newInvoice,
        [name]: incVatValue,
        vat: parseFloat(vatValue.toFixed(2)),
        totalExcVat: parseFloat(excVatValue.toFixed(2))
      });
    } else {
      setNewInvoice({ ...newInvoice, [name]: value });
    }
  };

  // Handle adding a new invoice
  const handleAddInvoice = () => {
    if (!newInvoice.program || !newInvoice.invoiceNumber || !newInvoice.supplier) {
      alert("Please fill in all required fields");
      return;
    }

    const nextId = `manual-${Date.now()}`;
    const invoiceToAdd: InvoiceEntry = {
      id: nextId,
      date: newInvoice.date || new Date(),
      program: newInvoice.program || "",
      invoiceNumber: newInvoice.invoiceNumber || "",
      supplier: newInvoice.supplier || "",
      totalIncVat: newInvoice.totalIncVat || 0,
      vat: newInvoice.vat || 0,
      totalExcVat: newInvoice.totalExcVat || 0,
      commodity: "Manual entry", // Indicate this was added manually
      category: newInvoice.program
    };

    setInvoices([...invoices, invoiceToAdd]);
    
    // Reset form
    setNewInvoice({
      date: new Date(),
      program: "",
      invoiceNumber: "",
      supplier: "",
      totalIncVat: 0,
      vat: 0,
      totalExcVat: 0
    });
  };

  // Handle printing the report
  const handlePrintReport = () => {
    window.print();
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-ZA', { 
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h2 className="text-2xl font-bold">Reports Generation</h2>
        <p className="text-muted-foreground">Generate weekly purchase records</p>
      </div>

      <div className="grid gap-6 print:hidden">
        <Card>
          <CardHeader>
            <CardTitle>Report Settings</CardTitle>
            <CardDescription>Configure your weekly purchase record report</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="reportDate">Week Ending Date</Label>
                <Input 
                  id="reportDate" 
                  type="date" 
                  value={safeFormat(weekEndDate, "yyyy-MM-dd")}
                  onChange={(e) => {
                    try {
                      // Check if the input value is empty or null
                      if (!e.target.value) {
                        console.log("Date input cleared, using current date");
                        setReportDate(new Date());
                        return;
                      }
                      
                      // If there's a value, try to create a valid date
                      const newDate = new Date(e.target.value);
                      
                      // Check if it's a valid date before setting it
                      if (!isNaN(newDate.getTime())) {
                        setReportDate(newDate);
                      } else {
                        console.log("Invalid date format, using current date");
                        setReportDate(new Date());
                      }
                    } catch (error) {
                      console.error("Error handling date change:", error);
                      setReportDate(new Date());
                    }
                  }}
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="month">Month</Label>
                <Select 
                  value={selectedMonth}
                  onValueChange={(value) => {
                    try {
                      if (value) {
                        setSelectedMonth(value);
                      } else {
                        // If somehow the value is empty, set to current month
                        setSelectedMonth(MONTHS[getMonth(new Date())]);
                      }
                    } catch (error) {
                      console.error("Error setting month:", error);
                      setSelectedMonth(MONTHS[getMonth(new Date())]);
                    }
                  }}
                >
                  <SelectTrigger id="month" className="w-full">
                    <SelectValue placeholder="Select Month" />
                  </SelectTrigger>
                  <SelectContent>
                    {MONTHS.map(month => (
                      <SelectItem key={month} value={month}>{month}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="centreName">Centre Name</Label>
                <Input 
                  id="centreName" 
                  value={centreName}
                  onChange={(e) => setCentreName(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add New Invoice</CardTitle>
            <CardDescription>Enter details for a new purchase invoice</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="date">Invoice Date</Label>
                <Input 
                  id="date" 
                  name="date"
                  type="date" 
                  value={newInvoice.date ? safeFormat(new Date(newInvoice.date), "yyyy-MM-dd") : ""}
                  onChange={(e) => {
                    const dateValue = e.target.value || new Date().toISOString().split('T')[0];
                    setNewInvoice({...newInvoice, date: new Date(dateValue)})
                  }}
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="program">Program</Label>
                <Select 
                  value={newInvoice.program}
                  onValueChange={(value) => setNewInvoice({...newInvoice, program: value})}
                >
                  <SelectTrigger id="program" className="w-full">
                    <SelectValue placeholder="Select Program" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROGRAMS.map(program => (
                      <SelectItem key={program} value={program}>{program}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="invoiceNumber">Invoice Number</Label>
                <Input 
                  id="invoiceNumber" 
                  name="invoiceNumber"
                  value={newInvoice.invoiceNumber || ""}
                  onChange={handleInputChange}
                  className="w-full"
                />
              </div>
              <div>
                <Label htmlFor="supplier">Supplier</Label>
                <Select
                  value={newInvoice.supplier || ""}
                  onValueChange={(value) => setNewInvoice({ ...newInvoice, supplier: value })}
                >
                  <SelectTrigger id="supplier" className="w-full">
                    <SelectValue placeholder="Select Supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map(supplier => (
                      <SelectItem key={supplier} value={supplier}>{supplier}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="totalIncVat">Total (Incl. VAT)</Label>
                <Input 
                  id="totalIncVat" 
                  name="totalIncVat"
                  type="number"
                  step="0.01"
                  value={newInvoice.totalIncVat || ""}
                  onChange={handleInputChange}
                  className="w-full"
                />
              </div>
              <div className="flex space-x-4">
                <div className="flex-1">
                  <Label htmlFor="vat">VAT (15%)</Label>
                  <Input 
                    id="vat" 
                    name="vat"
                    type="number"
                    step="0.01"
                    value={newInvoice.vat || ""}
                    readOnly
                    className="w-full bg-muted"
                  />
                </div>
                <div className="flex-1">
                  <Label htmlFor="totalExcVat">Total (Excl. VAT)</Label>
                  <Input 
                    id="totalExcVat" 
                    name="totalExcVat"
                    type="number"
                    step="0.01"
                    value={newInvoice.totalExcVat || ""}
                    readOnly
                    className="w-full bg-muted"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-start">
              <Button onClick={handleAddInvoice} className="mt-4" size="sm" variant="outline">
                <span className="text-md mr-1">📝</span>
                Add Invoice
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handlePrintReport} className="print:hidden">
            <span className="text-md mr-2">🖨️</span>
            Print Report
          </Button>
        </div>
      </div>

      {/* Report Template - This will be visible in print view */}
      <div className="print:block print:m-10">
        <div className="text-center mb-6">
          <h1 className="text-xl font-bold uppercase">WEEKLY PURCHASE RECORD</h1>
          <div className="grid grid-cols-2 mt-2">
            <div className="text-left">
              <p className="font-bold uppercase">AFRIKA TIKKUN FOUNDATION</p>
            </div>
            <div className="text-right">
              <p>Month: {selectedMonth}</p>
              <p>Wk. Ending: {safeFormat(weekEndDate, "dd-MMM-yy")}</p>
              <p>Sunday: {safeFormat(weekEndDate, "dd-MMM-yy")}</p>
            </div>
          </div>
          <div className="flex justify-between mt-2">
            <div className="text-left">
              <p>Centre Name: <span className="font-bold">{centreName}</span></p>
            </div>
            <div className="text-right">
              <p>No. of days: {numberOfDays}</p>
            </div>
          </div>
        </div>

        <Table className="border border-slate-300 mt-6">
          <TableHeader className="bg-slate-100">
            <TableRow>
              <TableHead className="border border-slate-300 text-center">No</TableHead>
              <TableHead className="border border-slate-300 text-center">Inv Date</TableHead>
              <TableHead className="border border-slate-300 text-center">Program</TableHead>
              <TableHead className="border border-slate-300 text-center">Invoice Number</TableHead>
              <TableHead className="border border-slate-300">Supplier</TableHead>
              <TableHead className="border border-slate-300">Commodity</TableHead>
              <TableHead className="border border-slate-300 text-center">Invoice Total Including Vat</TableHead>
              <TableHead className="border border-slate-300 text-center">VAT</TableHead>
              <TableHead className="border border-slate-300 text-center">Total Excluding Vat</TableHead>
              <TableHead className="border border-slate-300 text-center print:hidden">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-4">
                  <div className="flex flex-col items-center gap-2 py-4">
                    <span className="text-3xl">📋</span>
                    <p className="font-medium">No invoice data found</p>
                    <p className="text-sm text-muted-foreground">
                      Add inventory items with invoice details or use the form above to create manual entries.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
            {invoices.map((invoice, index) => (
              <TableRow key={invoice.id}>
                <TableCell className="border border-slate-300 text-center">{index + 1}</TableCell>
                <TableCell className="border border-slate-300 text-center">{safeFormat(invoice.date, "dd-MMM-yy")}</TableCell>
                <TableCell className="border border-slate-300">{invoice.program}</TableCell>
                <TableCell className="border border-slate-300">{invoice.invoiceNumber}</TableCell>
                <TableCell className="border border-slate-300">{invoice.supplier}</TableCell>
                <TableCell className="border border-slate-300">{invoice.commodity || 'N/A'}</TableCell>
                <TableCell className="border border-slate-300 text-right">R {formatCurrency(invoice.totalIncVat)}</TableCell>
                <TableCell className="border border-slate-300 text-right">R {formatCurrency(invoice.vat)}</TableCell>
                <TableCell className="border border-slate-300 text-right">R {formatCurrency(invoice.totalExcVat)}</TableCell>
                <TableCell className="border border-slate-300 text-center print:hidden">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenDeleteDialog(invoice)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {/* Empty rows to match the template */}
            {Array.from({ length: Math.max(0, 16 - invoices.length) }).map((_, index) => (
              <TableRow key={`empty-${index}`}>
                <TableCell className="border border-slate-300 text-center">{invoices.length + index + 1}</TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300"></TableCell>
                <TableCell className="border border-slate-300 print:hidden"></TableCell>
              </TableRow>
            ))}
            <TableRow className="bg-slate-100 font-bold">
              <TableCell className="border border-slate-300" colSpan={6}>TOTAL</TableCell>
              <TableCell className="border border-slate-300 text-right">R {formatCurrency(totalIncVat)}</TableCell>
              <TableCell className="border border-slate-300 text-right">R {formatCurrency(totalVat)}</TableCell>
              <TableCell className="border border-slate-300 text-right">R {formatCurrency(totalExcVat)}</TableCell>
              <TableCell className="border border-slate-300 print:hidden"></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={(open) => {
        if (!open) handleCloseDeleteDialog();
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {invoiceToDelete && (
              <div className="text-center pb-2">
                <p>Are you sure you want to delete invoice <strong>{invoiceToDelete.invoiceNumber}</strong>?</p>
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
                Please enter the administrator password to delete this invoice.
                (Use "delete123" for this demo)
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
