"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Printer, ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { formatPrice } from "@/lib/currency";

interface OrderDetail {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  country: string;
  paymentMethod: string;
  orderStatus: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  couponCode: string | null;
  notes: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
  }>;
}

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/orders/${params.id}`)
      .then((r) => r.json())
      .then((d) => setOrder(d.order || null));
  }, [params.id]);

  const handleStatusChange = async (orderStatus: string) => {
    if (!order) return;
    setSaving(true);
    const res = await fetch(`/api/admin/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    const d = await res.json();
    if (d.order) setOrder(d.order);
    setSaving(false);
  };

  return (
    <AdminShell
      title={order ? `Order ${order.orderNumber}` : "Order Details"}
      actions={
        <div className="flex items-center gap-2">
          <Link
            href="/admin/orders"
            className="px-3 py-2 rounded-lg bg-white border border-black/15 text-xs font-medium flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-lg bg-obsidian text-white text-xs font-medium flex items-center gap-1.5 hover:bg-gold hover:text-obsidian transition-colors"
          >
            <Printer className="w-3.5 h-3.5" /> Print Invoice
          </button>
        </div>
      }
    >
      {!order ? (
        <div className="p-8 bg-white rounded-xl border border-black/10 text-xs text-muted">
          Loading order details...
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-black/10 shadow-sm p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/10">
            <div>
              <p className="font-serif text-2xl font-semibold">VELORA CLOCKS ATELIER</p>
              <p className="text-xs text-muted mt-1">
                Invoice #{order.orderNumber} · Placed{" "}
                {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="no-print flex items-center gap-2">
              <span className="text-xs text-muted">Status:</span>
              <select
                disabled={saving}
                value={order.orderStatus}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="border border-black/20 rounded-lg px-3 py-1.5 text-xs font-semibold"
              >
                {["PENDING", "PROCESSING", "SHIPPED", "COMPLETED", "CANCELLED"].map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="p-4 rounded-xl bg-alabaster border border-black/5 space-y-1">
              <p className="font-semibold uppercase text-[10px] text-muted mb-2">
                Collector &amp; Shipping
              </p>
              <p className="font-semibold text-sm">{order.customerName}</p>
              <p>{order.customerEmail}</p>
              <p>{order.customerPhone}</p>
              <p className="pt-1">
                {order.shippingAddress}, {order.city}, {order.country}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-alabaster border border-black/5 space-y-1">
              <p className="font-semibold uppercase text-[10px] text-muted mb-2">
                Payment &amp; Fulfillment
              </p>
              <p>
                Payment Method: <strong>{order.paymentMethod}</strong>
              </p>
              <p>
                Current Status: <strong>{order.orderStatus}</strong>
              </p>
              {order.couponCode && (
                <p>
                  Promo Code Used: <strong>{order.couponCode}</strong>
                </p>
              )}
              {order.notes && <p className="pt-1 text-muted">Notes: {order.notes}</p>}
            </div>
          </div>

          <div className="border border-black/10 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-alabaster text-muted uppercase text-[10px]">
                <tr>
                  <th className="px-5 py-3">Timepiece</th>
                  <th className="px-5 py-3">Configuration</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Unit Price</th>
                  <th className="px-5 py-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3.5 font-semibold">{item.productName}</td>
                    <td className="px-5 py-3.5 text-muted">{item.variantLabel}</td>
                    <td className="px-5 py-3.5">{item.quantity}</td>
                    <td className="px-5 py-3.5">{formatPrice(item.unitPrice)}</td>
                    <td className="px-5 py-3.5 text-right font-semibold">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-xs">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({order.couponCode})</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted">
                <span>Shipping</span>
                <span>{order.shippingCost === 0 ? "Free" : formatPrice(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-2 border-t border-black/10">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
