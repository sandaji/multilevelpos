// components/sales/sales-line-grid.tsx
"use client";

import { useSales } from "@/contexts/sales-context";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { formatCurrency } from "@/lib/utils";

export function SalesLineGrid() {
  const context = useSales();
  if (!context) {
    throw new Error("SalesLineGrid must be used within a SalesProvider");
  }
  const { state, dispatch } = context;

  const updateQuantity = (index: number, quantity: number) => {
    if (quantity < 1) return;
    dispatch({
      type: "UPDATE_ITEM",
      payload: {
        index,
        updates: { quantity },
      },
    });
  };

  const updatePrice = (index: number, price: number) => {
    if (price < 0) return;
    dispatch({
      type: "UPDATE_ITEM",
      payload: {
        index,
        updates: { unitPrice: price },
      },
    });
  };

  const removeItem = (index: number) => {
    dispatch({ type: "REMOVE_ITEM", payload: index });
  };

  if (state.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-500">
        <Icons.shoppingCart className="h-12 w-12 mb-4 text-slate-300" />
        <p className="text-lg font-medium mb-2">No items added</p>
        <p className="text-sm text-slate-400">
          Press F3 to add items to the sale
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-auto">
      <Table>
        <TableHeader className="bg-slate-50 dark:bg-slate-800">
          <TableRow>
            <TableHead className="w-12">#</TableHead>
            <TableHead className="w-32">Code</TableHead>
            <TableHead>Description</TableHead>
            <TableHead className="w-24">Qty</TableHead>
            <TableHead className="w-20">Unit</TableHead>
            <TableHead className="w-32">Price</TableHead>
            <TableHead className="w-32">Amount</TableHead>
            <TableHead className="w-20">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {state.items.map((item, index) => (
            <TableRow key={item.id} className="group">
              <TableCell className="font-medium">{index + 1}</TableCell>
              <TableCell className="font-mono text-sm">
                {item.itemCode}
              </TableCell>
              <TableCell className="max-w-xs truncate">
                {item.description}
              </TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) =>
                    updateQuantity(index, parseInt(e.target.value) || 1)
                  }
                  className="w-20"
                />
              </TableCell>
              <TableCell className="text-sm text-slate-600">
                {item.unit}
              </TableCell>
              <TableCell>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unitPrice}
                  onChange={(e) =>
                    updatePrice(index, parseFloat(e.target.value) || 0)
                  }
                  className="w-32"
                />
              </TableCell>
              <TableCell className="font-medium">
                {formatCurrency(item.quantity * item.unitPrice)}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(index)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Icons.trash className="h-4 w-4 text-red-500" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
