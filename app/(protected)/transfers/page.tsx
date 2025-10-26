"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { Transfer} from "@/types";

export default function TransfersPage() {
  const router = useRouter();
  const [transfers, setTransfers] = useState<
    (Transfer & {
      senderBranch?: { name: string };
      receiverBranch?: { name: string };
    })[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch transfers on component mount
  useState(() => {
    fetchTransfers();
  });

  const fetchTransfers = async () => {
    try {
      const response = await fetch("/api/transfers");
      const data = await response.json();
      setTransfers(data);
    } catch (error) {
      console.error("Failed to fetch transfers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold tracking-tight">Stock Transfers</h2>
        <Button onClick={() => router.push("/transfers/new")}>
          <Icons.add className="mr-2 h-4 w-4" /> New Transfer
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transfer List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative w-full overflow-auto">
            <table className="w-full text-sm">
              <thead className="[&_tr]:border-b">
                <tr className="border-b transition-colors hover:bg-muted/50">
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    Transfer No
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    From
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    To
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    Status
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    Driver
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    Vehicle
                  </th>
                  <th className="h-12 px-4 text-left align-middle font-medium">
                    Date
                  </th>
                  <th className="h-12 px-4 text-right align-middle font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="[&_tr:last-child]:border-0">
                {transfers.map((transfer) => (
                  <tr
                    key={transfer.id}
                    className="border-b transition-colors hover:bg-muted/50"
                  >
                    <td className="p-4 align-middle">{transfer.transferNo}</td>
                    <td className="p-4 align-middle">
                      {transfer.senderBranch?.name}
                    </td>
                    <td className="p-4 align-middle">
                      {transfer.receiverBranch?.name}
                    </td>
                    <td className="p-4 align-middle">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          transfer.status === "PENDING"
                            ? "bg-yellow-100 text-yellow-800"
                            : transfer.status === "APPROVED"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {transfer.status}
                      </span>
                    </td>
                    <td className="p-4 align-middle">{transfer.driverName}</td>
                    <td className="p-4 align-middle">{transfer.vehicleRef}</td>
                    <td className="p-4 align-middle">
                      {new Date(transfer.createdAt!).toLocaleDateString()}
                    </td>
                    <td className="p-4 align-middle text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push(`/transfers/${transfer.id}`)}
                      >
                        View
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
  );
}
