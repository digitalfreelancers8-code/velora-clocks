"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Heart,
  Eye,
  ShoppingBag,
  Sparkles,
  Star,
  VolumeX,
  Layers,
  ShieldCheck,
  X,
  Check,
  Search,
} from "lucide-react";
import { Clock3DRenderer } from "@/components/Clock3DRenderer";
import { StorefrontShell, type BlockRecord } from "@/components/StorefrontShell";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/currency";

export interface VariantDTO {
  id: string;
  finishName: string;
  colorHex: string;
  size: string;
  priceDelta: number;
  stock: number;
  sku: string;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  salePrice: number | null;
  stock: number;
  status: string;
  featured: boolean;
  clockStylePreset: string;
  specs: {
    movement?: string;
    depth?: string;
    material?: string;
    warranty?: string;
  };
  category: {
    id: string;
    name: string;
    slug: string;
  };
  variants: VariantDTO[];
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  tagline: string;
  featured: boolean;
  sortOrder: number;
  _count?: { products: number };
}

export interface ReviewDTO {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  roomStyle: string;
  verified: boolean;
  product: { name: string; slug: string };
}

interface HomeClientProps {
  blocks: BlockRecord[];
  categories: CategoryDTO[];
  products: ProductDTO[];
  reviews: ReviewDTO[];
  settings: Record<string, string>;
}

const WALL_TEXTURES = [
  { id: "warm_plaster", name: "Warm Plaster", cls: "wall-warm-plaster", dark: false },
  { id: "dark_concrete", name: "Charcoal Concrete", cls: "wall-dark-concrete", dark: true },
  { id: "fluted_oak", name: "Fluted Oak Wood", cls: "wall-fluted-oak", dark: true },
  { id: "white_marble", name: "White Marble", cls: "wall-white-marble", dark: false },
];

