"use client";

import React, { useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  featured: boolean;
  sortOrder: number;
  _count?: { products: number };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    tagline: "",
    description: "",
    featured: true,
    sortOrder: 1,
  });
  const [error, setError] = useState("");

  const load = () => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.categories || []));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Failed to add collection");
      return;
    }
    setForm({ name: "", slug: "", tagline: "", description: "", featured: true, sortOrder: categories.length + 2 });
    load();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const d = await res.json();
      alert(d.error || "Cannot delete collection");
      return;
    }
    load();
  };

  return (
    <AdminShell title="Collections & Categories">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleCreate}
          className="lg:col-span-4 bg-white rounded-xl p-5 border border-black/10 shadow-sm space-y-3 text-xs"
        >
          <h2 className="font-semibold text-sm">Add New Collection</h2>
          {error && <p className="text-red-600">{error}</p>}
          <div>
            <label className="block font-medium mb-1">Name</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                })
              }
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Slug</label>
            <input
              required
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2 font-mono"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-black/15 rounded-lg px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-obsidian text-white font-semibold hover:bg-gold hover:text-obsidian transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add Collection
          </button>
        </form>

        <div className="lg:col-span-8 bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-alabaster text-muted uppercase text-[10px] border-b border-black/10">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Slug</th>
                <th className="px-5 py-3">Products</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-alabaster/60">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-sm">{c.name}</p>
                    <p className="text-muted text-[11px]">{c.tagline}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono">{c.slug}</td>
                  <td className="px-5 py-3.5">{c._count?.products ?? 0}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(c.id)}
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
