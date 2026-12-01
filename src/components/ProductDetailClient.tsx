"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  VolumeX,
  Wrench,
  Ruler,
  CheckCircle2,
} from "lucide-react";
import { Clock3DRenderer } from "@/components/Clock3DRenderer";
import { StorefrontShell, type BlockRecord } from "@/components/StorefrontShell";
import type { ProductDTO } from "@/components/HomeClient";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/currency";

interface ProductReview {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  roomStyle: string;
  verified: boolean;
  createdAt: string;
}

interface ProductDetailClientProps {
  product: ProductDTO;
  reviews: ProductReview[];
  announcementBlock?: BlockRecord;
  settings: Record<string, string>;
}

const WALLS = [
  { id: "warm_plaster", label: "Warm Plaster", cls: "wall-warm-plaster", dark: false },
  { id: "dark_concrete", label: "Charcoal Concrete", cls: "wall-dark-concrete", dark: true },
  { id: "fluted_oak", label: "Fluted Oak Wood", cls: "wall-fluted-oak", dark: true },
  { id: "white_marble", label: "White Marble", cls: "wall-white-marble", dark: false },
];

export function ProductDetailClient({
  product,
  reviews,
  announcementBlock,
  settings,
}: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, wishlist, currency } = useStore();

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product.variants[0]?.id || ""
  );
  const [wallId, setWallId] = useState("warm_plaster");
  const [previewSizeOverride, setPreviewSizeOverride] = useState<"40cm" | "60cm" | "80cm" | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<"dimensions" | "movement" | "mounting" | "warranty">(
    "dimensions"
  );

  // Review Form
  const [revName, setRevName] = useState("");
  const [revRoom, setRevRoom] = useState("Minimalist Living Room");
  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revMessage, setRevMessage] = useState("");

  const activeVariant = useMemo(
    () => product.variants.find((v) => v.id === selectedVariantId) || product.variants[0],
    [product.variants, selectedVariantId]
  );

  const effectiveSize = (previewSizeOverride || activeVariant?.size || "60cm") as
    | "40cm"
    | "60cm"
    | "80cm";
  const clockPx = effectiveSize === "40cm" ? 210 : effectiveSize === "60cm" ? 275 : 340;
  const currentWall = WALLS.find((w) => w.id === wallId) || WALLS[0];

  const basePrice = product.salePrice ?? product.price;
  const finalPrice = basePrice + (activeVariant?.priceDelta || 0);
  const availableStock = activeVariant ? activeVariant.stock : product.stock;
  const isWished = wishlist.includes(product.id);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevSubmitting(true);
    setRevMessage("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          authorName: revName,
          roomStyle: revRoom,
          rating: revRating,
          comment: revComment,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRevMessage(data.message || "Review submitted for moderation.");
        setRevName("");
        setRevComment("");
      } else {
        setRevMessage(data.error || "Could not submit review.");
      }
    } catch {
      setRevMessage("Network error submitting review.");
    } finally {
      setRevSubmitting(false);
    }
  };

  return (
    <StorefrontShell announcementBlock={announcementBlock} settings={settings}>
      <div className="bg-alabaster min-h-screen py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Breadcrumb */}
          <div className="flex items-center justify-between text-xs text-muted">
            <Link href="/#catalog" className="inline-flex items-center gap-1.5 hover:text-ink">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Collection</span>
            </Link>
            <span>
              {product.category.name} / <strong className="text-ink">{product.name}</strong>
            </span>
          </div>

          {/* Main Product & Wall Studio Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left: Interactive "Preview on Your Wall" Studio */}
            <div className="lg:col-span-7 space-y-4">
              <div
                className={`rounded-3xl min-h-[470px] sm:min-h-[540px] relative flex flex-col items-center justify-center p-8 border border-black/10 shadow-lg transition-all duration-500 overflow-hidden ${currentWall.cls}`}
              >
                <div className="absolute top-5 left-5 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md text-white text-xs font-medium">
                  Wall Preview: {currentWall.label} · {effectiveSize}
                </div>

                <Clock3DRenderer
                  preset={product.clockStylePreset}
                  finishHex={activeVariant?.colorHex || "#18181B"}
                  sizePx={clockPx}
                  interactiveTilt
                  darkSurface={currentWall.dark}
                />

                <p
                  className={`mt-6 text-[11px] uppercase tracking-[0.22em] ${
                    currentWall.dark ? "text-white/60" : "text-ink/50"
                  }`}
                >
                  Move cursor across timepiece to inspect 3D shadow depth
                </p>
              </div>

              {/* Wall Texture Switcher */}
              <div className="bg-white rounded-2xl p-4 border border-black/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                  Switch Architectural Wall Texture
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {WALLS.map((w) => (
                    <button
                      key={w.id}
                      onClick={() => setWallId(w.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-all ${
                        wallId === w.id
                          ? "border-obsidian bg-obsidian text-white"
                          : "border-black/10 hover:border-black/30"
                      }`}
                    >
                      <span>{w.label}</span>
                      {wallId === w.id && <Check className="w-3.5 h-3.5 text-gold" />}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Configuration, Pricing & Specs */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-7 sm:p-8 border border-black/10 space-y-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-[0.22em] text-gold-dark font-semibold">
                    {product.category.name}
                  </span>
                  <span className="text-xs text-muted">SKU: {activeVariant?.sku || product.sku}</span>
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl font-medium text-ink mt-2">
                  {product.name}
                </h1>
                <div className="flex items-baseline gap-3 mt-3">
                  <span className="text-3xl font-semibold text-ink">
                    {formatPrice(finalPrice, currency)}
                  </span>
                  {product.salePrice && (
                    <span className="text-base text-muted line-through">
                      {formatPrice(product.price + (activeVariant?.priceDelta || 0), currency)}
                    </span>
                  )}
                  <span
                    className={`ml-auto text-xs font-medium px-2.5 py-0.5 rounded-full ${
                      availableStock > 0
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {availableStock > 0 ? `${availableStock} In Stock` : "Out of Stock"}
                  </span>
                </div>
                <p className="text-sm text-muted mt-4 leading-relaxed">{product.description}</p>
              </div>

              {/* Variant Selector */}
              {product.variants.length > 0 && (
                <div className="space-y-3 pt-2 border-t border-black/10">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                    Select Finish & Edition
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {product.variants.map((v) => {
                      const isSelected = v.id === activeVariant?.id;
                      const variantPrice = basePrice + v.priceDelta;
                      return (
                        <button
                          key={v.id}
                          onClick={() => {
                            setSelectedVariantId(v.id);
                            setPreviewSizeOverride(null);
                          }}
                          className={`p-3 rounded-xl border flex items-center justify-between text-left transition-all ${
                            isSelected
                              ? "border-obsidian bg-alabaster ring-1 ring-obsidian"
                              : "border-black/10 hover:border-black/30"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className="w-5 h-5 rounded-full border border-black/20 shrink-0"
                              style={{ backgroundColor: v.colorHex }}
                            />
                            <div>
                              <p className="text-xs font-semibold text-ink">
                                {v.finishName} · {v.size}
                              </p>
                              <p className="text-[11px] text-muted">{v.stock} available</p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold">
                            {formatPrice(variantPrice, currency)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Scale Comparison Buttons */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                  Scale Preview on Wall
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["40cm", "60cm", "80cm"] as const).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setPreviewSizeOverride(sz)}
                      className={`py-2 rounded-xl border text-xs font-semibold transition-colors ${
                        effectiveSize === sz
                          ? "border-gold bg-gold/15 text-ink"
                          : "border-black/10 text-muted hover:text-ink"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <button
                  disabled={availableStock <= 0}
                  onClick={() =>
                    addToCart({
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      clockStylePreset: product.clockStylePreset,
                      finishName: activeVariant?.finishName || "Signature",
                      colorHex: activeVariant?.colorHex || "#18181B",
                      size: activeVariant?.size || effectiveSize,
                      variantId: activeVariant?.id || null,
                      unitPrice: finalPrice,
                      quantity: 1,
                    })
                  }
                  className="flex-1 py-3.5 rounded-xl bg-obsidian text-white text-sm font-medium hover:bg-gold hover:text-obsidian transition-colors flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{availableStock > 0 ? "Add to Bag" : "Sold Out"}</span>
                </button>
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`px-4 rounded-xl border transition-colors ${
                    isWished
                      ? "bg-obsidian text-gold border-obsidian"
                      : "border-black/15 text-ink hover:border-obsidian"
                  }`}
                  aria-label="Wishlist"
                >
                  <Heart className={`w-4 h-4 ${isWished ? "fill-current" : ""}`} />
                </button>
              </div>

              {/* Architectural Specs Tabs */}
              <div className="pt-4 border-t border-black/10">
                <div className="flex gap-2 overflow-x-auto pb-2 border-b border-black/10 text-xs">
                  {[
                    { id: "dimensions", label: "Dimensions", icon: Ruler },
                    { id: "movement", label: "Movement", icon: VolumeX },
                    { id: "mounting", label: "Mounting Kit", icon: Wrench },
                    { id: "warranty", label: "Warranty", icon: ShieldCheck },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors ${
                          activeTab === tab.id
                            ? "bg-obsidian text-white"
                            : "text-muted hover:text-ink"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="pt-3 text-xs text-muted leading-relaxed">
                  {activeTab === "dimensions" && (
                    <p>
                      <strong className="text-ink">Projection & Scale:</strong>{" "}
                      {product.specs?.depth || "38mm Floating Projection"} · Material:{" "}
                      {product.specs?.material || "CNC Anodized Aluminum & Brass"}.
                    </p>
                  )}
                  {activeTab === "movement" && (
                    <p>
                      <strong className="text-ink">Caliber:</strong>{" "}
                      {product.specs?.movement || "Ultra-Silent Sweep (<15dB)"}. Engineered with a continuous non-ticking second hand powered by a single AA lithium cell.
                    </p>
                  )}
                  {activeTab === "mounting" && (
                    <p>
                      <strong className="text-ink">Concealed Gallery Mount:</strong> Ships with a laser-printed 1:1 wall drilling template, solid brass French cleat standoffs, and drywall/masonry anchors.
                    </p>
                  )}
                  {activeTab === "warranty" && (
                    <p>
                      <strong className="text-ink">Coverage:</strong>{" "}
                      {product.specs?.warranty || "5-Year International Horology Warranty"} covering movement calibration, LED halo drivers, and finish integrity.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Verified Customer Reviews & Submission Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-black/10">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-gold-dark font-semibold">
                  Collector Feedback
                </p>
                <h2 className="font-serif text-3xl font-medium mt-1">
                  Verified Reviews ({reviews.length})
                </h2>
              </div>
              {reviews.length === 0 ? (
                <p className="text-sm text-muted bg-white p-6 rounded-2xl border border-black/10">
                  Be the first collector to review the {product.name}.
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="bg-white p-5 rounded-2xl border border-black/10">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-1 text-gold-dark">
                          {Array.from({ length: r.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                        {r.verified && (
                          <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified Collector
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-ink leading-relaxed">“{r.comment}”</p>
                      <p className="text-xs text-muted mt-3">
                        <strong className="text-ink">{r.authorName}</strong> · {r.roomStyle}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white p-7 rounded-3xl border border-black/10">
              <h3 className="font-serif text-2xl font-medium mb-1">Share Your Installation</h3>
              <p className="text-xs text-muted mb-5">
                Reviews enter concierge moderation before appearing publicly.
              </p>
              <form onSubmit={handleReviewSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium mb-1">Your Name</label>
                  <input
                    required
                    type="text"
                    value={revName}
                    onChange={(e) => setRevName(e.target.value)}
                    placeholder="Soren H."
                    className="w-full border border-black/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Room Style</label>
                    <input
                      required
                      type="text"
                      value={revRoom}
                      onChange={(e) => setRevRoom(e.target.value)}
                      className="w-full border border-black/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Rating</label>
                    <select
                      value={revRating}
                      onChange={(e) => setRevRating(Number(e.target.value))}
                      className="w-full border border-black/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold"
                    >
                      <option value={5}>5 Stars</option>
                      <option value={4}>4 Stars</option>
                      <option value={3}>3 Stars</option>
                      <option value={2}>2 Stars</option>
                      <option value={1}>1 Star</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Review</label>
                  <textarea
                    required
                    rows={3}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="How does the shadow depth look in your interior?"
                    className="w-full border border-black/15 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-gold"
                  />
                </div>
                {revMessage && (
                  <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-2.5">
                    {revMessage}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={revSubmitting}
                  className="w-full py-3 rounded-xl bg-obsidian text-white text-xs font-semibold hover:bg-gold hover:text-obsidian transition-colors"
                >
                  {revSubmitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </StorefrontShell>
  );
}
