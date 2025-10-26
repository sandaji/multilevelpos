"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Transfer, TransferLine } from "@/types";
import { toast } from "react-hot-toast";
import { RejectDialog } from "./reject-dialog";

export default function TransferViewPage({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const [transfer, setTransfer] = useState<
    Transfer & {
      transferLines: Array<
        TransferLine & {
          item: { description: string; unit: string; id: string };
        }
      >;
    }
  >();
  const [receivedQuantities, setReceivedQuantities] = useState<{
    [key: string]: number;
  }>({});
  const [variances, setVariances] = useState<{ [key: string]: string }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTransfer();
  }, [params.id]);

  const fetchTransfer = async () => {
    try {
      const response = await fetch(`/api/transfers/${params.id}`);
      if (!response.ok) {
        throw new Error("Failed to fetch transfer");
      }
      const data = await response.json();

      // Ensure data has the correct shape
      if (
        !data.transferLines ||
        !data.transferLines.every((line: any) => line.item)
      ) {
        throw new Error("Invalid transfer data received");
      }

      setTransfer(data);

      // Initialize received quantities with original quantities
      const quantities: { [key: string]: number } = {};
      data.transferLines.forEach((line: TransferLine) => {
        quantities[line.id!] = line.quantity;
      });
      setReceivedQuantities(quantities);
    } catch (error) {
      console.error("Failed to fetch transfer:", error);
      toast.error("Failed to load transfer details");
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuantityChange = (lineId: string, quantity: number) => {
    setReceivedQuantities((prev) => ({
      ...prev,
      [lineId]: quantity,
    }));
  };

  const handleVarianceChange = (lineId: string, reason: string) => {
    setVariances((prev) => ({
      ...prev,
      [lineId]: reason,
    }));
  };

  const handleAccept = async () => {
    if (!transfer) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/transfers/${params.id}/accept`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          lines: transfer.transferLines.map((line) => ({
            lineId: line.id,
            receivedQuantity: receivedQuantities[line.id!],
            variance: line.quantity - receivedQuantities[line.id!],
            reason: variances[line.id!],
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to accept transfer");
      }

      toast.success("Transfer accepted successfully");
      router.push("/transfers");
    } catch (error) {
      console.error("Failed to accept transfer:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to accept transfer"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!transfer) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/transfers/${params.id}/reject`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to reject transfer");
      }

      toast.success("Transfer rejected successfully");
      router.push("/transfers");
    } catch (error) {
      console.error("Failed to reject transfer:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to reject transfer"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!transfer) {
    return <div>Transfer not found</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">
          Transfer {transfer.transferNo}
        </h2>
        <div className="flex gap-2">
          {transfer.status === "PENDING" && (
            <>
              <Button
                onClick={handleAccept}
                disabled={isSubmitting}
                className="bg-green-600 hover:bg-green-700"
              >
                Accept Transfer
              </Button>
              <RejectDialog
                transferId={params.id}
                onReject={() => router.push("/transfers")}
              />
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Transfer Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <div>Status:</div>
              <div className="font-medium">{transfer.status}</div>
              <div>Driver:</div>
              <div className="font-medium">{transfer.driverName}</div>
              <div>Vehicle:</div>
              <div className="font-medium">{transfer.vehicleRef}</div>
              <div>Date:</div>
              <div className="font-medium">
                {new Date(transfer.createdAt!).toLocaleDateString()}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative w-full overflow-auto">
              <table className="w-full text-sm">
                <thead className="[&_tr]:border-b">
                  <tr className="border-b transition-colors hover:bg-muted/50">
                    <th className="h-12 px-4 text-left align-middle font-medium">
                      Description
                    </th>
                    <th className="h-12 px-4 text-right align-middle font-medium">
                      Sent
                    </th>
                    <th className="h-12 px-4 text-right align-middle font-medium">
                      Received
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium">
                      Variance Reason
                    </th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {transfer.transferLines.map((line) => (
                    <tr
                      key={line.id}
                      className="border-b transition-colors hover:bg-muted/50"
                    >
                      <td className="p-4 align-middle">
                        {line.item?.description || "Unknown Item"}
                      </td>
                      <td className="p-4 align-middle text-right">
                        {line.quantity} {line.item?.unit || "units"}
                      </td>
                      <td className="p-4 align-middle text-right">
                        {transfer.status === "PENDING" ? (
                          <Input
                            type="number"
                            value={receivedQuantities[line.id!]}
                            onChange={(e) =>
                              handleQuantityChange(
                                line.id!,
                                parseInt(e.target.value) || 0
                              )
                            }
                            min={0}
                            max={line.quantity}
                            className="w-20 text-right"
                          />
                        ) : (
                          `${line.receivedQty || 0} ${
                            line.item?.unit || "units"
                          }`
                        )}
                      </td>
                      <td className="p-4 align-middle">
                        {transfer.status === "PENDING" &&
                          receivedQuantities[line.id!] !== line.quantity && (
                            <Input
                              value={variances[line.id!] || ""}
                              onChange={(e) =>
                                handleVarianceChange(line.id!, e.target.value)
                              }
                              placeholder="Reason for variance"
                            />
                          )}
                        {transfer.status !== "PENDING" && line.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
