"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { SalesProvider, useSales } from "@/contexts/sales-context";
import { SalesLineGrid } from "@/components/sales/sales-line-grid";
import { CustomerSearchDialog } from "@/components/sales/customer-search-dialog";
import { ItemSearchDialog } from "@/components/sales/item-search-dialog";
import { useSalesActions } from "@/hooks/useSalesActions";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function SalesContent() {
  const [customerDialogOpen, setCustomerDialogOpen] = useState(false);
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const { state, dispatch } = useSales();
  const { session } = useSession();
  const { loading, saveAsDraft, createQuotation, createInvoice } =
    useSalesActions();

  // Fix hydration error by updating time on client only
  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('en-KE', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit',
        hour12: false 
      }));
    };
    
    updateTime(); // Set initial time
    const interval = setInterval(updateTime, 1000);
    
    return () => clearInterval(interval);
  }, []);

  useKeyboardShortcuts({
    F1: {
      handler: () => setCustomerDialogOpen(true),
      description: "Customer Search",
    },
    F3: {
      handler: () => setItemDialogOpen(true),
      description: "Item Search",
    },
    F4: {
      handler: () => dispatch({ type: "REMOVE_SELECTED_ITEM" }),
      description: "Delete Item",
    },
    F9: {
      handler: saveAsDraft,
      description: "Save Draft",
    },
  });

  const handlePaymentModeChange = (value: string) => {
    dispatch({ type: "SET_PAYMENT_MODE", payload: value });
  };

  const handleRemarksChange = (remarks: string) => {
    dispatch({ type: "SET_REMARKS", payload: remarks });
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50/50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header Bar */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-700/80 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-sm">
                <Icons.receipt className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                  Point of Sale
                </h1>
                <p className="text-xs text-slate-600 dark:text-slate-400 -mt-1">
                  LUNATECH POS System
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Badge
                variant={
                  state.documentType === "DRAFT" 
                    ? "secondary" 
                    : state.documentType === "INVOICE"
                    ? "default"
                    : "outline"
                }
                className="capitalize px-3 py-1"
              >
                {state.documentType.toLowerCase()}
              </Badge>
              <Badge variant="outline" className="font-mono px-3 py-1 bg-slate-50 dark:bg-slate-800">
                {state.documentNumber || "NEW-DOC"}
              </Badge>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-3 bg-slate-100 dark:bg-slate-800 rounded-lg px-4 py-2">
              <div className="flex items-center space-x-2">
                <Icons.user className="h-4 w-4 text-blue-600" />
                <span className="font-medium text-slate-900 dark:text-white">
                  {session?.user?.name || "Cashier"}
                </span>
              </div>
              <div className="h-4 w-px bg-slate-300 dark:bg-slate-600" />
              <div className="flex items-center space-x-2">
                <Icons.building className="h-4 w-4 text-green-600" />
                <span className="text-slate-700 dark:text-slate-300">
                  {session?.branch?.name || "Main Branch"}
                </span>
              </div>
              <div className="h-4 w-px bg-slate-300 dark:bg-slate-600" />
              <div className="flex items-center space-x-2">
                <Icons.clock className="h-4 w-4 text-orange-600" />
                <span suppressHydrationWarning className="font-mono text-slate-900 dark:text-white">
                  {currentTime || "--:--:--"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions Bar */}
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white px-6 py-3 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <div className="flex items-center space-x-3">
              <Icons.zap className="h-4 w-4 text-yellow-400" />
              <span className="text-slate-300 font-medium">Quick Actions:</span>
            </div>
            <div className="flex items-center space-x-6">
              {[
                { key: "F1", label: "Customer", icon: Icons.user },
                { key: "F3", label: "Add", icon: Icons.plus },
                { key: "F4", label: "Delete", icon: Icons.trash },
                { key: "F9", label: "Save", icon: Icons.save },
              ].map((action) => (
                <div key={action.key} className="flex items-center space-x-3 group cursor-pointer">
                  <kbd className="px-3 py-1.5 bg-slate-700 rounded-lg text-sm font-semibold border border-slate-600 group-hover:bg-slate-600 transition-colors shadow-inner">
                    {action.key}
                  </kbd>
                  <div className="flex items-center space-x-2 ">
                    <action.icon className="h-3.5 w-3.5 text-slate-400" />
                    <span className="text-slate-200 group-hover:text-white transition-colors">
                      {action.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-3 bg-green-600/20 rounded-full px-4 py-2 border border-green-500/30">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-green-300 font-medium text-sm">SYSTEM READY</span>
            <Icons.bell className="h-4 w-4 text-green-400" />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-hidden bg-slate-50/50 dark:bg-slate-900/50">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full max-w-7xl mx-auto">
          {/* Left Panel - Items Grid (3 columns) */}
          <div className="lg:col-span-3 flex flex-col">
            <Card className="flex-1 flex flex-col shadow-lg border-slate-200 dark:border-slate-700">
              <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-lg">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-3 text-lg">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg">
                      <Icons.shoppingCart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">Sales Items</span>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        Add, edit, or remove items from the sale
                      </p>
                    </div>
                  </CardTitle>
                  <Button
                    variant="default"
                    size="lg"
                    onClick={() => setItemDialogOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all"
                  >
                    <Icons.plus className="h-4 w-4 mr-2" />
                    Add Item
                    <kbd className="ml-2 px-1.5 py-0.5 text-xs bg-blue-700 rounded border border-blue-800">
                      F3
                    </kbd>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 p-0 overflow-hidden bg-white dark:bg-slate-900 rounded-b-lg">
                <SalesLineGrid />
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Sidebar (1 column) */}
          <div className="space-y-6">
            {/* Customer Card */}
            <Card className="shadow-lg border-l-4 border-l-blue-500 bg-gradient-to-br from-blue-50 to-white dark:from-blue-950/30 dark:to-slate-900">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-lg">
                    <Icons.user className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">Customer Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {state.customer ? (
                  <>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                        Customer Name
                      </Label>
                      <p className="font-semibold text-slate-900 dark:text-white text-lg">
                        {state.customer.name}
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                        Phone Number
                      </Label>
                      <p className="font-medium text-slate-800 dark:text-slate-200 text-base">
                        {state.customer.phone}
                      </p>
                    </div>
                    {state.customer.kraPin && (
                      <div className="space-y-2">
                        <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                          KRA PIN
                        </Label>
                        <p className="font-mono text-sm bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded border">
                          {state.customer.kraPin}
                        </p>
                      </div>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/50"
                      onClick={() => setCustomerDialogOpen(true)}
                    >
                      <Icons.search className="h-3 w-3 mr-2" />
                      Change Customer
                      <kbd className="ml-2 px-1.5 py-0.5 text-xs bg-blue-100 dark:bg-blue-800 rounded border border-blue-200 dark:border-blue-700">
                        F1
                      </kbd>
                    </Button>
                  </>
                ) : (
                  <div className="text-center py-6 space-y-4">
                    <div className="flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mx-auto">
                      <Icons.user className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">
                        No Customer Selected
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Select a customer to continue
                      </p>
                    </div>
                    <Button
                      variant="default"
                      size="lg"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-md"
                      onClick={() => setCustomerDialogOpen(true)}
                    >
                      <Icons.search className="h-4 w-4 mr-2" />
                      Select Customer
                      <kbd className="ml-2 px-1.5 py-0.5 text-xs bg-blue-700 rounded border border-blue-800">
                        F1
                      </kbd>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment & Totals Card */}
            <Card className="shadow-lg border-slate-200 dark:border-slate-700">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 dark:bg-green-900 rounded-lg">
                    <Icons.calculator className="h-4 w-4 text-green-600 dark:text-green-400" />
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">Payment & Totals</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                {/* Payment Mode */}
                <div className="space-y-3">
                  <Label htmlFor="payment-mode" className="text-sm font-medium text-slate-900 dark:text-white">
                    Payment Method
                  </Label>
                  <Select
                    value={state.paymentMode}
                    onValueChange={handlePaymentModeChange}
                  >
                    <SelectTrigger className="w-full h-11 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800">
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CASH" className="flex items-center space-x-2">
                        <Icons.wallet className="h-4 w-4 mr-2" />
                        <span>Cash</span>
                      </SelectItem>
                      <SelectItem value="MPESA">
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 bg-green-500 rounded"></div>
                          <span>M-Pesa</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="CARD">
                        <div className="flex items-center space-x-2">
                          <Icons.creditCard className="h-4 w-4 mr-2" />
                          <span>Card</span>
                        </div>
                      </SelectItem>
                      <SelectItem value="BANK_TRANSFER">
                        <div className="flex items-center space-x-2">
                          <Icons.building className="h-4 w-4 mr-2" />
                          <span>Bank Transfer</span>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Remarks */}
                <div className="space-y-3">
                  <Label htmlFor="remarks" className="text-sm font-medium text-slate-900 dark:text-white">
                    Remarks / Notes
                  </Label>
                  <Input
                    id="remarks"
                    placeholder="Enter any special instructions or notes..."
                    value={state.remarks}
                    onChange={(e) => handleRemarksChange(e.target.value)}
                    className="border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800"
                  />
                </div>

                {/* Totals */}
                <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between items-center py-1">
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      Subtotal:
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(state.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-sm text-slate-700 dark:text-slate-300">
                      VAT (16%):
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatCurrency(state.vatAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-3 border-t border-slate-200 dark:border-slate-700 font-bold text-xl">
                    <span className="text-slate-900 dark:text-white">Total Amount:</span>
                    <span className="text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 px-3 py-1 rounded-lg">
                      {formatCurrency(state.total)}
                    </span>
                  </div>

                  {/* Amount in Words */}
                  {state.total > 0 && (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                      <p className="text-xs text-slate-600 dark:text-slate-400 break-words leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border">
                        <strong className="text-slate-700 dark:text-slate-300">Amount in words:</strong><br />
                        {state.amountInWords}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <Card className="shadow-lg border-slate-200 dark:border-slate-700">
              <CardContent className="p-5 space-y-4">
                <Button
                  className="w-full h-14 bg-slate-600 hover:bg-slate-700 text-white shadow-md hover:shadow-lg transition-all"
                  size="lg"
                  onClick={saveAsDraft}
                  disabled={loading || state.items.length === 0}
                  variant="outline"
                >
                  {loading ? (
                    <Icons.spinner className="mr-3 h-5 w-5 animate-spin" />
                  ) : (
                    <Icons.save className="mr-3 h-5 w-5" />
                  )}
                  Save Draft
                  <kbd className="ml-2 px-2 py-1 text-xs bg-slate-700 rounded border border-slate-600">
                    F9
                  </kbd>
                </Button>

                <Button
                  className="w-full h-14 bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all"
                  size="lg"
                  onClick={createQuotation}
                  disabled={
                    loading || state.items.length === 0 || !state.customer
                  }
                >
                  <Icons.fileText className="mr-3 h-5 w-5" />
                  Create Quotation
                </Button>

                <Button
                  className="w-full h-14 bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg transition-all hover:scale-[1.02]"
                  size="lg"
                  onClick={createInvoice}
                  disabled={
                    loading || state.items.length === 0 || !state.customer
                  }
                >
                  <Icons.receipt className="mr-3 h-5 w-5" />
                  Create Invoice
                </Button>

                {/* Quick Stats */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border">
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">
                      {state.items.length}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 uppercase font-medium tracking-wide">
                      Items
                    </div>
                  </div>
                  <div className="text-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border">
                    <div className="text-2xl font-bold text-slate-900 dark:text-white">
                      {state.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 uppercase font-medium tracking-wide">
                      Quantity
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <CustomerSearchDialog
        open={customerDialogOpen}
        onOpenChange={setCustomerDialogOpen}
      />
      <ItemSearchDialog
        open={itemDialogOpen}
        onOpenChange={setItemDialogOpen}
        onSelect={(item) =>
          dispatch({
            type: "ADD_ITEM",
            payload: {
              item: {
                itemCode: item.itemCode,
                description: item.description,
                unit: item.unit,
                unitPrice: item.sellingPrice,
                quantity: 1,
              },
              quantity: 1,
            },
          })
        }
        currentBranchId={session?.branchId ?? ""}
      />
    </div>
  );
}

export default function SalesPage() {
  return (
    <SalesProvider>
      <SalesContent />
    </SalesProvider>
  );
}