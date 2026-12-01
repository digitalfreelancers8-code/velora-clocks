"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface CouponRow {
  id: string;
  code: string;
  discountType: "PERCENT" | "FIXED";
  value: number;
  minOrderAmount: number;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [form, setForm] = useState({
    code: "",
    discountType: "PERCENT" as "PERCENT" | "FIXED",
    value: 10,
    minOrderAmount: 0,
    usageLimit: 100,
    active: true,
  });
  const [error, setError] = useState("");

  const load = () => {
    fetch("/api/admin/coupons")
      .then((r) => r.json())
      .then((d) => setCoupons(d.coupons || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed to create coupon");
      return;
    }
    setForm({ code: "", discountType: "PERCENT", value: 10, minOrderAmount: 0, usageLimit: 100, active: true });
    load();
  };

  const toggleActive = async (c: CouponRow) => {
    await fetch(`/api/admin/coupons/${c.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !c.active }),
    });
    load();
  };

  const remove = async (id: string) => {
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <AdminShell title="Promo Coupons">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white rounded-xl p-5 border border-black/10 shadow-sm space-y-3 text-xs"
        >
          <h2 className="font-semibold text-sm">Create New Coupon</h2>
          {error && <p className="text-red-600">{error}</p>}
          <div>
            <label className="block font-medium mb-1">Coupon Code</label>
            <input
              required
              type="text"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
              placeholder="ATELIER20"
              className="w-full border border-black/15 rounded-lg px-3 py-2 uppercase font-mono"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium mb-1">Type</label>
              <select
                value={form.discountType}
                onChange={(e) =>
                  setForm({ ...form, discountType: e.target.value as "PERCENT" | "FIXED" })
                }
                className="w-full border border-black/15 rounded-lg px-2 py-2"
              >
                <option value="PERCENT">% Off</option>
                <option value="FIXED">$ Fixed Off</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Value</label>
              <input
                required
                type="number"
                value={form.value}
                onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                className="w-full border border-black/15 rounded-lg px-3 py-2"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-medium mb-1">Min Spend ($)</label>
              <input
                type="number"
                value={form.minOrderAmount}
                onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                className="w-full border border-black/15 rounded-lg px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Usage Limit</label>
              <input
                type="number"
                value={form.usageLimit}
                onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                className="w-full border border-black/15 rounded-lg px-3 py-2"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-obsidian text-white font-semibold hover:bg-gold hover:text-obsidian transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Create Coupon
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-alabaster text-muted uppercase text-[10px] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Discount</th>
                <th className="px-5 py-3">Min Spend</th>
                <th className="px-5 py-3">Usage</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-alabaster/60">
                  <td className="px-5 py-3.5 font-mono font-bold">{c.code}</td>
                  <td className="px-5 py-3.5">
                    {c.discountType === "PERCENT" ? `${c.value}%` : `$${c.value}`}
                  </td>
                  <td className="px-5 py-3.5">${c.minOrderAmount}</td>
                  <td className="px-5 py-3.5">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="px-5 py-3.5">
                    <button
                      onClick={() => toggleActive(c)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                        c.active ? "bg-emerald-100 text-emerald-800" : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {c.active ? "ACTIVE" : "PAUSED"}
                    </button>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => remove(c.id)}
                      className="text-red-600 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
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
