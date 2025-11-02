"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Badge } from "@/components/ui/badge";

interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  kraPin?: string | null;
  email?: string | null;
  contactPerson?: string | null;
}

interface CustomerLookupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (customer: Customer) => void;
}

export function CustomerLookupDialog({
  open,
  onOpenChange,
  onSelect,
}: CustomerLookupDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Auto-focus search input when dialog opens
  useEffect(() => {
    if (open) {
      setSearchTerm("");
      setSelectedIndex(0);
      loadRecentCustomers();
    }
  }, [open]);

  // Search customers when search term changes
  useEffect(() => {
    if (open) {
      const delayDebounce = setTimeout(() => {
        if (searchTerm.trim()) {
          searchCustomers();
        } else {
          loadRecentCustomers();
        }
      }, 300);

      return () => clearTimeout(delayDebounce);
    }
  }, [searchTerm, open]);

  // Handle keyboard navigation
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          prev < customers.length - 1 ? prev + 1 : prev
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (customers[selectedIndex]) {
          handleSelect(customers[selectedIndex]);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, customers, selectedIndex]);

  const loadRecentCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/customers");
      if (!response.ok) throw new Error("Failed to fetch customers");
      const data = await response.json();
      setCustomers(data.slice(0, 10)); // Show only recent 10
    } catch (error) {
      console.error("Error loading customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchCustomers = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/customers/search?q=${encodeURIComponent(searchTerm)}`
      );
      if (!response.ok) throw new Error("Failed to search customers");
      const data = await response.json();
      setCustomers(data);
      setSelectedIndex(0);
    } catch (error) {
      console.error("Error searching customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (customer: Customer) => {
    onSelect(customer);
    onOpenChange(false);
    setSearchTerm("");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Icons.search className="h-5 w-5" />
            Customer Lookup
          </DialogTitle>
          <DialogDescription>
            Search by name, phone, or KRA PIN. Press ↑↓ to navigate, Enter to
            select
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Icons.search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              autoFocus
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Results */}
          <div className="border rounded-lg max-h-[400px] overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Icons.spinner className="h-6 w-6 animate-spin" />
              </div>
            ) : customers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <Icons.user className="h-12 w-12 mb-2 opacity-50" />
                <p className="text-sm">No customers found</p>
                {searchTerm && (
                  <p className="text-xs mt-1">
                    Try a different search term
                  </p>
                )}
              </div>
            ) : (
              <div className="divide-y">
                {customers.map((customer, index) => (
                  <button
                    key={customer.id}
                    onClick={() => handleSelect(customer)}
                    className={`w-full text-left p-4 transition-colors hover:bg-muted/50 ${
                      index === selectedIndex
                        ? "bg-blue-50 dark:bg-blue-950 border-l-4 border-blue-500"
                        : ""
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold text-base truncate">
                            {customer.name}
                          </h4>
                          {customer.kraPin && (
                            <Badge variant="outline" className="text-xs">
                              {customer.kraPin}
                            </Badge>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Icons.phone className="h-3 w-3" />
                            <span>{customer.phone}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Icons.building className="h-3 w-3" />
                            <span className="truncate">{customer.address}</span>
                          </div>
                          {customer.contactPerson && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Icons.user className="h-3 w-3" />
                              <span>{customer.contactPerson}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {index === selectedIndex && (
                        <Badge className="ml-2">Selected</Badge>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Keyboard Hints */}
          <div className="flex items-center justify-between text-xs text-muted-foreground border-t pt-3">
            <div className="flex gap-4">
              <kbd className="px-2 py-1 bg-muted rounded border">↑↓</kbd>
              <span>Navigate</span>
            </div>
            <div className="flex gap-4">
              <kbd className="px-2 py-1 bg-muted rounded border">Enter</kbd>
              <span>Select</span>
            </div>
            <div className="flex gap-4">
              <kbd className="px-2 py-1 bg-muted rounded border">Esc</kbd>
              <span>Close</span>
            </div>
          </div>

          {/* Quick Add Customer Button */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => {
              // This will be handled by the parent component
              onOpenChange(false);
              // Trigger add customer form
            }}
          >
            <Icons.add className="mr-2 h-4 w-4" />
            Add New Customer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
