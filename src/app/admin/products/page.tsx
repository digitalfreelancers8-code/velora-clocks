"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Star, Edit3, Trash2, ExternalLink } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { Clock3DRenderer } from "@/components/Clock3DRenderer";
import { formatPrice } from "@/lib/currency";

interface AdminProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  salePrice: number | null;
  stock: number;
  status: "PUBLISHED" | "DRAFT";
  featured: boolean;
  clockStylePreset: string;
  category: { id: string; name: string };
  variants: Array<{ colorHex: string }>;
}

interface AdminCategory {
  id: string;
  name: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [statusTab, setStatusTab] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState("");
  const [loading, setLoading] = useState(true);

  // Inline Quick Edit State
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickForm, setQuickForm] = useState({
    price: "",
    salePrice: "",
    stock: "",
    sku: "",
    status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusTab !== "ALL") params.set("status", statusTab);
    if (categoryFilter !== "ALL") params.set("categoryId", categoryFilter);
    if (search.trim()) params.set("search", search.trim());

    const [pRes, cRes] = await Promise.all([
      fetch(`/api/admin/products?${params.toString()}`),
      fetch("/api/admin/categories"),
    ]);
    const pData = await pRes.json();
    const cData = await cRes.json();
    setProducts(pData.products || []);
    setCategories(cData.categories || []);
    setLoading(false);
  }, [statusTab, categoryFilter, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAll = () => {
    if (selectedIds.length === products.length) setSelectedIds([]);
    else setSelectedIds(products.map((p) => p.id));
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleBulkApply = async () => {
    if (!bulkAction || selectedIds.length === 0) return;
    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, action: bulkAction }),
    });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || "Bulk action failed");
      return;
    }
    setSelectedIds([]);
    setBulkAction("");
    loadData();
  };

  const openQuickEdit = (p: AdminProduct) => {
    setQuickEditId(p.id);
    setQuickForm({
      price: String(p.price),
      salePrice: p.salePrice !== null ? String(p.salePrice) : "",
      stock: String(p.stock),
      sku: p.sku,
      status: p.status,
    });
  };

  const saveQuickEdit = async (id: string) => {
    const res = await fetch(`/api/admin/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quickEdit: true,
        price: Number(quickForm.price),
        salePrice: quickForm.salePrice ? Number(quickForm.salePrice) : null,
        stock: Number(quickForm.stock),
        sku: quickForm.sku,
        status: quickForm.status,
      }),
    });
    if (!res.ok) {
      alert("Quick Edit failed — check values");
      return;
    }
    setQuickEditId(null);
    loadData();
  };

  const deleteSingle = async (id: string) => {
    if (!confirm("Delete this timepiece?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json();
      alert(d.error || "Delete failed");
      return;
    }
    loadData();
  };

  return (
    <AdminShell
      title="Products"
      actions={
        <Link
          href="/admin/products/new"
          className="px-4 py-2 rounded-lg bg-obsidian text-white text-xs font-medium hover:bg-obsidian/90"
        >
          + Add New Clock
        </Link>
      }
    >
      <div className="space-y-4">
        {/* WP Status Filter Tabs & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            {(["ALL", "PUBLISHED", "DRAFT"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusTab(tab)}
                className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                  statusTab === tab
                    ? "bg-obsidian text-white"
                    : "bg-white border border-black/10 text-muted hover:text-ink"
                }`}
              >
                {tab === "ALL" ? "All" : tab === "PUBLISHED" ? "Published" : "Drafts"}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-white border border-black/10 rounded-lg px-3 py-1.5 text-xs focus:outline-none"
            >
              <option value="ALL">All Collections</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or SKU..."
                className="bg-white border border-black/10 rounded-lg pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-gold"
              />
            </div>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        <div className="flex items-center gap-2 text-xs">
          <select
            value={bulkAction}
            onChange={(e) => setBulkAction(e.target.value)}
            className="bg-white border border-black/10 rounded-lg px-3 py-1.5 focus:outline-none"
          >
            <option value="">Bulk Actions</option>
            <option value="PUBLISH">Publish Selected</option>
            <option value="DRAFT">Move to Draft</option>
            <option value="DELETE">Delete Selected</option>
          </select>
          <button
            onClick={handleBulkApply}
            disabled={!bulkAction || selectedIds.length === 0}
            className="px-3 py-1.5 rounded-lg bg-white border border-black/15 font-medium hover:bg-black/5 disabled:opacity-40"
          >
            Apply ({selectedIds.length})
          </button>
        </div>

        {/* WP-Style Products Table */}
        <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-alabaster text-muted uppercase text-[10px] border-b border-black/10">
                <tr>
                  <th className="px-4 py-3 w-8">
                    <input
                      type="checkbox"
                      checked={products.length > 0 && selectedIds.length === products.length}
                      onChange={toggleAll}
                    />
                  </th>
                  <th className="px-4 py-3">Clock</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Collection</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted">
                      Loading inventory...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-muted">
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <React.Fragment key={p.id}>
                      <tr className="group hover:bg-alabaster/60">
                        <td className="px-4 py-3 align-top">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(p.id)}
                            onChange={() => toggleRow(p.id)}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="bg-alabaster rounded-lg p-1 border border-black/5 shrink-0">
                              <Clock3DRenderer
                                preset={p.clockStylePreset}
                                finishHex={p.variants[0]?.colorHex || "#18181B"}
                                sizePx={42}
                              />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <Link
                                  href={`/admin/products/${p.id}`}
                                  className="font-semibold text-sm text-ink hover:text-gold-dark"
                                >
                                  {p.name}
                                </Link>
                                {p.featured && (
                                  <Star className="w-3.5 h-3.5 text-gold-dark fill-current" />
                                )}
                              </div>
                              {/* WP Inline Row Actions */}
                              <div className="flex items-center gap-2.5 text-[11px] text-muted mt-1">
                                <Link href={`/admin/products/${p.id}`} className="hover:text-ink">
                                  Edit
                                </Link>
                                <span>|</span>
                                <button
                                  onClick={() =>
                                    quickEditId === p.id ? setQuickEditId(null) : openQuickEdit(p)
                                  }
                                  className="text-blue-600 hover:underline flex items-center gap-0.5"
                                >
                                  <Edit3 className="w-3 h-3" /> Quick Edit
                                </button>
                                <span>|</span>
                                <Link
                                  href={`/product/${p.slug}`}
                                  target="_blank"
                                  className="hover:text-ink flex items-center gap-0.5"
                                >
                                  View <ExternalLink className="w-2.5 h-2.5" />
                                </Link>
                                <span>|</span>
                                <button
                                  onClick={() => deleteSingle(p.id)}
                                  className="text-red-600 hover:underline flex items-center gap-0.5"
                                >
                                  <Trash2 className="w-3 h-3" /> Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">{p.sku}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-semibold ${
                              p.stock <= 5 ? "text-red-600" : "text-emerald-700"
                            }`}
                          >
                            {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {p.salePrice ? (
                            <div>
                              <span className="font-semibold">{formatPrice(p.salePrice)}</span>
                              <span className="text-muted line-through ml-1.5">
                                {formatPrice(p.price)}
                              </span>
                            </div>
                          ) : (
                            <span className="font-semibold">{formatPrice(p.price)}</span>
                          )}
                        </td>
                        <td className="px-4 py-3">{p.category.name}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              p.status === "PUBLISHED"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>

                      {/* Inline Quick Edit Row */}
                      {quickEditId === p.id && (
                        <tr className="bg-amber-50/70 border-y border-gold/40">
                          <td colSpan={7} className="p-4">
                            <div className="flex flex-wrap items-end gap-3">
                              <div>
                                <label className="block text-[10px] uppercase font-semibold text-muted mb-1">
                                  SKU
                                </label>
                                <input
                                  type="text"
                                  value={quickForm.sku}
                                  onChange={(e) =>
                                    setQuickForm({ ...quickForm, sku: e.target.value })
                                  }
                                  className="bg-white border border-black/15 rounded px-2.5 py-1.5 text-xs w-32"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase font-semibold text-muted mb-1">
                                  Regular Price ($)
                                </label>
                                <input
                                  type="number"
                                  value={quickForm.price}
                                  onChange={(e) =>
                                    setQuickForm({ ...quickForm, price: e.target.value })
                                  }
                                  className="bg-white border border-black/15 rounded px-2.5 py-1.5 text-xs w-28"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase font-semibold text-muted mb-1">
                                  Sale Price ($)
                                </label>
                                <input
                                  type="number"
                                  value={quickForm.salePrice}
                                  onChange={(e) =>
                                    setQuickForm({ ...quickForm, salePrice: e.target.value })
                                  }
                                  placeholder="Optional"
                                  className="bg-white border border-black/15 rounded px-2.5 py-1.5 text-xs w-28"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase font-semibold text-muted mb-1">
                                  Stock
                                </label>
                                <input
                                  type="number"
                                  value={quickForm.stock}
                                  onChange={(e) =>
                                    setQuickForm({ ...quickForm, stock: e.target.value })
                                  }
                                  className="bg-white border border-black/15 rounded px-2.5 py-1.5 text-xs w-24"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] uppercase font-semibold text-muted mb-1">
                                  Status
                                </label>
                                <select
                                  value={quickForm.status}
                                  onChange={(e) =>
                                    setQuickForm({
                                      ...quickForm,
                                      status: e.target.value as "PUBLISHED" | "DRAFT",
                                    })
                                  }
                                  className="bg-white border border-black/15 rounded px-2.5 py-1.5 text-xs"
                                >
                                  <option value="PUBLISHED">PUBLISHED</option>
                                  <option value="DRAFT">DRAFT</option>
                                </select>
                              </div>
                              <div className="flex gap-2 ml-auto">
                                <button
                                  type="button"
                                  onClick={() => setQuickEditId(null)}
                                  className="px-3 py-1.5 rounded bg-white border border-black/15 text-xs"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => saveQuickEdit(p.id)}
                                  className="px-4 py-1.5 rounded bg-obsidian text-white text-xs font-semibold hover:bg-gold hover:text-obsidian"
                                >
                                  Update
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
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
