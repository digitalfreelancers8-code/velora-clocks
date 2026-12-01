import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { code, subtotal } = await req.json();
    if (!code || typeof code !== "string") {
      return NextResponse.json({ error: "Coupon code is required" }, { status: 400 });
    }

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.trim().toUpperCase() },
    });

    if (!coupon || !coupon.active) {
      return NextResponse.json({ error: "Invalid or inactive coupon code" }, { status: 404 });
    }

    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return NextResponse.json({ error: "This coupon has expired" }, { status: 400 });
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return NextResponse.json({ error: "This coupon has reached its usage limit" }, { status: 400 });
    }

    const orderSubtotal = Number(subtotal) || 0;
    if (orderSubtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { error: `Minimum order of $${coupon.minOrderAmount} required for this code` },
        { status: 400 }
      );
    }

    const discount =
      coupon.discountType === "PERCENT"
        ? Math.round((orderSubtotal * (coupon.value / 100)) * 100) / 100
        : Math.min(coupon.value, orderSubtotal);

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        value: coupon.value,
        discount,
      },
    });
  } catch (err) {
    console.error("Coupon validation error:", err);
    return NextResponse.json({ error: "Failed to validate coupon" }, { status: 500 });
  }
}
