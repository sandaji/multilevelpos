"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ItemSearchDialog } from "@/components/sales/item-search-dialog";
import { Branch, Item } from "@/types";
import { formatCurrency } from "@/lib/utils";
import { toast } from "react-hot-toast";

const transferFormSchema = z.object({
  senderBranchId: z.string().min(1, "Sender branch is required"),
  receiverBranchId: z.string().min(1, "Receiver branch is required"),
  driverName: z.string().min(1, "Driver name is required"),
  vehicleRef: z.string().min(1, "Vehicle reference is required"),
});

type TransferFormData = z.infer<typeof transferFormSchema>;

interface TransferLine {
  itemId: string;
  item: Item;
  quantity: number;
}

export default function NewTransferPage() {
  const router = useRouter();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [items, setItems] = useState<TransferLine[]>([]);
  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<TransferFormData>({
    resolver: zodResolver(transferFormSchema),
  });

  const senderBranchId = watch("senderBranchId");

  // Fetch branches on mount
  useState(() => {
    fetchBranches();
  });

  const fetchBranches = async () => {
    try {
      const response = await fetch("/api/branches");
      const data = await response.json();
      setBranches(data);
    } catch (error) {
      console.error("Failed to fetch branches:", error);
    }
  };

  const handleAddItem = (item: Item) => {
    setItems((prev) => [...prev, { itemId: item.id, item, quantity: 1 }]);
    setIsItemDialogOpen(false);
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    setItems((prev) => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], quantity };
      return newItems;
    });
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: TransferFormData) => {
    if (items.length === 0) {
      toast.error("Please add at least one item to transfer");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/transfers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          items: items.map(({ itemId, quantity }) => ({
            itemId,
            quantity,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create transfer");
      }

      toast.success("Transfer created successfully");
      router.push("/transfers");
    } catch (error) {
      console.error("Failed to create transfer:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to create transfer"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">New Transfer</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
          {/* Branch Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Branch Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label>From Branch</label>
                <Select
                  {...register("senderBranchId")}
                  onValueChange={(value) =>
                    register("senderBranchId").onChange({
                      target: { value, name: "senderBranchId" },
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select sender branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id}>
                        {branch.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.senderBranchId && (
                  <p className="text-sm text-red-500">
                    {errors.senderBranchId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label>To Branch</label>
                <Select
                  {...register("receiverBranchId")}
                  onValueChange={(value) =>
                    register("receiverBranchId").onChange({
                      target: { value, name: "receiverBranchId" },
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select receiver branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches
                      .filter((b) => b.id !== senderBranchId)
                      .map((branch) => (
                        <SelectItem key={branch.id} value={branch.id}>
                          {branch.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {errors.receiverBranchId && (
                  <p className="text-sm text-red-500">
                    {errors.receiverBranchId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label>Driver Name</label>
                <Input {...register("driverName")} />
                {errors.driverName && (
                  <p className="text-sm text-red-500">
                    {errors.driverName.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label>Vehicle Reference</label>
                <Input {...register("vehicleRef")} />
                {errors.vehicleRef && (
                  <p className="text-sm text-red-500">
                    {errors.vehicleRef.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Items */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Items</CardTitle>
              <Button
                type="button"
                onClick={() => setIsItemDialogOpen(true)}
                disabled={!senderBranchId}
              >
                Add Item
              </Button>
            </CardHeader>
            <CardContent>
              <div className="relative w-full overflow-auto">
                <table className="w-full text-sm">
                  <thead className="[&_tr]:border-b">
                    <tr className="border-b transition-colors hover:bg-muted/50">
                      <th className="h-12 px-4 text-left align-middle font-medium">
                        Code
                      </th>
                      <th className="h-12 px-4 text-left align-middle font-medium">
                        Description
                      </th>
                      <th className="h-12 px-4 text-right align-middle font-medium">
                        Quantity
                      </th>
                      <th className="h-12 px-4 text-right align-middle font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-0">
                    {items.map((item, index) => (
                      <tr
                        key={item.itemId}
                        className="border-b transition-colors hover:bg-muted/50"
                      >
                        <td className="p-4 align-middle">
                          {item.item.itemCode}
                        </td>
                        <td className="p-4 align-middle">
                          {item.item.description}
                        </td>
                        <td className="p-4 align-middle text-right">
                          <Input
                            type="number"
                            value={item.quantity}
                            onChange={(e) =>
                              handleQuantityChange(
                                index,
                                parseInt(e.target.value) || 0
                              )
                            }
                            min={1}
                            className="w-20 text-right"
                          />
                        </td>
                        <td className="p-4 align-middle text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveItem(index)}
                          >
                            Remove
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-4 flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/transfers")}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            Create Transfer
          </Button>
        </div>
      </form>

      {isItemDialogOpen && senderBranchId && (
        <ItemSearchDialog
          open={isItemDialogOpen}
          onOpenChange={setIsItemDialogOpen}
          onSelect={handleAddItem}
          currentBranchId={senderBranchId}
        />
      )}
    </div>
  );
}
