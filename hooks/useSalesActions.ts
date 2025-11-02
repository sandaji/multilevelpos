// hooks/useSalesActions.ts

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSales } from "@/contexts/sales-context";
import { toast } from "react-hot-toast";

type DocumentType = "DRAFT" | "QUOTATION" | "INVOICE" | "CREDIT_NOTE";

export function useSalesActions() {
  const [loading, setLoading] = useState(false);
  const context = useSales();
  const router = useRouter();
  
  if (!context) {
    throw new Error('useSalesActions must be used within a SalesProvider');
  }
  
  const { state, dispatch } = context;

  const validateSale = () => {
    if (!state.customer) {
      throw new Error("Please select a customer");
    }

    if (state.items.length === 0) {
      throw new Error("Please add at least one item");
    }

    for (const item of state.items) {
      if (item.quantity <= 0) {
        throw new Error("Item quantities must be greater than zero");
      }
    }
  };

  const saveSale = async (documentType: DocumentType) => {
    try {
      setLoading(true);
      validateSale();

      console.log("Current sale state:", state);

      const requestBody = {
        documentType,
        customerId: state.customer!.id,
        items: state.items.map((line) => ({
          itemId: line.id,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          amount: line.quantity * line.unitPrice,
        })),
        subtotal: state.subtotal || 0,
        vatAmount: state.vatAmount || 0,
        total: state.total || 0,
        remarks: state.remarks || "",
      };

      console.log("Request body:", requestBody);

      const response = await fetch("/api/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const error = await response.json();
        console.error("API Error:", error);
        throw new Error(error.message || "Failed to save sale");
      }

      const result = await response.json();

      toast.success(`${documentType} saved successfully!`);

      // Clear the sale
      dispatch({ type: "CLEAR_SALE" });

      // Navigate to the document view
      router.push(`/sales/${result.id}`);
    } catch (error) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("An unexpected error occurred");
      }
    } finally {
      setLoading(false);
    }
  };

  const saveAsDraft = () => saveSale("DRAFT");
  const createQuotation = () => saveSale("QUOTATION");
  const createInvoice = () => saveSale("INVOICE");
  const createCreditNote = () => saveSale("CREDIT_NOTE");

  return {
    loading,
    saveAsDraft,
    createQuotation,
    createInvoice,
    createCreditNote,
  };
}
