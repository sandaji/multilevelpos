"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";

interface SalesDocument {
  id: string;
  documentNo: string;
  documentType: string;
  customer: {
    name: string;
    phone: string;
    address: string;
    kraPin?: string;
  };
  salesLines: Array<{
    item: {
      itemCode: string;
      description: string;
    };
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
  subtotal: number;
  vatAmount: number;
  total: number;
  remarks?: string;
  createdAt: string;
}

export default function SalesDocumentPage() {
  const params = useParams();
  const [document, setDocument] = useState<SalesDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/sales/${params.id}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch document");
        }
        return res.json();
      })
      .then((data) => setDocument(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error || !document) {
    return <div>Error: {error || "Document not found"}</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>
            {document.documentType} - {document.documentNo}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-2">
            <div>
              <h3 className="font-medium mb-2">Customer Details</h3>
              <div className="space-y-1 text-sm">
                <p>
                  <span className="font-medium">Name:</span>{" "}
                  {document.customer.name}
                </p>
                <p>
                  <span className="font-medium">Phone:</span>{" "}
                  {document.customer.phone}
                </p>
                <p>
                  <span className="font-medium">Address:</span>{" "}
                  {document.customer.address}
                </p>
                {document.customer.kraPin && (
                  <p>
                    <span className="font-medium">KRA PIN:</span>{" "}
                    {document.customer.kraPin}
                  </p>
                )}
              </div>
            </div>
            <div className="text-sm text-right">
              <p>
                <span className="font-medium">Date:</span>{" "}
                {new Date(document.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b">
                  <th className="px-4 py-2">Code</th>
                  <th className="px-4 py-2">Description</th>
                  <th className="px-4 py-2 text-right">Qty</th>
                  <th className="px-4 py-2 text-right">Unit Price</th>
                  <th className="px-4 py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {document.salesLines.map((line, index) => (
                  <tr key={index} className="border-b">
                    <td className="px-4 py-2">{line.item.itemCode}</td>
                    <td className="px-4 py-2">{line.item.description}</td>
                    <td className="px-4 py-2 text-right">{line.quantity}</td>
                    <td className="px-4 py-2 text-right">
                      {formatCurrency(line.unitPrice)}
                    </td>
                    <td className="px-4 py-2 text-right">
                      {formatCurrency(line.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4} className="px-4 py-2 text-right font-medium">
                    Subtotal:
                  </td>
                  <td className="px-4 py-2 text-right">
                    {formatCurrency(document.subtotal)}
                  </td>
                </tr>
                <tr>
                  <td colSpan={4} className="px-4 py-2 text-right font-medium">
                    VAT (16%):
                  </td>
                  <td className="px-4 py-2 text-right">
                    {formatCurrency(document.vatAmount)}
                  </td>
                </tr>
                <tr className="font-bold">
                  <td colSpan={4} className="px-4 py-2 text-right">
                    Total:
                  </td>
                  <td className="px-4 py-2 text-right">
                    {formatCurrency(document.total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

      {document.remarks && (
        <Card>
          <CardHeader>
            <CardTitle>Remarks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{document.remarks}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
