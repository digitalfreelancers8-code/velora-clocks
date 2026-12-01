"use client";

import React, { useEffect, useState } from "react";
import { AdminShell } from "@/components/AdminShell";
import { formatPrice } from "@/lib/currency";

interface CustomerRow {
  email: string;
  name: string;
  phone: string;
  city: string;
  country: string;
  orderCount: number;
  lifetimeSpend: number;
  lastOrderAt: string;
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/customers")
      .then((r) => r.json())
      .then((d) => setCustomers(d.customers || []));
  }, []);

  return (
    <AdminShell title="Customers Directory">
      <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-alabaster text-muted uppercase text-[10px] border-b border-black/10">
            <tr>
              <th className="px-5 py-3">Collector</th>
              <th className="px-5 py-3">Location</th>
              <th className="px-5 py-3">Orders</th>
              <th className="px-5 py-3">Lifetime Spend</th>
              <th className="px-5 py-3">Last Order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {customers.map((c) => (
              <tr key={c.email} className="hover:bg-alabaster/60">
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-[11px] text-muted">{c.email}</p>
                </td>
                <td className="px-5 py-3.5">
                  {c.city}, {c.country}
                </td>
                <td className="px-5 py-3.5 font-medium">{c.orderCount}</td>
                <td className="px-5 py-3.5 font-semibold text-emerald-700">
                  {formatPrice(c.lifetimeSpend)}
                </td>
                <td className="px-5 py-3.5 text-muted">
                  {new Date(c.lastOrderAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
