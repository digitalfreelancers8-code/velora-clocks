"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  AlertTriangle,
  ArrowRight,
  Star,
  Clock,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatPrice } from "@/lib/currency";

interface DashboardData {
  kpis: {
    totalRevenue: number;
    totalOrders: number;
    avgOrderValue: number;
    lowStockCount: number;
    publishedProducts: number;
    pendingReviewsCount: number;
  };
  chartData: Array<{ date: string; revenue: number; orders: number }>;
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    customerName: string;
    total: number;
    orderStatus: string;
    createdAt: string;
  }>;
  pendingReviews: Array<{
    id: string;
    authorName: string;
    rating: number;
    comment: string;
    product: { name: string };
  }>;
  lowStockProducts: Array<{
    id: string;
    name: string;
    sku: string;
    stock: number;
  }>;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-purple-100 text-purple-800",
  COMPLETED: "bg-emerald-100 text-emerald-800",
  CANCELLED: "bg-red-100 text-red-700",
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const maxRev = Math.max(100, ...(data?.chartData.map((d) => d.revenue) || [100]));

  return (
    <AdminShell
      title="WooCommerce Store Overview"
      actions={
        <Link
          href="/admin/products/new"
          className="px-4 py-2 rounded-lg bg-obsidian text-white text-xs font-medium hover:bg-obsidian/90"
        >
          + Add New Clock
        </Link>
      }
    >
      {loading || !data ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-white border border-black/10 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl p-5 border border-black/10 shadow-sm">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Total Revenue</span>
                <DollarSign className="w-4 h-4 text-gold-dark" />
              </div>
              <p className="text-2xl font-bold mt-2">{formatPrice(data.kpis.totalRevenue)}</p>
              <p className="text-[11px] text-emerald-600 mt-1">
                {data.kpis.publishedProducts} active editions live
              </p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-black/10 shadow-sm">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Total Orders</span>
                <ShoppingBag className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-2xl font-bold mt-2">{data.kpis.totalOrders}</p>
              <p className="text-[11px] text-muted mt-1">Across all fulfillment stages</p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-black/10 shadow-sm">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Average Order Value</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-bold mt-2">{formatPrice(data.kpis.avgOrderValue)}</p>
              <p className="text-[11px] text-muted mt-1">Excludes cancelled orders</p>
            </div>

            <div className="bg-white rounded-xl p-5 border border-black/10 shadow-sm">
              <div className="flex items-center justify-between text-xs text-muted">
                <span>Low Stock Alerts</span>
                <AlertTriangle className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-bold mt-2">{data.kpis.lowStockCount}</p>
              <p className="text-[11px] text-amber-700 mt-1">
                {data.kpis.pendingReviewsCount} pending review(s)
              </p>
            </div>
          </div>

          {/* Chart & Activity Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Revenue Trend Chart */}
            <div className="lg:col-span-7 bg-white rounded-xl p-6 border border-black/10 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-semibold text-sm">7-Day Revenue &amp; Order Flow</h2>
                  <p className="text-xs text-muted">Live SQLite transactional aggregation</p>
                </div>
                <Link href="/admin/orders" className="text-xs text-gold-dark hover:underline">
                  View All Orders →
                </Link>
              </div>
              <div className="h-52 flex items-end gap-3 pt-4 border-b border-black/10 pb-2">
                {data.chartData.map((d) => {
                  const pct = Math.max(6, Math.round((d.revenue / maxRev) * 100));
                  return (
                    <div key={d.date} className="flex-1 flex flex-col items-center gap-2 group">
                      <span className="text-[10px] font-medium text-muted opacity-0 group-hover:opacity-100 transition-opacity">
                        {formatPrice(d.revenue)}
                      </span>
                      <div className="w-full bg-alabaster rounded-t-lg h-36 flex items-end overflow-hidden">
                        <div
                          className="w-full bg-obsidian group-hover:bg-gold transition-all rounded-t-lg"
                          style={{ height: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-muted">{d.date}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Activity & Inbox Panel */}
            <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-black/10 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-sm">Store Inbox &amp; Actions</h2>
                <Clock className="w-4 h-4 text-muted" />
              </div>

              {/* Pending Reviews */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>Pending Reviews ({data.pendingReviews.length})</span>
                  <Link href="/admin/reviews" className="text-gold-dark hover:underline">
                    Moderate
                  </Link>
                </div>
                {data.pendingReviews.length === 0 ? (
                  <p className="text-xs text-muted bg-alabaster p-3 rounded-lg">All reviews moderated.</p>
                ) : (
                  data.pendingReviews.slice(0, 2).map((r) => (
                    <Link
                      key={r.id}
                      href="/admin/reviews"
                      className="block p-3 rounded-lg bg-amber-50/70 border border-amber-200/70 text-xs hover:bg-amber-50"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">{r.authorName} on {r.product.name}</span>
                        <span className="flex items-center gap-0.5 text-amber-700">
                          {r.rating} <Star className="w-3 h-3 fill-current" />
                        </span>
                      </div>
                      <p className="text-muted truncate mt-1">{r.comment}</p>
                    </Link>
                  ))
                )}
              </div>

              {/* Low Stock Products */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>Low Stock Warnings (≤ 5 units)</span>
                  <Link href="/admin/products" className="text-gold-dark hover:underline">
                    Manage
                  </Link>
                </div>
                {data.lowStockProducts.length === 0 ? (
                  <p className="text-xs text-muted bg-alabaster p-3 rounded-lg">Inventory healthy.</p>
                ) : (
                  <div className="space-y-1.5">
                    {data.lowStockProducts.slice(0, 3).map((p) => (
                      <Link
                        key={p.id}
                        href={`/admin/products/${p.id}`}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-alabaster hover:bg-black/5 text-xs"
                      >
                        <span className="font-medium truncate">{p.name}</span>
                        <span className="text-red-600 font-semibold shrink-0">{p.stock} left</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Recent Orders Table */}
          <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-black/10 flex items-center justify-between">
              <h2 className="font-semibold text-sm">Recent Orders</h2>
              <Link href="/admin/orders" className="text-xs text-gold-dark hover:underline flex items-center gap-1">
                <span>All Orders</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-alabaster text-muted uppercase text-[10px]">
                  <tr>
                    <th className="px-6 py-3">Order</th>
                    <th className="px-6 py-3">Customer</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Total</th>
                    <th className="px-6 py-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5">
                  {data.recentOrders.map((o) => (
                    <tr key={o.id} className="hover:bg-alabaster/50">
                      <td className="px-6 py-3.5 font-semibold">
                        <Link href={`/admin/orders/${o.id}`} className="text-ink hover:text-gold-dark">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="px-6 py-3.5">{o.customerName}</td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            STATUS_BADGE[o.orderStatus] || "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {o.orderStatus}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 font-medium">{formatPrice(o.total)}</td>
                      <td className="px-6 py-3.5 text-muted">
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