export function HomeClient({
  blocks,
  categories,
  products,
  reviews,
  settings,
}: HomeClientProps) {
  const { addToCart, toggleWishlist, wishlist, currency } = useStore();

  // Catalog Filters
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedFinish, setSelectedFinish] = useState("all");
  const [maxPriceFilter, setMaxPriceFilter] = useState(800);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("featured");

  // Per-card active variant index
  const [cardVariantIdx, setCardVariantIdx] = useState<Record<string, number>>({});
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [quickViewVariantIdx, setQuickViewVariantIdx] = useState(0);

  // Interactive Wall Studio state
  const [studioProductIdx, setStudioProductIdx] = useState(0);
  const [studioWall, setStudioWall] = useState("warm_plaster");
  const [studioSize, setStudioSize] = useState<"40cm" | "60cm" | "80cm">("60cm");
  const [studioFinishHex, setStudioFinishHex] = useState<string | null>(null);

  const announcementBlock = blocks.find((b) => b.blockKey === "announcement_bar");
  const orderedSections = blocks.filter((b) => b.blockKey !== "announcement_bar" && b.visible);

  const allFinishes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.variants.forEach((v) => set.add(v.finishName)));
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const list = products.filter((p) => {
      if (selectedCategory !== "all" && p.category.slug !== selectedCategory) return false;
      const basePrice = p.salePrice ?? p.price;
      if (basePrice > maxPriceFilter) return false;
      if (selectedFinish !== "all") {
        if (!p.variants.some((v) => v.finishName === selectedFinish)) return false;
      }
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.shortDescription.toLowerCase().includes(q) &&
          !p.category.name.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const pa = a.salePrice ?? a.price;
      const pb = b.salePrice ?? b.price;
      if (sortBy === "price_asc") return pa - pb;
      if (sortBy === "price_desc") return pb - pa;
      if (sortBy === "newest") return b.id.localeCompare(a.id);
      return Number(b.featured) - Number(a.featured);
    });
  }, [products, selectedCategory, selectedFinish, maxPriceFilter, searchTerm, sortBy]);

  const studioProduct = products[studioProductIdx] || products[0];
  const currentWallObj = WALL_TEXTURES.find((w) => w.id === studioWall) || WALL_TEXTURES[0];
  const studioScalePx = studioSize === "40cm" ? 190 : studioSize === "60cm" ? 255 : 315;

  const renderSection = (block: BlockRecord) => {
    const c = block.content || {};

    switch (block.blockKey) {
      case "hero_section":
        return (
          <section
            key={block.id}
            className="relative bg-obsidian text-white overflow-hidden border-b border-white/10"
          >
            {/* Subtle radial gallery light */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 72% 45%, rgba(201,164,106,0.16) 0%, rgba(11,11,13,0) 58%)",
              }}
            />
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="lg:col-span-7 space-y-6"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold/30 bg-gold/10 text-gold text-[11px] tracking-[0.22em] uppercase font-medium">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{c.eyebrow || "ARCHITECTURAL HOROLOGY · 2026 COLLECTION"}</span>
                </div>

                <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-medium leading-[1.05] tracking-tight text-white">
                  {c.headline || "Sculpting Time in Three Dimensions."}
                </h1>

                <p className="text-base sm:text-lg text-white/70 max-w-xl leading-relaxed">
                  {c.subheadline ||
                    "Precision-milled metal, hand-brushed champagne brass, and acoustic walnut timepieces engineered with whisper-quiet sweep movements."}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#catalog"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold text-obsidian font-semibold text-sm hover:bg-gold-light transition-all shadow-lg shadow-gold/15"
                  >
                    <span>{c.primaryCta || "Explore Collection"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#wall-studio"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-white/25 text-white text-sm font-medium hover:border-gold hover:text-gold transition-all"
                  >
                    <span>{c.secondaryCta || "Preview on Your Wall"}</span>
                  </a>
                </div>

                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10 max-w-lg">
                  <div>
                    <p className="font-serif text-2xl text-gold">&lt; 12 dB</p>
                    <p className="text-xs text-white/50 mt-0.5">Silent Sweep Movement</p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl text-gold">38–50 mm</p>
                    <p className="text-xs text-white/50 mt-0.5">3D Wall Projection</p>
                  </div>
                  <div>
                    <p className="font-serif text-2xl text-gold">5 Years</p>
                    <p className="text-xs text-white/50 mt-0.5">Atelier Warranty</p>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                className="lg:col-span-5 flex flex-col items-center justify-center"
              >
                <div className="relative p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-white/[0.04] to-transparent border border-white/10">
                  <Clock3DRenderer
                    preset={c.featuredPreset || "minimalist_ring"}
                    finishHex="#18181B"
                    accentHex="#C9A46A"
                    sizePx={320}
                    interactiveTilt
                    darkSurface
                  />
                  <div className="mt-4 text-center">
                    <p className="text-[11px] uppercase tracking-[0.25em] text-gold">
                      Interactive 3D Tilt · Move Cursor
                    </p>
                    <p className="text-xs text-white/50 mt-1">
                      Synced live to your local horological time
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        );

      case "featured_collections":
        return (
          <section key={block.id} id="collections" className="py-20 bg-alabaster">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-gold-dark font-semibold">
                    {c.eyebrow || "THE ATELIER SERIES"}
                  </p>
                  <h2 className="font-serif text-3xl sm:text-5xl font-medium text-ink mt-2">
                    {c.headline || "Four Architectural Disciplines"}
                  </h2>
                </div>
                <p className="text-sm text-muted max-w-md">
                  {c.subheadline || "Each collection explores shadow, elevation, and tactile materiality."}
                </p>
              </div>

              {/* Asymmetric 4-Card Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {categories.slice(0, 4).map((cat, idx) => {
                  const colSpan =
                    idx === 0 || idx === 3 ? "md:col-span-7" : "md:col-span-5";
                  const isDark = idx === 0 || idx === 3;
                  const preset =
                    cat.slug === "aurelia-brass"
                      ? "sunburst_brass"
                      : cat.slug === "nordic-sculpt"
                        ? "fluted_walnut"
                        : cat.slug === "lumina-acrylic"
                          ? "led_halo"
                          : "minimalist_ring";
                  const hex =
                    cat.slug === "aurelia-brass"
                      ? "#C9A46A"
                      : cat.slug === "nordic-sculpt"
                        ? "#5C3D2E"
                        : "#18181B";

                  return (
                    <motion.div
                      key={cat.id}
                      whileHover={{ y: -4 }}
                      onClick={() => {
                        setSelectedCategory(cat.slug);
                        document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`${colSpan} cursor-pointer group rounded-3xl p-8 border transition-all flex flex-col sm:flex-row items-center justify-between gap-6 ${
                        isDark
                          ? "bg-obsidian text-white border-white/10 hover:border-gold/50"
                          : "bg-white text-ink border-black/10 hover:border-gold"
                      }`}
                    >
                      <div className="space-y-3 flex-1">
                        <span className="text-[10px] uppercase tracking-[0.22em] text-gold font-semibold">
                          Collection 0{idx + 1} · {cat._count?.products ?? 0} Editions
                        </span>
                        <h3 className="font-serif text-3xl font-medium">{cat.name}</h3>
                        <p className={`text-xs font-medium ${isDark ? "text-gold-light" : "text-gold-dark"}`}>
                          {cat.tagline}
                        </p>
                        <p className={`text-xs leading-relaxed ${isDark ? "text-white/60" : "text-muted"}`}>
                          {cat.description}
                        </p>
                        <div className="pt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider group-hover:text-gold transition-colors">
                          <span>Filter Collection</span>
                          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                      <div className="shrink-0">
                        <Clock3DRenderer
                          preset={preset}
                          finishHex={hex}
                          sizePx={160}
                          darkSurface={isDark}
                        />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </section>
        );

      case "catalog_section":
        return (
          <section key={block.id} id="catalog" className="py-20 bg-white border-y border-black/5">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-gold-dark font-semibold">
                    {c.eyebrow || "CURATED OBJECTS"}
                  </p>
                  <h2 className="font-serif text-3xl sm:text-5xl font-medium text-ink mt-2">
                    {c.headline || "Signature 3D Wall Clocks"}
                  </h2>
                </div>
                <p className="text-sm text-muted max-w-md">
                  {c.subheadline || "Switch finishes live, inspect proportions, and curate your interior."}
                </p>
              </div>

              {/* Filter Toolbar */}
              <div className="bg-alabaster rounded-2xl p-4 sm:p-5 border border-black/10 mb-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-center">
                <div className="relative">
                  <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search clocks..."
                    className="w-full bg-white border border-black/10 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-gold"
                  />
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-white border border-black/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-gold"
                >
                  <option value="all">All Collections</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedFinish}
                  onChange={(e) => setSelectedFinish(e.target.value)}
                  className="bg-white border border-black/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-gold"
                >
                  <option value="all">All Finishes</option>
                  {allFinishes.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2 bg-white border border-black/10 rounded-xl px-3 py-1.5">
                  <span className="text-[11px] text-muted whitespace-nowrap">
                    Max {formatPrice(maxPriceFilter, currency)}
                  </span>
                  <input
                    type="range"
                    min={300}
                    max={800}
                    step={25}
                    value={maxPriceFilter}
                    onChange={(e) => setMaxPriceFilter(Number(e.target.value))}
                    className="w-full accent-gold-dark"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-black/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-gold"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="newest">Newest Editions</option>
                </select>
              </div>

              {/* Product Grid */}
              {filteredProducts.length === 0 ? (
                <div className="text-center py-16 bg-alabaster rounded-3xl border border-black/10">
                  <p className="font-serif text-2xl text-ink">No clocks match those criteria</p>
                  <button
                    onClick={() => {
                      setSelectedCategory("all");
                      setSelectedFinish("all");
                      setMaxPriceFilter(800);
                      setSearchTerm("");
                    }}
                    className="mt-4 px-5 py-2 rounded-full bg-obsidian text-white text-xs font-medium"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                  {filteredProducts.map((product) => {
                    const activeIdx = cardVariantIdx[product.id] ?? 0;
                    const activeVariant = product.variants[activeIdx] || product.variants[0];
                    const basePrice = product.salePrice ?? product.price;
                    const finalPrice = basePrice + (activeVariant?.priceDelta || 0);
                    const isWished = wishlist.includes(product.id);

                    return (
                      <motion.div
                        key={product.id}
                        whileHover={{ y: -6 }}
                        className="group rounded-3xl bg-alabaster/70 border border-black/10 hover:border-gold transition-all overflow-hidden flex flex-col"
                      >
                        {/* Clock Stage */}
                        <div className="relative p-7 bg-gradient-to-b from-white to-alabaster flex items-center justify-center min-h-[270px]">
                          <div className="absolute top-4 left-4 flex items-center gap-1.5">
                            {product.salePrice && (
                              <span className="px-2.5 py-0.5 rounded-full bg-obsidian text-gold text-[10px] font-semibold uppercase tracking-wider">
                                Atelier Offer
                              </span>
                            )}
                            {product.featured && (
                              <span className="px-2.5 py-0.5 rounded-full bg-gold/20 text-gold-dark text-[10px] font-semibold uppercase tracking-wider">
                                Signature
                              </span>
                            )}
                          </div>

                          <div className="absolute top-4 right-4 flex flex-col gap-2 z-10">
                            <button
                              onClick={() => toggleWishlist(product.id)}
                              className={`p-2 rounded-full border transition-colors ${
                                isWished
                                  ? "bg-obsidian text-gold border-obsidian"
                                  : "bg-white/90 text-ink/70 border-black/10 hover:text-obsidian"
                              }`}
                              aria-label="Toggle Wishlist"
                            >
                              <Heart className={`w-4 h-4 ${isWished ? "fill-current" : ""}`} />
                            </button>
                            <button
                              onClick={() => {
                                setQuickViewProduct(product);
                                setQuickViewVariantIdx(activeIdx);
                              }}
                              className="p-2 rounded-full bg-white/90 text-ink/70 border border-black/10 hover:text-obsidian transition-colors"
                              aria-label="Quick View"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>

                          <Link href={`/product/${product.slug}`} className="block">
                            <Clock3DRenderer
                              preset={product.clockStylePreset}
                              finishHex={activeVariant?.colorHex || "#18181B"}
                              sizePx={205}
                              interactiveTilt
                            />
                          </Link>
                        </div>

                        {/* Card Details */}
                        <div className="p-6 flex-1 flex flex-col justify-between gap-4 bg-white border-t border-black/5">
                          <div>
                            <div className="flex items-center justify-between text-[11px] text-muted uppercase tracking-wider">
                              <span>{product.category.name}</span>
                              <span>{activeVariant?.size || "60cm"}</span>
                            </div>
                            <Link
                              href={`/product/${product.slug}`}
                              className="block font-serif text-2xl font-medium text-ink hover:text-gold-dark transition-colors mt-1"
                            >
                              {product.name}
                            </Link>
                            <p className="text-xs text-muted mt-1.5 line-clamp-2">
                              {product.shortDescription}
                            </p>
                          </div>

                          {/* Live Finish Swatches */}
                          {product.variants.length > 0 && (
                            <div className="flex items-center justify-between pt-1">
                              <div className="flex items-center gap-2">
                                {product.variants.map((v, idx) => (
                                  <button
                                    key={v.id}
                                    onClick={() =>
                                      setCardVariantIdx((prev) => ({ ...prev, [product.id]: idx }))
                                    }
                                    title={`${v.finishName} (${v.size})`}
                                    className={`w-5 h-5 rounded-full border transition-transform ${
                                      idx === activeIdx
                                        ? "scale-110 ring-2 ring-gold ring-offset-2 border-obsidian"
                                        : "border-black/20 hover:scale-105"
                                    }`}
                                    style={{ backgroundColor: v.colorHex }}
                                  />
                                ))}
                              </div>
                              <span className="text-[11px] text-muted">
                                {activeVariant?.finishName}
                              </span>
                            </div>
                          )}

                          {/* Price & Add to Cart */}
                          <div className="flex items-center justify-between pt-3 border-t border-black/5">
                            <div>
                              <span className="text-lg font-semibold text-ink">
                                {formatPrice(finalPrice, currency)}
                              </span>
                              {product.salePrice && (
                                <span className="text-xs text-muted line-through ml-2">
                                  {formatPrice(product.price + (activeVariant?.priceDelta || 0), currency)}
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() =>
                                addToCart({
                                  productId: product.id,
                                  slug: product.slug,
                                  name: product.name,
                                  clockStylePreset: product.clockStylePreset,
                                  finishName: activeVariant?.finishName || "Signature",
                                  colorHex: activeVariant?.colorHex || "#18181B",
                                  size: activeVariant?.size || "60cm",
                                  variantId: activeVariant?.id || null,
                                  unitPrice: finalPrice,
                                  quantity: 1,
                                })
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-obsidian text-white text-xs font-medium hover:bg-gold hover:text-obsidian transition-colors"
                            >
                              <ShoppingBag className="w-3.5 h-3.5" />
                              <span>Add</span>
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        );

      case "wall_visualizer_banner":
        return studioProduct ? (
          <section key={block.id} id="wall-studio" className="py-20 bg-alabaster">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <p className="text-xs uppercase tracking-[0.25em] text-gold-dark font-semibold">
                  {c.eyebrow || "LIVE STUDIO CONFIGURATOR"}
                </p>
                <h2 className="font-serif text-3xl sm:text-5xl font-medium text-ink mt-2">
                  {c.headline || "Preview Every Shadow on Your Wall."}
                </h2>
                <p className="text-sm text-muted mt-3">
                  {c.subheadline ||
                    "Test scale, finish, and wall materiality against Warm Plaster, Charcoal Concrete, Fluted Oak, and Carrara Marble in real time."}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                {/* Wall Stage */}
                <div
                  className={`lg:col-span-7 rounded-3xl min-h-[430px] relative flex flex-col items-center justify-center p-8 border border-black/10 shadow-inner transition-all duration-500 overflow-hidden ${currentWallObj.cls}`}
                >
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-white text-[11px] font-medium">
                    {currentWallObj.name} · {studioSize} Proportion
                  </div>

                  <Clock3DRenderer
                    preset={studioProduct.clockStylePreset}
                    finishHex={
                      studioFinishHex ||
                      studioProduct.variants[0]?.colorHex ||
                      "#18181B"
                    }
                    sizePx={studioScalePx}
                    interactiveTilt
                    darkSurface={currentWallObj.dark}
                  />

                  {/* Architectural Console Scale Reference */}
                  <div
                    className={`mt-6 w-64 h-3 rounded-full opacity-40 blur-[1px] ${
                      currentWallObj.dark ? "bg-black" : "bg-stone-700"
                    }`}
                  />
                </div>

                {/* Controls Panel */}
                <div className="lg:col-span-5 bg-white rounded-3xl p-7 border border-black/10 flex flex-col justify-between gap-6">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                        1. Select Timepiece
                      </label>
                      <select
                        value={studioProductIdx}
                        onChange={(e) => {
                          setStudioProductIdx(Number(e.target.value));
                          setStudioFinishHex(null);
                        }}
                        className="w-full border border-black/15 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-gold"
                      >
                        {products.map((p, idx) => (
                          <option key={p.id} value={idx}>
                            {p.name} — {formatPrice(p.salePrice ?? p.price, currency)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                        2. Wall Materiality
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        {WALL_TEXTURES.map((w) => (
                          <button
                            key={w.id}
                            onClick={() => setStudioWall(w.id)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-left flex items-center justify-between transition-all ${
                              studioWall === w.id
                                ? "border-obsidian bg-obsidian text-white"
                                : "border-black/15 hover:border-black/40"
                            }`}
                          >
                            <span>{w.name}</span>
                            {studioWall === w.id && <Check className="w-3.5 h-3.5 text-gold" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                        3. Architectural Diameter
                      </label>
                      <div className="grid grid-cols-3 gap-2.5">
                        {(["40cm", "60cm", "80cm"] as const).map((sz) => (
                          <button
                            key={sz}
                            onClick={() => setStudioSize(sz)}
                            className={`py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                              studioSize === sz
                                ? "border-gold bg-gold/15 text-ink"
                                : "border-black/15 text-muted hover:text-ink"
                            }`}
                          >
                            {sz}
                          </button>
                        ))}
                      </div>
                    </div>

                    {studioProduct.variants.length > 0 && (
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                          4. Finish Sample
                        </label>
                        <div className="flex flex-wrap gap-2.5">
                          {studioProduct.variants.map((v) => {
                            const activeHex =
                              studioFinishHex || studioProduct.variants[0]?.colorHex;
                            return (
                              <button
                                key={v.id}
                                onClick={() => setStudioFinishHex(v.colorHex)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
                                  activeHex === v.colorHex
                                    ? "border-obsidian bg-alabaster font-semibold"
                                    : "border-black/15"
                                }`}
                              >
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/20"
                                  style={{ backgroundColor: v.colorHex }}
                                />
                                <span>{v.finishName}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/product/${studioProduct.slug}`}
                    className="w-full py-3.5 rounded-xl bg-obsidian text-white text-sm font-medium hover:bg-gold hover:text-obsidian transition-colors flex items-center justify-center gap-2"
                  >
                    <span>{c.ctaLabel || "Open Full Product Studio"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        ) : null;

      case "craftsmanship_section":
        return (
          <section key={block.id} id="craftsmanship" className="py-20 bg-obsidian text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
              {/* Split Craftsmanship Showcase */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-6 space-y-6">
                  <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold">
                    {c.eyebrow || "ZERO-DECIBEL PRECISION"}
                  </p>
                  <h2 className="font-serif text-3xl sm:text-5xl font-medium leading-tight">
                    {c.headline || "Engineered for Silence. Sculpted for Light."}
                  </h2>
                  <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                    {c.subheadline ||
                      "Every Velora timepiece combines a <15dB continuous sweep quartz caliber with CNC-chamfered contours and a 5-year international warranty."}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
                    <div className="p-4 rounded-2xl bg-surfaceDark border border-white/10">
                      <VolumeX className="w-5 h-5 text-gold mb-2" />
                      <p className="font-serif text-2xl text-white">{c.statOneValue || "< 12 dB"}</p>
                      <p className="text-xs text-white/50">{c.statOneLabel || "Acoustic Rating"}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-surfaceDark border border-white/10">
                      <Layers className="w-5 h-5 text-gold mb-2" />
                      <p className="font-serif text-2xl text-white">{c.statTwoValue || "38–50 mm"}</p>
                      <p className="text-xs text-white/50">{c.statTwoLabel || "Wall Projection"}</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-surfaceDark border border-white/10">
                      <ShieldCheck className="w-5 h-5 text-gold mb-2" />
                      <p className="font-serif text-2xl text-white">{c.statThreeValue || "5 Years"}</p>
                      <p className="text-xs text-white/50">{c.statThreeLabel || "Warranty Coverage"}</p>
                    </div>
                  </div>
                </div>

                {/* Reviews Carousel Grid */}
                <div className="lg:col-span-6 space-y-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-white/50">
                    Verified Collector Residences
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {reviews.slice(0, 4).map((rev) => (
                      <div
                        key={rev.id}
                        className="p-5 rounded-2xl bg-surfaceDark border border-white/10 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-1 text-gold mb-2.5">
                            {Array.from({ length: rev.rating }).map((_, idx) => (
                              <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                            ))}
                          </div>
                          <p className="text-xs text-white/80 leading-relaxed">“{rev.comment}”</p>
                        </div>
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                          <div>
                            <p className="font-semibold text-white">{rev.authorName}</p>
                            <p className="text-white/40">{rev.roomStyle}</p>
                          </div>
                          <Link
                            href={`/product/${rev.product.slug}`}
                            className="text-gold hover:underline truncate max-w-[110px]"
                          >
                            {rev.product.name}
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <StorefrontShell announcementBlock={announcementBlock} settings={settings}>
      {orderedSections.map((block) => renderSection(block))}

      {/* Quick View Modal */}
      <AnimatePresence>
        {quickViewProduct && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setQuickViewProduct(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white text-ink rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
            >
              <div className="bg-alabaster p-8 flex items-center justify-center relative">
                <Clock3DRenderer
                  preset={quickViewProduct.clockStylePreset}
                  finishHex={
                    quickViewProduct.variants[quickViewVariantIdx]?.colorHex || "#18181B"
                  }
                  sizePx={230}
                  interactiveTilt
                />
              </div>
              <div className="p-7 flex flex-col justify-between gap-4 relative">
                <button
                  onClick={() => setQuickViewProduct(null)}
                  className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5"
                >
                  <X className="w-5 h-5" />
                </button>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-gold-dark font-semibold">
                    {quickViewProduct.category.name}
                  </p>
                  <h3 className="font-serif text-3xl font-medium mt-1">{quickViewProduct.name}</h3>
                  <p className="text-xl font-semibold mt-2">
                    {formatPrice(
                      (quickViewProduct.salePrice ?? quickViewProduct.price) +
                        (quickViewProduct.variants[quickViewVariantIdx]?.priceDelta || 0),
                      currency
                    )}
                  </p>
                  <p className="text-xs text-muted mt-3 leading-relaxed">
                    {quickViewProduct.description}
                  </p>

                  {quickViewProduct.variants.length > 0 && (
                    <div className="mt-4">
                      <p className="text-xs font-semibold mb-2">Configuration</p>
                      <div className="flex flex-wrap gap-2">
                        {quickViewProduct.variants.map((v, idx) => (
                          <button
                            key={v.id}
                            onClick={() => setQuickViewVariantIdx(idx)}
                            className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 ${
                              idx === quickViewVariantIdx
                                ? "border-obsidian bg-obsidian text-white"
                                : "border-black/15"
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-white/30"
                              style={{ backgroundColor: v.colorHex }}
                            />
                            <span>
                              {v.finishName} · {v.size}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-2.5 pt-4">
                  <button
                    onClick={() => {
                      const v = quickViewProduct.variants[quickViewVariantIdx];
                      const price =
                        (quickViewProduct.salePrice ?? quickViewProduct.price) +
                        (v?.priceDelta || 0);
                      addToCart({
                        productId: quickViewProduct.id,
                        slug: quickViewProduct.slug,
                        name: quickViewProduct.name,
                        clockStylePreset: quickViewProduct.clockStylePreset,
                        finishName: v?.finishName || "Signature",
                        colorHex: v?.colorHex || "#18181B",
                        size: v?.size || "60cm",
                        variantId: v?.id || null,
                        unitPrice: price,
                        quantity: 1,
                      });
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 py-3 rounded-xl bg-obsidian text-white text-xs font-semibold hover:bg-gold hover:text-obsidian transition-colors"
                  >
                    Add to Bag
                  </button>
                  <Link
                    href={`/product/${quickViewProduct.slug}`}
                    className="px-4 py-3 rounded-xl border border-black/15 text-xs font-semibold hover:border-obsidian"
                  >
                    Full Studio
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </StorefrontShell>
  );
}
