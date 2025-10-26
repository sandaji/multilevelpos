"use client";

import { useState, useEffect } from "react";
import { Item } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { useSales } from "@/contexts/sales-context";
import { formatCurrency } from "@/lib/utils";

interface ItemSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (item: Item) => void;
  currentBranchId: string;
}

export function ItemSearchDialog({
  open,
  onOpenChange,
}: ItemSearchDialogProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Item[]>([]); // Initialize with empty array
  const context = useSales();
  if (!context) {
    throw new Error("ItemSearchDialog must be used within a SalesProvider");
  }
  const { dispatch } = context;

  useEffect(() => {
    if (open && searchTerm) {
      searchItems(searchTerm);
    }
  }, [open]);

  const searchItems = async (query: string) => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/items/search?q=${encodeURIComponent(query)}`
      );
      if (!response.ok) {
        throw new Error("Failed to fetch items");
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        console.error("Expected array of items but got:", data);
        setItems([]);
        return;
      }
      setItems(data);
    } catch (error) {
      console.error("Failed to search items:", error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchItems(searchTerm);
  };

  const handleItemClick = (item: Item) => {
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
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Search Items (F3)</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              placeholder="Search by code or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={loading}>
              {loading ? (
                <Icons.spinner className="h-4 w-4 animate-spin" />
              ) : (
                "Search"
              )}
            </Button>
          </form>

          <div className="relative max-h-[300px] overflow-auto rounded-md border">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-background">
                <tr className="border-b">
                  <th className="px-4 py-2 text-left">Code</th>
                  <th className="px-4 py-2 text-left">Description</th>
                  <th className="px-4 py-2 text-right">Price</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <td className="px-4 py-2">{item.itemCode}</td>
                    <td className="px-4 py-2">{item.description}</td>
                    <td className="px-4 py-2 text-right">
                      {formatCurrency(item.sellingPrice)}
                    </td>
                    <td className="px-4 py-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleItemClick(item)}
                      >
                        Select
                      </Button>
                    </td>
                  </tr>
                ))}
                {items.length === 0 && !loading && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-2 text-center text-muted-foreground"
                    >
                      No items found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
