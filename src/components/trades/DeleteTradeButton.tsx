"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { getErrorMessage } from "@/lib/trade-helpers";

export function DeleteTradeButton({ tradeId, pair }: { tradeId: string; pair: string }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete this ${pair} trade? All associated screenshots in Supabase Storage will also be permanently removed.`
      )
    ) {
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/trades/${tradeId}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to delete trade");
      }

      router.push("/trades");
      router.refresh();
    } catch (err: unknown) {
      alert(getErrorMessage(err, "Failed to delete trade"));
      setIsDeleting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className="flex items-center gap-1.5 px-3 py-2 bg-trade-red/10 border border-trade-red/30 text-trade-red rounded-lg text-sm font-medium hover:bg-trade-red/20 transition-colors disabled:opacity-50 cursor-pointer"
      title="Delete trade and all screenshots"
    >
      <Trash2 className="w-4 h-4" />
      {isDeleting ? "Deleting..." : "Delete"}
    </button>
  );
}
