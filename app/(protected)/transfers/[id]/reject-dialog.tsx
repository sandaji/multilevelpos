import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface RejectDialogProps {
  transferId: string;
  onReject?: () => void;
}

export function RejectDialog({ transferId, onReject }: RejectDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleReject = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/transfers/${transferId}/reject`, {
        method: "POST",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to reject transfer");
      }

      setOpen(false);
      router.refresh();
      onReject?.();
    } catch (error) {
      console.error("Failed to reject transfer:", error);
      // Here you could show an error toast/notification
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">Reject Transfer</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject Transfer</DialogTitle>
          <DialogDescription>
            Are you sure you want to reject this transfer? This will release all
            reserved stock back to the sending branch.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleReject}
            disabled={loading}
          >
            {loading ? "Rejecting..." : "Reject Transfer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
