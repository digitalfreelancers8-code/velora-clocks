"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Star, Check, X, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface ReviewRow {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  roomStyle: string;
  verified: boolean;
  status: "APPROVED" | "PENDING";
  createdAt: string;
  product: { name: string; slug: string };
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [tab, setTab] = useState<"ALL" | "PENDING" | "APPROVED">("ALL");

  const load = useCallback(() => {
    const q = tab === "ALL" ? "" : `?status=${tab}`;
    fetch(`/api/admin/reviews${q}`)
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews || []));
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id: string, status: "APPROVED" | "PENDING") => {
    await fetch(`/api/admin/reviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <AdminShell title="Reviews Moderation">
      <div className="space-y-4">
        <div className="flex gap-2 text-xs">
          {(["ALL", "PENDING", "APPROVED"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg font-medium ${
                tab === t
                  ? "bg-obsidian text-white"
                  : "bg-white border border-black/10 text-muted hover:text-ink"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-alabaster text-muted uppercase text-[10px] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Collector</th>
                <th className="px-5 py-3">Comment</th>
                <th className="px-5 py-3">Timepiece</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {reviews.map((r) => (
                <tr key={r.id} className="hover:bg-alabaster/60">
                  <td className="px-5 py-4 align-top">
                    <p className="font-semibold">{r.authorName}</p>
                    <p className="text-[11px] text-muted">{r.roomStyle}</p>
                    <div className="flex text-gold-dark mt-1">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-4 max-w-md">{r.comment}</td>
                  <td className="px-5 py-4 font-medium">{r.product.name}</td>
                  <td className="px-5 py-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        r.status === "APPROVED"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                    {r.status === "PENDING" ? (
                      <button
                        onClick={() => setStatus(r.id, "APPROVED")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                    ) : (
                      <button
                        onClick={() => setStatus(r.id, "PENDING")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-black/15 hover:bg-black/5"
                      >
                        <X className="w-3 h-3" /> Unapprove
                      </button>
                    )}
                    <button
                      onClick={() => remove(r.id)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
