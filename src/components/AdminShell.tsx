"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  FolderTree,
  ShoppingCart,
  Users,
  Ticket,
  MessageSquare,
  Paintbrush,
  Settings,
  ExternalLink,
  Plus,
  AlertTriangle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

interface AdminShellProps {
  children: React.ReactNode;
  title?: string;
  actions?: React.ReactNode;
}

export function AdminShell({ children, title, actions }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const [lowStockCount, setLowStockCount] = useState(0);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.kpis) setLowStockCount(d.kpis.lowStockCount || 0);
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
    { href: "/admin/products", label: "All Products", icon: Package },
    { href: "/admin/products/new", label: "Add New Clock", icon: PlusCircle },
    { href: "/admin/categories", label: "Collections", icon: FolderTree },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/coupons", label: "Coupons", icon: Ticket },
    { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
    { href: "/admin/appearance", label: "Appearance", icon: Paintbrush },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-[#F3F4F6] text-ink">
      {/* Left Collapsible Dark Slate Sidebar */}
      <aside
        className={`${
          collapsed ? "w-16" : "w-60"
        } bg-[#111215] text-white flex flex-col shrink-0 transition-all duration-200 border-r border-white/10 no-print`}
      >
        <div className="h-12 px-4 flex items-center justify-between border-b border-white/10">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full border border-gold flex items-center justify-center text-[10px] font-bold text-gold">
                V
              </span>
              <span className="font-serif text-base tracking-[0.15em] font-semibold">
                VELORA CMS
              </span>
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white ml-auto"
            aria-label="Toggle Sidebar"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href) &&
                !(item.href === "/admin/products" && pathname === "/admin/products/new");
            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                  active
                    ? "bg-gold text-obsidian font-semibold"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Right Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Persistent WP-Style Top Admin Bar */}
        <header className="h-12 bg-[#1D1F24] text-white px-4 sm:px-6 flex items-center justify-between text-xs border-b border-black/15 no-print">
          <div className="flex items-center gap-4">
            <span className="font-semibold text-white/90 hidden sm:inline">Velora Admin</span>

            <div className="relative">
              <button
                onClick={() => setNewMenuOpen(!newMenuOpen)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-gold hover:text-obsidian transition-colors font-medium"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              {newMenuOpen && (
                <div
                  onMouseLeave={() => setNewMenuOpen(false)}
                  className="absolute left-0 mt-1.5 w-44 bg-[#18191E] border border-white/15 rounded-xl shadow-xl py-1.5 z-50"
                >
                  <Link
                    href="/admin/products/new"
                    onClick={() => setNewMenuOpen(false)}
                    className="block px-3.5 py-2 hover:bg-white/10 text-white/90"
                  >
                    + New Wall Clock
                  </Link>
                  <Link
                    href="/admin/coupons"
                    onClick={() => setNewMenuOpen(false)}
                    className="block px-3.5 py-2 hover:bg-white/10 text-white/90"
                  >
                    + New Promo Coupon
                  </Link>
                  <Link
                    href="/admin/categories"
                    onClick={() => setNewMenuOpen(false)}
                    className="block px-3.5 py-2 hover:bg-white/10 text-white/90"
                  >
                    + New Collection
                  </Link>
                </div>
              )}
            </div>

            <Link
              href="/"
              className="flex items-center gap-1 text-gold hover:text-gold-light transition-colors"
            >
              <span>Visit Store</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/admin/products"
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full ${
                lowStockCount > 0
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "text-white/50"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{lowStockCount} Low Stock</span>
            </Link>
            <button
              onClick={handleLogout}
              className="text-white/60 hover:text-white flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {(title || actions) && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 no-print">
              {title && <h1 className="text-2xl font-semibold text-ink tracking-tight">{title}</h1>}
              {actions && <div className="flex items-center gap-2.5">{actions}</div>}
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
