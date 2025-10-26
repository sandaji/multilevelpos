"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "react-hot-toast";

interface NewItemDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onItemCreated?: () => void;
}

const formSchema = z.object({
  itemCode: z.string().min(1, "Item code is required"),
  description: z.string().min(1, "Description is required"),
  unit: z.string().min(1, "Unit is required"),
  costPrice: z.number().positive("Cost price must be greater than 0"),
  sellingPrice: z.number().positive("Selling price must be greater than 0"),
  initialStock: z.number().nonnegative("Initial stock cannot be negative"),
});

type FormData = z.infer<typeof formSchema>;

export function NewItemDialog({
  open,
  onOpenChange,
  onItemCreated,
}: NewItemDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      itemCode: "",
      description: "",
      unit: "PCS",
      costPrice: 0,
      sellingPrice: 0,
      initialStock: 0,
    },
  });

  const onSubmit = async (data: FormData) => {
    try {
      const response = await fetch("/api/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create item");
      }

      toast.success("Item created successfully!");
      reset();
      onOpenChange(false);
      onItemCreated?.();
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to create item");
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create New Item</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="itemCode" className="text-sm font-medium">
              Item Code
            </label>
            <Input id="itemCode" {...register("itemCode")} />
            {errors.itemCode && (
              <p className="text-sm text-red-500">{errors.itemCode.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Input id="description" {...register("description")} />
            {errors.description && (
              <p className="text-sm text-red-500">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="unit" className="text-sm font-medium">
              Unit
            </label>
            <Input id="unit" {...register("unit")} />
            {errors.unit && (
              <p className="text-sm text-red-500">{errors.unit.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="costPrice" className="text-sm font-medium">
                Cost Price
              </label>
              <Input
                id="costPrice"
                type="number"
                step="0.01"
                {...register("costPrice", { valueAsNumber: true })}
              />
              {errors.costPrice && (
                <p className="text-sm text-red-500">
                  {errors.costPrice.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="sellingPrice" className="text-sm font-medium">
                Selling Price
              </label>
              <Input
                id="sellingPrice"
                type="number"
                step="0.01"
                {...register("sellingPrice", { valueAsNumber: true })}
              />
              {errors.sellingPrice && (
                <p className="text-sm text-red-500">
                  {errors.sellingPrice.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="initialStock" className="text-sm font-medium">
              Initial Stock
            </label>
            <Input
              id="initialStock"
              type="number"
              {...register("initialStock", { valueAsNumber: true })}
            />
            {errors.initialStock && (
              <p className="text-sm text-red-500">
                {errors.initialStock.message}
              </p>
            )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              Create Item
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
