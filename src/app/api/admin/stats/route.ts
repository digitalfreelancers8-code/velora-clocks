import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const [orders, products, pendingReviews, lowStockProducts] = await Promise.all([
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        include: { items: true },
      }),
      prisma.product.findMany({
        select: { id: true, name: true, slug: true, stock: true, status: true, price: true },
      }),
      prisma.review.findMany({
        where: { status: "PENDING" },
        include: { product: { select: { name: true, slug: true } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 5 } },
        orderBy: { stock: "asc" },
        select: { id: true, name: true, sku: true, stock: true, status: true },
      }),
    ]);

    const activeOrders = orders.filter((o) => o.orderStatus !== "CANCELLED");
    const totalRevenue = activeOrders.reduce((acc, o) => acc + o.total, 0);
    const totalOrders = orders.length;
    const avgOrderValue = activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;

    // Build 7-day / recent revenue trend chart data
    const dayMap = new Map<string, { date: string; revenue: number; orders: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().slice(5, 10); // MM-DD
      dayMap.set(key, { date: key, revenue: 0, orders: 0 });
    }
    for (const o of activeOrders) {
      const key = new Date(o.createdAt).toISOString().slice(5, 10);
      const entry = dayMap.get(key);
      if (entry) {
        entry.revenue = Math.round((entry.revenue + o.total) * 100) / 100;
        entry.orders += 1;
      }
    }

    return NextResponse.json({
      kpis: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders,
        avgOrderValue: Math.round(avgOrderValue * 100) / 100,
        lowStockCount: lowStockProducts.length,
        publishedProducts: products.filter((p) => p.status === "PUBLISHED").length,
        pendingReviewsCount: pendingReviews.length,
      },
      chartData: Array.from(dayMap.values()),
      recentOrders: orders.slice(0, 5),
      pendingReviews,
      lowStockProducts,
    });
  } catch (err) {
    console.error("GET /api/admin/stats error:", err);
    return NextResponse.json({ error: "Failed to load dashboard stats" }, { status: 500 });
  }
}
