"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Save, CheckCircle2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { Clock3DRenderer } from "@/components/Clock3DRenderer";

interface VariantRow {
  finishName: string;
  colorHex: string;
  size: "40cm" | "60cm" | "80cm";
  priceDelta: number;
  stock: number;
  sku: string;
}

interface ProductEditorProps {
  productId?: string;
}

export function ProductEditor({ productId }: ProductEditorProps) {
  const router = useRouter();
  const isEdit = Boolean(productId);

  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);
  const [dataTab, setDataTab] = useState<"general" | "inventory" | "variations" | "visual">(
    "general"
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  // Quick Add Category state
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");

  const [form, setForm] = useState({
    name: "",
    slug: "",
    sku: "",
    shortDescription: "",
    description: "",
    price: 450,
    salePrice: "" as string | number,
    stock: 10,
    status: "PUBLISHED" as "PUBLISHED" | "DRAFT",
    featured: false,
    clockStylePreset: "minimalist_ring",
    categoryId: "",
    specs: {
      movement: "Japanese Silent Sweep (<12dB)",
      depth: "38mm Floating Projection",
      material: "CNC Anodized Aluminum & Brass",
      warranty: "5-Year International Horology Warranty",
    },
  });

  const [variants, setVariants] = useState<VariantRow[]>([
    {
      finishName: "Obsidian Matte",
      colorHex: "#18181B",
      size: "60cm",
      priceDelta: 0,
      stock: 8,
      sku: "VEL-NEW-OBS-60",
    },
  ]);

  useEffect(() => {
    fetch("/api/admin/categories")
      .then((r) => r.json())
      .then((d) => {
        const cats = d.categories || [];
        setCategories(cats);
        if (!isEdit && cats[0]) {
          setForm((f) => ({ ...f, categoryId: f.categoryId || cats[0].id }));
        }
      });

    if (productId) {
      fetch(`/api/admin/products/${productId}`)
        .then((r) => r.json())
        .then((d) => {
          if (d.product) {
            const p = d.product;
            setForm({
              name: p.name,
              slug: p.slug,
              sku: p.sku,
              shortDescription: p.shortDescription,
              description: p.description,
              price: p.price,
              salePrice: p.salePrice ?? "",
              stock: p.stock,
              status: p.status,
              featured: p.featured,
              clockStylePreset: p.clockStylePreset,
              categoryId: p.categoryId,
              specs: {
                movement: p.specs?.movement || "Japanese Silent Sweep (<12dB)",
                depth: p.specs?.depth || "38mm Floating Projection",
                material: p.specs?.material || "CNC Anodized Aluminum & Brass",
                warranty: p.specs?.warranty || "5-Year International Horology Warranty",
              },
            });
            if (p.variants?.length) {
              setVariants(
                p.variants.map((v: VariantRow) => ({
                  finishName: v.finishName,
                  colorHex: v.colorHex,
                  size: v.size,
                  priceDelta: v.priceDelta,
                  stock: v.stock,
                  sku: v.sku,
                }))
              );
            }
          }
        });
    }
  }, [productId, isEdit]);

  const autoSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const handleQuickAddCategory = async () => {
    if (!newCatName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName.trim(),
        slug: autoSlug(newCatName),
        tagline: "Architectural Collection",
        description: "Curated Velora timepiece collection.",
        featured: true,
        sortOrder: categories.length + 1,
      }),
    });
    const d = await res.json();
    if (res.ok && d.category) {
      setCategories((prev) => [...prev, d.category]);
      setForm((f) => ({ ...f, categoryId: d.category.id }));
      setNewCatName("");
      setShowNewCat(false);
    }
  };

  const handleSave = async (targetStatus?: "PUBLISHED" | "DRAFT") => {
    setSaving(true);
    setError("");
    setSavedMsg("");
    const payload = {
      ...form,
      status: targetStatus || form.status,
      price: Number(form.price),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      stock: Number(form.stock),
      variants,
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${productId}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to save product");
      } else {
        setSavedMsg("Product saved cleanly.");
        if (!isEdit && data.product?.id) {
          router.push(`/admin/products/${data.product.id}`);
        }
      }
    } catch {
      setError("Network error saving product");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell title={isEdit ? "Edit Wall Clock" : "Add New Wall Clock"}>
      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* WooCommerce 2-Column Layout (70% Left / 30% Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Column */}
        <div className="lg:col-span-8 space-y-5">
          {/* Title & Permalink */}
          <div className="bg-white rounded-xl p-5 border border-black/10 shadow-sm space-y-3">
            <div>
              <label className="block text-xs font-semibold text-muted uppercase mb-1.5">
                Product Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setForm((f) => ({
                    ...f,
                    name,
                    slug: isEdit ? f.slug : autoSlug(name),
                  }));
                }}
                placeholder="e.g., Velora Zenith Architectural Clock"
                className="w-full border border-black/15 rounded-lg px-3.5 py-2.5 text-base font-medium focus:outline-none focus:border-gold"
              />
            </div>
            <div className="flex items-center gap-2 text-xs text-muted">
              <span>Permalink:</span>
              <span className="font-mono text-ink">/product/</span>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="border border-black/15 rounded px-2 py-0.5 font-mono text-xs text-ink flex-1"
              />
            </div>
          </div>

          {/* Descriptions */}
          <div className="bg-white rounded-xl p-5 border border-black/10 shadow-sm space-y-4">
            <div>
              <label className="block text-xs font-semibold text-muted uppercase mb-1.5">
                Short Editorial Summary
              </label>
              <input
                type="text"
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                placeholder="Concise 1-sentence architectural pitch..."
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-gold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted uppercase mb-1.5">
                Full Product Narrative
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe materials, shadow projection, and craftsmanship..."
                className="w-full border border-black/15 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-gold"
              />
            </div>
          </div>

          {/* Tabbed WooCommerce Product Data Metabox */}
          <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
            <div className="px-5 py-3 bg-alabaster border-b border-black/10 flex items-center justify-between">
              <h3 className="font-semibold text-xs uppercase tracking-wider">Product Data</h3>
              <span className="text-[11px] text-muted">Architectural Variable Clock</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12">
              <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-black/10 bg-alabaster/40 p-2 space-y-1 text-xs">
                {[
                  { id: "general", label: "General Pricing" },
                  { id: "inventory", label: "Inventory & SKU" },
                  { id: "variations", label: `Variations (${variants.length})` },
                  { id: "visual", label: "3D Preset & Specs" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDataTab(t.id as typeof dataTab)}
                    className={`w-full text-left px-3 py-2 rounded-lg font-medium transition-colors ${
                      dataTab === t.id
                        ? "bg-obsidian text-white"
                        : "text-muted hover:bg-black/5 hover:text-ink"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="sm:col-span-8 p-5 text-xs space-y-4">
                {dataTab === "general" && (
                  <>
                    <div>
                      <label className="block font-medium mb-1">Regular Price ($ USD)</label>
                      <input
                        type="number"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                        className="w-full border border-black/15 rounded-lg px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Sale Price ($ USD, optional)</label>
                      <input
                        type="number"
                        value={form.salePrice}
                        onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                        placeholder="Leave blank for regular pricing"
                        className="w-full border border-black/15 rounded-lg px-3 py-2"
                      />
                    </div>
                  </>
                )}

                {dataTab === "inventory" && (
                  <>
                    <div>
                      <label className="block font-medium mb-1">Master SKU</label>
                      <input
                        type="text"
                        value={form.sku}
                        onChange={(e) => setForm({ ...form, sku: e.target.value })}
                        placeholder="VEL-MON-011"
                        className="w-full border border-black/15 rounded-lg px-3 py-2 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block font-medium mb-1">Base Stock Quantity</label>
                      <input
                        type="number"
                        value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                        className="w-full border border-black/15 rounded-lg px-3 py-2"
                      />
                    </div>
                  </>
                )}

                {dataTab === "variations" && (
                  <div className="space-y-3">
                    {variants.map((v, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg border border-black/10 bg-alabaster/50 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">Variation #{idx + 1}</span>
                          {variants.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setVariants((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="text-red-600 hover:underline flex items-center gap-1"
                            >
                              <Trash2 className="w-3 h-3" /> Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={v.finishName}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx].finishName = e.target.value;
                              setVariants(next);
                            }}
                            placeholder="Finish Name"
                            className="border border-black/15 rounded px-2 py-1.5 bg-white"
                          />
                          <div className="flex items-center gap-1.5 border border-black/15 rounded px-2 py-1 bg-white">
                            <input
                              type="color"
                              value={v.colorHex}
                              onChange={(e) => {
                                const next = [...variants];
                                next[idx].colorHex = e.target.value;
                                setVariants(next);
                              }}
                              className="w-5 h-5 border-0 p-0 bg-transparent"
                            />
                            <span className="font-mono text-[10px]">{v.colorHex}</span>
                          </div>
                          <select
                            value={v.size}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx].size = e.target.value as "40cm" | "60cm" | "80cm";
                              setVariants(next);
                            }}
                            className="border border-black/15 rounded px-2 py-1.5 bg-white"
                          >
                            <option value="40cm">40cm</option>
                            <option value="60cm">60cm</option>
                            <option value="80cm">80cm</option>
                          </select>
                          <input
                            type="number"
                            value={v.priceDelta}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx].priceDelta = Number(e.target.value);
                              setVariants(next);
                            }}
                            placeholder="+$ Delta"
                            className="border border-black/15 rounded px-2 py-1.5 bg-white"
                          />
                          <input
                            type="number"
                            value={v.stock}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx].stock = Number(e.target.value);
                              setVariants(next);
                            }}
                            placeholder="Stock"
                            className="border border-black/15 rounded px-2 py-1.5 bg-white"
                          />
                          <input
                            type="text"
                            value={v.sku}
                            onChange={(e) => {
                              const next = [...variants];
                              next[idx].sku = e.target.value;
                              setVariants(next);
                            }}
                            placeholder="Variant SKU"
                            className="border border-black/15 rounded px-2 py-1.5 bg-white font-mono"
                          />
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() =>
                        setVariants((prev) => [
                          ...prev,
                          {
                            finishName: "Brushed Champagne",
                            colorHex: "#C9A46A",
                            size: "60cm",
                            priceDelta: 80,
                            stock: 5,
                            sku: `${form.sku || "VEL"}-VAR-${prev.length + 1}`,
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-black/15 hover:bg-black/5 font-medium"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Finish / Size Variation
                    </button>
                  </div>
                )}

                {dataTab === "visual" && (
                  <div className="space-y-3">
                    <div>
                      <label className="block font-medium mb-1">3D Geometry Preset</label>
                      <select
                        value={form.clockStylePreset}
                        onChange={(e) =>
                          setForm({ ...form, clockStylePreset: e.target.value })
                        }
                        className="w-full border border-black/15 rounded-lg px-3 py-2"
                      >
                        <option value="minimalist_ring">Minimalist Dual Ring</option>
                        <option value="sunburst_brass">Sunburst Brass Rays</option>
                        <option value="fluted_walnut">Fluted Acoustic Walnut</option>
                        <option value="led_halo">Lumina Backlit LED Halo</option>
                        <option value="floating_numerals">Floating Architectural Numerals</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-medium mb-1">Movement Caliber</label>
                        <input
                          type="text"
                          value={form.specs.movement}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              specs: { ...form.specs, movement: e.target.value },
                            })
                          }
                          className="w-full border border-black/15 rounded-lg px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block font-medium mb-1">3D Depth Projection</label>
                        <input
                          type="text"
                          value={form.specs.depth}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              specs: { ...form.specs, depth: e.target.value },
                            })
                          }
                          className="w-full border border-black/15 rounded-lg px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block font-medium mb-1">Material</label>
                        <input
                          type="text"
                          value={form.specs.material}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              specs: { ...form.specs, material: e.target.value },
                            })
                          }
                          className="w-full border border-black/15 rounded-lg px-3 py-2"
                        />
                      </div>
                      <div>
                        <label className="block font-medium mb-1">Warranty</label>
                        <input
                          type="text"
                          value={form.specs.warranty}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              specs: { ...form.specs, warranty: e.target.value },
                            })
                          }
                          className="w-full border border-black/15 rounded-lg px-3 py-2"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar (30%) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Publish Metabox */}
          <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-alabaster border-b border-black/10 font-semibold text-xs uppercase tracking-wider">
              Publish
            </div>
            <div className="p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-muted">Status:</span>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as "PUBLISHED" | "DRAFT" })
                  }
                  className="border border-black/15 rounded px-2 py-1 font-medium"
                >
                  <option value="PUBLISHED">Published</option>
                  <option value="DRAFT">Draft</option>
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                <span>Featured Signature Edition</span>
              </label>

              <div className="pt-3 border-t border-black/10 flex gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave("DRAFT")}
                  className="px-3 py-2 rounded-lg border border-black/15 text-xs font-medium hover:bg-black/5"
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave("PUBLISHED")}
                  className="flex-1 py-2 rounded-lg bg-obsidian text-white text-xs font-semibold hover:bg-gold hover:text-obsidian transition-colors flex items-center justify-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saving ? "Saving..." : isEdit ? "Update Clock" : "Publish Clock"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Categories Metabox */}
          <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-alabaster border-b border-black/10 font-semibold text-xs uppercase tracking-wider">
              Collection
            </div>
            <div className="p-4 space-y-2 text-xs">
              {categories.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="categoryId"
                    checked={form.categoryId === cat.id}
                    onChange={() => setForm({ ...form, categoryId: cat.id })}
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
              <button
                type="button"
                onClick={() => setShowNewCat(!showNewCat)}
                className="text-blue-600 hover:underline pt-1 inline-block"
              >
                + Add New Collection
              </button>
              {showNewCat && (
                <div className="flex gap-1.5 pt-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Collection name"
                    className="flex-1 border border-black/15 rounded px-2 py-1"
                  />
                  <button
                    type="button"
                    onClick={handleQuickAddCategory}
                    className="px-2.5 py-1 rounded bg-obsidian text-white"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Live 3D Visual Preview Card */}
          <div className="bg-white rounded-xl border border-black/10 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-alabaster border-b border-black/10 font-semibold text-xs uppercase tracking-wider">
              Live 3D Preview
            </div>
            <div className="p-6 flex flex-col items-center justify-center bg-gradient-to-b from-alabaster to-white">
              <Clock3DRenderer
                preset={form.clockStylePreset}
                finishHex={variants[0]?.colorHex || "#18181B"}
                sizePx={170}
                interactiveTilt
              />
              <p className="text-[11px] text-muted mt-3">
                {form.clockStylePreset} · {variants[0]?.finishName || "Default"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
