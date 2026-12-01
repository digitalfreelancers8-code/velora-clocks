"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShoppingBag,
  Heart,
  Search,
  X,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  Sparkles,
  Tag,
  CheckCircle2,
  LayoutDashboard,
  Sliders,
  ArrowUpRight,
  CreditCard,
  Banknote,
  LogOut,
  Menu,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice, type CurrencyCode } from "@/lib/currency";
import { Clock3DRenderer } from "@/components/Clock3DRenderer";

export interface BlockRecord {
  id: string;
  blockKey: string;
  title: string;
  visible: boolean;
  sortOrder: number;
  content: Record<string, string>;
}

interface SearchResult {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice: number | null;
  clockStylePreset: string;
  category?: { name: string };
}

interface AdminUser {
  userId: string;
  name: string;
  email: string;
  role: string;
}

interface StorefrontShellProps {
  children: React.ReactNode;
  announcementBlock?: BlockRecord;
  settings?: Record<string, string>;
}

export function StorefrontShell({
  children,
  announcementBlock,
  settings = {},
}: StorefrontShellProps) {
  const {
    cart,
    wishlist,
    currency,
    setCurrency,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
  } = useStore();

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Cart & Checkout states
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "shipping" | "success">("cart");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    shippingAddress: "",
    city: "",
    country: "United States",
    paymentMethod: "CARD" as "CARD" | "COD",
    notes: "",
  });
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string;
    total: number;
    customerEmail: string;
  } | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterDone, setNewsletterDone] = useState(false);

  const freeThreshold = Number(settings.free_shipping_threshold ?? 250);
  const flatShipping = Number(settings.flat_shipping_cost ?? 25);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.role === "ADMIN") setAdminUser(d.user);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const t = setTimeout(() => {
      fetch(`/api/products?search=${encodeURIComponent(searchQuery)}`)
        .then((r) => r.json())
        .then((d) => setSearchResults(d.products?.slice(0, 6) || []))
        .catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [searchQuery, searchOpen]);

  // Re-validate coupon if subtotal changes
  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const shippingCost = cart.length === 0 ? 0 : discountedSubtotal >= freeThreshold ? 0 : flatShipping;
  const orderTotal = discountedSubtotal + shippingCost;
  const freeShippingProgress = Math.min(100, (discountedSubtotal / freeThreshold) * 100);
  const remainingForFree = Math.max(0, freeThreshold - discountedSubtotal);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || "Invalid coupon");
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({ code: data.coupon.code, discount: data.coupon.discount });
        setCouponError("");
      }
    } catch {
      setCouponError("Could not verify promo code");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSubmitting(true);
    setOrderError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          couponCode: appliedCoupon?.code || null,
          items: cart.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            variantLabel: `${item.finishName} · ${item.size}`,
            quantity: item.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error || "Order submission failed");
      } else {
        setConfirmedOrder({
          orderNumber: data.order.orderNumber,
          total: data.order.total,
          customerEmail: data.order.customerEmail,
        });
        clearCart();
        setAppliedCoupon(null);
        setCouponInput("");
        setCheckoutStep("success");
      }
    } catch {
      setOrderError("Network error while placing order");
    } finally {
      setOrderSubmitting(false);
    }
  };

  const handleLogoutAdmin = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAdminUser(null);
  };

  const announcementVisible = announcementBlock ? announcementBlock.visible : true;
  const announcementText =
    announcementBlock?.content?.text ||
    "Complimentary Insured Express Shipping Over $250 · Use Code VELORA15 for 15% Off";
  const announcementBadge = announcementBlock?.content?.badge || "ATELIER EDITION";

  return (
    <div className="min-h-screen flex flex-col">
      {/* WordPress-Style Slim Frontend Admin Bar */}
      {adminUser && (
        <div className="bg-[#111215] text-[#E4E4E7] h-8 px-4 flex items-center justify-between text-xs border-b border-white/10 z-50 relative">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="flex items-center gap-1.5 font-medium text-gold hover:text-gold-light">
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Velora WP Admin</span>
            </Link>
            <Link href="/admin/appearance" className="hidden sm:flex items-center gap-1 hover:text-white transition-colors">
              <Sliders className="w-3 h-3" />
              <span>Customize Storefront</span>
            </Link>
            <Link href="/admin/products/new" className="hidden sm:flex items-center gap-1 hover:text-white transition-colors">
              <Plus className="w-3 h-3" />
              <span>New Clock</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-white/60 hidden md:inline">Signed in as {adminUser.name}</span>
            <button onClick={handleLogoutAdmin} className="flex items-center gap-1 hover:text-white">
              <LogOut className="w-3 h-3" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      )}

      {/* Announcement Bar */}
      {announcementVisible && (
        <div
          className="text-alabaster py-2 px-4 text-center text-xs tracking-wide border-b border-white/10"
          style={{ backgroundColor: announcementBlock?.content?.bgColor || "#151518" }}
        >
          <span
            className="inline-block px-2 py-0.5 mr-2 rounded-full text-[10px] font-semibold tracking-widest uppercase text-obsidian"
            style={{ backgroundColor: announcementBlock?.content?.accentColor || "#C9A46A" }}
          >
            {announcementBadge}
          </span>
          <span className="text-white/90">{announcementText}</span>
        </div>
      )}

      {/* Glassmorphic Sticky Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-obsidian/90 text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-white/80 hover:text-white"
              aria-label="Toggle Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-7 h-7 rounded-full border border-gold/70 flex items-center justify-center relative">
                <div className="w-1.5 h-1.5 rounded-full bg-gold" />
                <div className="absolute w-0.5 h-2.5 bg-gold top-1 origin-bottom rotate-45" />
              </div>
              <div>
                <span className="font-serif text-xl tracking-[0.22em] font-semibold text-white group-hover:text-gold transition-colors">
                  VELORA
                </span>
                <span className="hidden sm:block text-[9px] tracking-[0.3em] text-gold/80 uppercase -mt-1">
                  Horology
                </span>
              </div>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-7 text-xs tracking-[0.14em] uppercase text-white/80 whitespace-nowrap">
            <Link href="/#catalog" className="hover:text-gold transition-colors">
              Shop All
            </Link>
            <Link href="/#collections" className="hover:text-gold transition-colors">
              Collections
            </Link>
            <Link href="/#wall-studio" className="hover:text-gold transition-colors">
              Wall Visualizer
            </Link>
            <Link href="/#craftsmanship" className="hover:text-gold transition-colors">
              Craftsmanship
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setSearchOpen(true)}
              className="p-2 text-white/80 hover:text-gold transition-colors"
              aria-label="Search Clocks"
            >
              <Search className="w-4 h-4" />
            </button>

            <Link
              href="/#catalog"
              className="relative p-2 text-white/80 hover:text-gold transition-colors"
              aria-label="Wishlist"
              title={`${wishlist.length} saved clocks`}
            >
              <Heart className="w-4 h-4" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gold text-obsidian text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => {
                setCheckoutStep("cart");
                setCartOpen(true);
              }}
              className="relative flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-gold hover:text-obsidian transition-all text-xs font-medium"
              aria-label="Open Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="px-1.5 py-0.5 rounded-full bg-gold text-obsidian text-[10px] font-bold">
                {cartCount}
              </span>
            </button>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] text-white/50 hover:text-gold transition-colors border border-white/15 rounded-full px-2.5 py-1"
            >
              <span>Admin</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-white/10 bg-obsidian px-4 py-3 flex flex-col gap-3 text-xs uppercase tracking-widest">
            <Link href="/#catalog" onClick={() => setMobileMenuOpen(false)}>Shop All</Link>
            <Link href="/#collections" onClick={() => setMobileMenuOpen(false)}>Collections</Link>
            <Link href="/#wall-studio" onClick={() => setMobileMenuOpen(false)}>Wall Visualizer</Link>
            <Link href="/#craftsmanship" onClick={() => setMobileMenuOpen(false)}>Craftsmanship</Link>
            <Link href="/admin" onClick={() => setMobileMenuOpen(false)} className="text-gold">Admin CMS</Link>
          </div>
        )}
      </header>

      {/* Main Page Content */}
      <main className="flex-1">{children}</main>

      {/* Luxury Footer */}
      <footer className="bg-obsidian text-white border-t border-white/10 pt-16 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-1">
              <span className="font-serif text-2xl tracking-[0.25em] font-semibold text-white">VELORA</span>
              <p className="text-xs text-white/60 mt-3 leading-relaxed">
                Architectural 3D wall timepieces sculpted from CNC aluminum, champagne brass, acoustic walnut, and illuminated optical glass.
              </p>
              <div className="mt-5 flex items-center gap-2 text-xs text-white/70">
                <span>Currency:</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="bg-surfaceDark border border-white/15 rounded px-2 py-1 text-xs text-gold focus:outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="PKR">PKR (Rs.)</option>
                </select>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">Collections</h4>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li><Link href="/#catalog" className="hover:text-white transition-colors">Monolith Metal</Link></li>
                <li><Link href="/#catalog" className="hover:text-white transition-colors">Aurelia Brass</Link></li>
                <li><Link href="/#catalog" className="hover:text-white transition-colors">Nordic Sculpt</Link></li>
                <li><Link href="/#catalog" className="hover:text-white transition-colors">Lumina Acrylic</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">Atelier Concierge</h4>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li><Link href="/#wall-studio" className="hover:text-white transition-colors">Wall Visualizer Studio</Link></li>
                <li><Link href="/#craftsmanship" className="hover:text-white transition-colors">Silent Sweep Engineering</Link></li>
                <li><Link href="/admin" className="hover:text-white transition-colors">Velora Admin CMS</Link></li>
                <li className="text-white/50 text-xs pt-1">{settings.contact_email || "concierge@veloraclocks.com"}</li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-4">Private Dispatch</h4>
              <p className="text-xs text-white/60 mb-3">
                Receive invitations to numbered architectural editions and bespoke finish releases.
              </p>
              {newsletterDone ? (
                <div className="flex items-center gap-2 text-xs text-gold bg-gold/10 border border-gold/30 rounded-lg px-3 py-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Welcome to the Velora Collector Dispatch.</span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newsletterEmail.includes("@")) setNewsletterDone(true);
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Your email address"
                    className="flex-1 bg-surfaceDark border border-white/15 rounded-lg px-3 py-2 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-gold"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-gold text-obsidian text-xs font-semibold hover:bg-gold-light transition-colors"
                  >
                    Join
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
            <p>© {new Date().getFullYear()} Velora Clocks Atelier. All rights reserved.</p>
            <p>5-Year Horology Warranty · &lt;15dB Silent Movement · Insured Worldwide Delivery</p>
          </div>
        </div>
      </footer>

      {/* Live DB Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center pt-20 px-4"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl bg-surfaceDark text-white rounded-2xl border border-white/15 shadow-2xl overflow-hidden"
            >
              <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
                <Search className="w-5 h-5 text-gold" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search architectural clocks by name, material, or SKU..."
                  className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
                <button onClick={() => setSearchOpen(false)} className="text-white/60 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="max-h-96 overflow-y-auto divide-y divide-white/5">
                {searchResults.length === 0 ? (
                  <p className="p-6 text-center text-sm text-white/50">No clocks matched your query.</p>
                ) : (
                  searchResults.map((p) => (
                    <Link
                      key={p.id}
                      href={`/product/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-white/5 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <Clock3DRenderer preset={p.clockStylePreset} sizePx={48} darkSurface />
                        <div>
                          <p className="font-serif text-lg text-white">{p.name}</p>
                          <p className="text-xs text-white/50">{p.category?.name}</p>
                        </div>
                      </div>
                      <span className="text-sm font-medium text-gold">
                        {formatPrice(p.salePrice ?? p.price, currency)}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-Out Cart Drawer & Checkout */}
      <AnimatePresence>
        {cartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
            onClick={() => setCartOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-white text-ink h-full flex flex-col shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="px-6 py-4 border-b border-black/10 flex items-center justify-between bg-alabaster">
                <div>
                  <h3 className="font-serif text-xl font-semibold">
                    {checkoutStep === "cart"
                      ? "Your Curated Bag"
                      : checkoutStep === "shipping"
                        ? "Express Concierge Checkout"
                        : "Order Confirmed"}
                  </h3>
                  <p className="text-xs text-muted">
                    {checkoutStep === "cart"
                      ? `${cartCount} architectural timepiece${cartCount === 1 ? "" : "s"}`
                      : checkoutStep === "shipping"
                        ? "Insured worldwide delivery"
                        : "Thank you for collecting Velora"}
                  </p>
                </div>
                <button
                  onClick={() => setCartOpen(false)}
                  className="p-2 rounded-full hover:bg-black/5 text-ink/70 hover:text-ink"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Free Shipping Bar */}
              {checkoutStep !== "success" && (
                <div className="px-6 py-3 bg-obsidian text-white text-xs">
                  <div className="flex items-center justify-between mb-1.5">
                    {remainingForFree === 0 && cart.length > 0 ? (
                      <span className="text-gold flex items-center gap-1.5 font-medium">
                        <Sparkles className="w-3.5 h-3.5" />
                        Complimentary Insured Express Shipping Unlocked
                      </span>
                    ) : (
                      <span>
                        Add <strong className="text-gold">{formatPrice(remainingForFree, currency)}</strong> for complimentary express shipping
                      </span>
                    )}
                    <span className="text-white/50">{Math.round(freeShippingProgress)}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gold transition-all duration-300"
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6">
                {checkoutStep === "success" && confirmedOrder && (
                  <div className="text-center py-8 space-y-5">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto border border-emerald-200">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-gold font-semibold">Order Reference</p>
                      <h4 className="font-serif text-3xl font-semibold mt-1">{confirmedOrder.orderNumber}</h4>
                    </div>
                    <p className="text-sm text-muted leading-relaxed">
                      A formal receipt and tracking schedule has been dispatched to{" "}
                      <strong className="text-ink">{confirmedOrder.customerEmail}</strong>.
                    </p>
                    <div className="p-4 rounded-xl bg-alabaster border border-black/10 text-sm flex justify-between">
                      <span className="text-muted">Total Settled</span>
                      <span className="font-semibold">{formatPrice(confirmedOrder.total, currency)}</span>
                    </div>
                    <button
                      onClick={() => {
                        setCheckoutStep("cart");
                        setCartOpen(false);
                      }}
                      className="w-full py-3 rounded-xl bg-obsidian text-white text-sm font-medium hover:bg-obsidian/90"
                    >
                      Continue Exploring
                    </button>
                  </div>
                )}

                {checkoutStep === "cart" && (
                  <>
                    {cart.length === 0 ? (
                      <div className="text-center py-16 space-y-4">
                        <ShoppingBag className="w-10 h-10 text-muted/40 mx-auto" />
                        <p className="font-serif text-xl text-ink">Your bag is currently empty</p>
                        <p className="text-xs text-muted">
                          Explore our Monolith Metal, Aurelia Brass, Nordic Sculpt, and Lumina collections.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cart.map((item) => (
                          <div
                            key={item.key}
                            className="flex gap-3.5 p-3 rounded-xl border border-black/10 bg-alabaster/60"
                          >
                            <div className="shrink-0 bg-white rounded-lg p-1.5 border border-black/5">
                              <Clock3DRenderer
                                preset={item.clockStylePreset}
                                finishHex={item.colorHex}
                                sizePx={64}
                              />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  href={`/product/${item.slug}`}
                                  onClick={() => setCartOpen(false)}
                                  className="font-serif text-base font-semibold hover:text-gold-dark truncate"
                                >
                                  {item.name}
                                </Link>
                                <button
                                  onClick={() => removeFromCart(item.key)}
                                  className="text-muted hover:text-red-600"
                                  aria-label="Remove item"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <p className="text-xs text-muted mt-0.5">
                                {item.finishName} · {item.size}
                              </p>
                              <div className="flex items-center justify-between mt-2.5">
                                <div className="flex items-center border border-black/15 rounded-lg bg-white">
                                  <button
                                    onClick={() => updateCartQty(item.key, item.quantity - 1)}
                                    className="px-2 py-1 hover:bg-black/5"
                                  >
                                    <Minus className="w-3 h-3" />
                                  </button>
                                  <span className="px-2.5 text-xs font-medium">{item.quantity}</span>
                                  <button
                                    onClick={() => updateCartQty(item.key, item.quantity + 1)}
                                    className="px-2 py-1 hover:bg-black/5"
                                  >
                                    <Plus className="w-3 h-3" />
                                  </button>
                                </div>
                                <span className="text-sm font-semibold">
                                  {formatPrice(item.unitPrice * item.quantity, currency)}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}

                        {/* Promo Code */}
                        <div className="pt-3 border-t border-black/10">
                          <label className="text-xs font-medium text-ink flex items-center gap-1.5 mb-2">
                            <Tag className="w-3.5 h-3.5 text-gold-dark" />
                            <span>Atelier Promo Code</span>
                            <span className="text-muted font-normal">(Try VELORA15)</span>
                          </label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                              placeholder="Enter code"
                              className="flex-1 border border-black/15 rounded-lg px-3 py-2 text-xs uppercase focus:outline-none focus:border-gold"
                            />
                            <button
                              type="button"
                              onClick={handleApplyCoupon}
                              disabled={couponLoading}
                              className="px-4 py-2 rounded-lg bg-obsidian text-white text-xs font-medium hover:bg-obsidian/90 disabled:opacity-50"
                            >
                              {couponLoading ? "..." : "Apply"}
                            </button>
                          </div>
                          {couponError && <p className="text-xs text-red-600 mt-1.5">{couponError}</p>}
                          {appliedCoupon && (
                            <p className="text-xs text-emerald-700 mt-1.5 font-medium">
                              Code {appliedCoupon.code} applied (-{formatPrice(appliedCoupon.discount, currency)})
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {checkoutStep === "shipping" && (
                  <form id="velora-checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-3.5">
                    {orderError && (
                      <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                        {orderError}
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-medium mb-1">Full Name</label>
                      <input
                        required
                        type="text"
                        value={form.customerName}
                        onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                        placeholder="Elena Vance"
                        className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">Email</label>
                        <input
                          required
                          type="email"
                          value={form.customerEmail}
                          onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                          placeholder="elena@studio.co"
                          className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Phone</label>
                        <input
                          required
                          type="tel"
                          value={form.customerPhone}
                          onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                          placeholder="+1 415 555 0192"
                          className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1">Shipping Address</label>
                      <input
                        required
                        type="text"
                        value={form.shippingAddress}
                        onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                        placeholder="742 Pacific Heights Blvd"
                        className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium mb-1">City</label>
                        <input
                          required
                          type="text"
                          value={form.city}
                          onChange={(e) => setForm({ ...form, city: e.target.value })}
                          placeholder="San Francisco"
                          className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">Country</label>
                        <input
                          required
                          type="text"
                          value={form.country}
                          onChange={(e) => setForm({ ...form, country: e.target.value })}
                          placeholder="United States"
                          className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold"
                        />
                      </div>
                    </div>

                    <div className="pt-2">
                      <label className="block text-xs font-medium mb-2">Payment Method</label>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, paymentMethod: "CARD" })}
                          className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                            form.paymentMethod === "CARD"
                              ? "border-obsidian bg-obsidian text-white"
                              : "border-black/15 hover:border-black/40"
                          }`}
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Luxury Card</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, paymentMethod: "COD" })}
                          className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                            form.paymentMethod === "COD"
                              ? "border-obsidian bg-obsidian text-white"
                              : "border-black/15 hover:border-black/40"
                          }`}
                        >
                          <Banknote className="w-4 h-4" />
                          <span>Cash on Delivery</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1">Delivery Notes (Optional)</label>
                      <input
                        type="text"
                        value={form.notes}
                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        placeholder="Wall anchor type or gate code"
                        className="w-full border border-black/15 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold"
                      />
                    </div>
                  </form>
                )}
              </div>

              {/* Footer Totals & Action */}
              {cart.length > 0 && checkoutStep !== "success" && (
                <div className="p-6 border-t border-black/10 bg-alabaster space-y-3">
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-muted">
                      <span>Subtotal</span>
                      <span>{formatPrice(cartSubtotal, currency)}</span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>Discount ({appliedCoupon?.code})</span>
                        <span>-{formatPrice(discountAmount, currency)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-muted">
                      <span>Insured Shipping</span>
                      <span>{shippingCost === 0 ? "Complimentary" : formatPrice(shippingCost, currency)}</span>
                    </div>
                    <div className="flex justify-between text-base font-semibold text-ink pt-2 border-t border-black/10">
                      <span>Total</span>
                      <span>{formatPrice(orderTotal, currency)}</span>
                    </div>
                  </div>

                  {checkoutStep === "cart" ? (
                    <button
                      onClick={() => setCheckoutStep("shipping")}
                      className="w-full py-3.5 rounded-xl bg-obsidian text-white text-sm font-medium hover:bg-obsidian/90 transition-colors flex items-center justify-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-gold" />
                      <span>Proceed to Checkout</span>
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setCheckoutStep("cart")}
                        className="px-4 py-3 rounded-xl border border-black/20 text-xs font-medium hover:bg-black/5"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        form="velora-checkout-form"
                        disabled={orderSubmitting}
                        className="flex-1 py-3.5 rounded-xl bg-gold text-obsidian text-sm font-semibold hover:bg-gold-light transition-colors disabled:opacity-50"
                      >
                        {orderSubmitting
                          ? "Placing Order..."
                          : `Complete Order (${formatPrice(orderTotal, currency)})`}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
