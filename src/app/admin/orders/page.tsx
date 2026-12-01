"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Eye } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatPrice } from "@/lib/currency";

interface OrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  orderStatus: string;
  total: number;
  couponCode: string | null;
  createdAt: string;
  items: Array<{ id: string }>;
}

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (search.trim()) params.set("search", search.trim());

    const res = await fetch(`/api/admin/orders?${params.toString()}`);
    const data = await res.json();
    setOrders(data.orders || []);
    setLoading(false);
  }, [statusFilter, search]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateStatus = async (id: string, orderStatus: string) => {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    loadOrders();
  };

  return (
    <AdminShell title="Orders">
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5 text-xs">
            {["ALL", "PENDING", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg font-medium ${
                  statusFilter === st
                    ? "bg-obsidian text-white"
                    : "bg-white border border-black/10 text-muted hover:text-ink"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order # or customer..."
              className="bg-white border border-black/10 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-gold"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-alabaster text-muted uppercase text-[10px] border-b border-black/10">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted">
                      Loading orders...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((o) => (
                    <tr key={o.id} className="hover:bg-alabaster/60">
                      <td className="px-5 py-3.5 font-semibold">
                        <Link href={`/admin/orders/${o.id}`} className="hover:text-gold-dark">
                          {o.orderNumber}
                        </Link>
                        {o.couponCode && (
                          <span className="ml-2 text-[10px] bg-gold/20 text-gold-dark px-1.5 py-0.5 rounded">
                            {o.couponCode}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-muted">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium">{o.customerName}</p>
                        <p className="text-[11px] text-muted">{o.customerEmail}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={o.orderStatus}
                          onChange={(e) => updateStatus(o.id, e.target.value)}
                          className={`px-2 py-1 rounded-full text-[10px] font-semibold border-0 cursor-pointer ${
                            STATUS_COLORS[o.orderStatus] || "bg-gray-100"
                          }`}
                        >
                          {["PENDING", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"].map(
                            (st) => (
                              <option key={st} value={st} className="bg-white text-ink">
                                {st}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                      <td className="px-5 py-3.5">{o.paymentMethod}</td>
                      <td className="px-5 py-3.5 font-semibold">{formatPrice(o.total)}</td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-black/15 hover:bg-black/5"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
