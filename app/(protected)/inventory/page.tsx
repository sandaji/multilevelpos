"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Icons } from "@/components/icons";
import { formatCurrency } from "@/lib/utils";
import type { Item } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface InventoryItem extends Item {
  stockQuantity: number;
}

interface ItemFormData {
  itemCode: string;
  description: string;
  unit: string;
  costPrice: string;
  sellingPrice: string;
  initialStock: string;
}

export default function InventoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState<ItemFormData>({
    itemCode: "",
    description: "",
    unit: "PCS",
    costPrice: "",
    sellingPrice: "",
    initialStock: "0",
  });
  const [formErrors, setFormErrors] = useState<Partial<ItemFormData>>({});
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/items?query=");
      if (!response.ok) throw new Error("Failed to fetch items");
      const data = await response.json();
      setItems(data);
    } catch (error) {
      console.error("Error loading items:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchItems = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/items/search?q=${encodeURIComponent(searchTerm)}`
      );
      if (!response.ok) throw new Error("Failed to fetch items");
      const data = await response.json();
      setItems(data);
    } catch (error) {
      console.error("Error searching items:", error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<ItemFormData> = {};

    if (!formData.itemCode.trim()) {
      errors.itemCode = "Item code is required";
    }
    if (!formData.description.trim()) {
      errors.description = "Description is required";
    }
    if (!formData.unit.trim()) {
      errors.unit = "Unit is required";
    }
    if (!formData.costPrice || parseFloat(formData.costPrice) < 0) {
      errors.costPrice = "Valid cost price is required";
    }
    if (!formData.sellingPrice || parseFloat(formData.sellingPrice) < 0) {
      errors.sellingPrice = "Valid selling price is required";
    }
    if (
      !isEditDialogOpen &&
      (!formData.initialStock || parseFloat(formData.initialStock) < 0)
    ) {
      errors.initialStock = "Valid initial stock is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      itemCode: "",
      description: "",
      unit: "PCS",
      costPrice: "",
      sellingPrice: "",
      initialStock: "0",
    });
    setFormErrors({});
  };

  const handleAddItem = async () => {
    if (!validateForm()) return;

    try {
      setSubmitLoading(true);
      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemCode: formData.itemCode,
          description: formData.description,
          unit: formData.unit,
          costPrice: parseFloat(formData.costPrice),
          sellingPrice: parseFloat(formData.sellingPrice),
          initialStock: parseFloat(formData.initialStock),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create item");
      }

      setIsAddDialogOpen(false);
      resetForm();
      loadItems();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleEditItem = async () => {
    if (!selectedItem || !validateForm()) return;

    try {
      setSubmitLoading(true);
      const response = await fetch(`/api/items/${selectedItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemCode: formData.itemCode,
          description: formData.description,
          unit: formData.unit,
          costPrice: parseFloat(formData.costPrice),
          sellingPrice: parseFloat(formData.sellingPrice),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update item");
      }

      setIsEditDialogOpen(false);
      setSelectedItem(null);
      resetForm();
      loadItems();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!selectedItem) return;

    try {
      setSubmitLoading(true);
      const response = await fetch(`/api/items/${selectedItem.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete item");
      }

      setIsDeleteDialogOpen(false);
      setSelectedItem(null);
      loadItems();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setSubmitLoading(false);
    }
  };

  const openEditDialog = (item: InventoryItem) => {
    setSelectedItem(item);
    setFormData({
      itemCode: item.itemCode,
      description: item.description,
      unit: item.unit,
      costPrice: item.costPrice.toString(),
      sellingPrice: item.sellingPrice.toString(),
      initialStock: "0",
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="flex flex-col space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">
            Manage your items, stock levels, and pricing
          </p>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)} size="lg">
          <Icons.add className="mr-2 h-4 w-4" />
          New Item
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <div className="flex-1">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  searchItems();
                }}
              >
                <div className="flex gap-2">
                  <Input
                    placeholder="Search by item code or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Icons.search className="mr-2 h-4 w-4" />
                    )}
                    Search
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setSearchTerm("");
                      loadItems();
                    }}
                  >
                    Clear
                  </Button>
                </div>
              </form>
            </div>
          </div>

          <div className="relative w-full overflow-auto">
            <table className="w-full caption-bottom text-sm">
              <thead className="[&_tr]:border-b">
                <tr className="border-b transition-colors hover:bg-muted/50">
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    Code
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    Description
                  </th>
                  <th className="h-12 px-4 text-center align-middle font-medium">
                    Unit
                  </th>
                  <th className="h-12 px-4 text-right align-middle font-medium">
                    Cost Price
                  </th>
                  <th className="h-12 px-4 text-right align-middle font-medium">
                    Selling Price
                  </th>
                  <th className="h-12 px-4 text-center align-middle font-medium">
                    Stock
                  </th>
                  <th className="h-12 px-4 text-right align-middle font-medium">
                    Stock Value
                  </th>
                  <th className="h-12 px-4 text-center align-middle font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="h-24 text-center">
                      <Icons.spinner className="h-6 w-6 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No items found. Click "New Item" to add your first item.
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b transition-colors hover:bg-muted/50"
                    >
                      <td className="p-4 font-medium">{item.itemCode}</td>
                      <td className="p-4">{item.description}</td>
                      <td className="p-4 text-center">
                        <Badge variant="outline">{item.unit}</Badge>
                      </td>
                      <td className="p-4 text-right">
                        {formatCurrency(item.costPrice)}
                      </td>
                      <td className="p-4 text-right font-medium">
                        {formatCurrency(item.sellingPrice)}
                      </td>
                      <td className="p-4 text-center">
                        <Badge
                          variant={
                            item.stockQuantity > 10
                              ? "default"
                              : item.stockQuantity > 0
                              ? "secondary"
                              : "destructive"
                          }
                        >
                          {item.stockQuantity}
                        </Badge>
                      </td>
                      <td className="p-4 text-right text-muted-foreground">
                        {formatCurrency(item.costPrice * item.stockQuantity)}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(item)}
                          >
                            <Icons.edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDeleteDialog(item)}
                          >
                            <Icons.trash className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add Item Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Item</DialogTitle>
            <DialogDescription>
              Create a new item in your inventory. Fill in all the required
              information.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="itemCode">
                Item Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="itemCode"
                value={formData.itemCode}
                onChange={(e) =>
                  setFormData({ ...formData, itemCode: e.target.value })
                }
                placeholder="e.g., ITM001"
              />
              {formErrors.itemCode && (
                <p className="text-sm text-red-500">{formErrors.itemCode}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">
                Description <span className="text-red-500">*</span>
              </Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="e.g., Premium Widget"
              />
              {formErrors.description && (
                <p className="text-sm text-red-500">{formErrors.description}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="unit">
                Unit <span className="text-red-500">*</span>
              </Label>
              <Input
                id="unit"
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                placeholder="e.g., PCS, KG, BOX"
              />
              {formErrors.unit && (
                <p className="text-sm text-red-500">{formErrors.unit}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="costPrice">
                  Cost Price <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="costPrice"
                  type="number"
                  step="0.01"
                  value={formData.costPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, costPrice: e.target.value })
                  }
                  placeholder="0.00"
                />
                {formErrors.costPrice && (
                  <p className="text-sm text-red-500">{formErrors.costPrice}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sellingPrice">
                  Selling Price <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="sellingPrice"
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, sellingPrice: e.target.value })
                  }
                  placeholder="0.00"
                />
                {formErrors.sellingPrice && (
                  <p className="text-sm text-red-500">
                    {formErrors.sellingPrice}
                  </p>
                )}
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="initialStock">
                Initial Stock <span className="text-red-500">*</span>
              </Label>
              <Input
                id="initialStock"
                type="number"
                step="1"
                value={formData.initialStock}
                onChange={(e) =>
                  setFormData({ ...formData, initialStock: e.target.value })
                }
                placeholder="0"
              />
              {formErrors.initialStock && (
                <p className="text-sm text-red-500">
                  {formErrors.initialStock}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAddDialogOpen(false);
                resetForm();
              }}
              disabled={submitLoading}
            >
              Cancel
            </Button>
            <Button onClick={handleAddItem} disabled={submitLoading}>
              {submitLoading && (
                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
              )}
              Add Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Item Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription>
              Update item information. Note: Stock quantity is managed separately.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-itemCode">
                Item Code <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-itemCode"
                value={formData.itemCode}
                onChange={(e) =>
                  setFormData({ ...formData, itemCode: e.target.value })
                }
                placeholder="e.g., ITM001"
              />
              {formErrors.itemCode && (
                <p className="text-sm text-red-500">{formErrors.itemCode}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-description">
                Description <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="e.g., Premium Widget"
              />
              {formErrors.description && (
                <p className="text-sm text-red-500">{formErrors.description}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-unit">
                Unit <span className="text-red-500">*</span>
              </Label>
              <Input
                id="edit-unit"
                value={formData.unit}
                onChange={(e) =>
                  setFormData({ ...formData, unit: e.target.value })
                }
                placeholder="e.g., PCS, KG, BOX"
              />
              {formErrors.unit && (
                <p className="text-sm text-red-500">{formErrors.unit}</p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-costPrice">
                  Cost Price <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="edit-costPrice"
                  type="number"
                  step="0.01"
                  value={formData.costPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, costPrice: e.target.value })
                  }
                  placeholder="0.00"
                />
                {formErrors.costPrice && (
                  <p className="text-sm text-red-500">{formErrors.costPrice}</p>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-sellingPrice">
                  Selling Price <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="edit-sellingPrice"
                  type="number"
                  step="0.01"
                  value={formData.sellingPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, sellingPrice: e.target.value })
                  }
                  placeholder="0.00"
                />
                {formErrors.sellingPrice && (
                  <p className="text-sm text-red-500">
                    {formErrors.sellingPrice}
                  </p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setSelectedItem(null);
                resetForm();
              }}
              disabled={submitLoading}
            >
              Cancel
            </Button>
            <Button onClick={handleEditItem} disabled={submitLoading}>
              {submitLoading && (
                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the item "
              <strong>{selectedItem?.description}</strong>" (Code:{" "}
              {selectedItem?.itemCode}). This action cannot be undone.
              {selectedItem && selectedItem.stockQuantity > 0 && (
                <span className="block mt-2 text-amber-600 font-medium">
                  ⚠️ Warning: This item has {selectedItem.stockQuantity} units in
                  stock.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={submitLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteItem}
              disabled={submitLoading}
              className="bg-red-600 hover:bg-red-700"
            >
              {submitLoading && (
                <Icons.spinner className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete Item
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
