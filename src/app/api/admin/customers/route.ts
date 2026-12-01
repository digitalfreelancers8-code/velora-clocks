import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
  });

  const customerMap = new Map<
    string,
    {
      email: string;
      name: string;
      phone: string;
      city: string;
      country: string;
      orderCount: number;
      lifetimeSpend: number;
      lastOrderAt: Date;
    }
  >();

  for (const o of orders) {
    const key = o.customerEmail.toLowerCase();
    const existing = customerMap.get(key);
    const spend = o.orderStatus === "CANCELLED" ? 0 : o.total;
    if (!existing) {
      customerMap.set(key, {
        email: o.customerEmail,
        name: o.customerName,
        phone: o.customerPhone,
        city: o.city,
        country: o.country,
        orderCount: 1,
        lifetimeSpend: spend,
        lastOrderAt: o.createdAt,
      });
    } else {
      existing.orderCount += 1;
      existing.lifetimeSpend = Math.round((existing.lifetimeSpend + spend) * 100) / 100;
    }
  }

  return NextResponse.json({ customers: Array.from(customerMap.values()) });
}
