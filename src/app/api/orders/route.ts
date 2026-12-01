import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { orderCreateSchema } from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = orderCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout information", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Fetch store settings for shipping threshold and cost
    const settingsRows = await prisma.storeSetting.findMany();
    const settingsMap: Record<string, string> = {};
    for (const s of settingsRows) settingsMap[s.key] = s.value;

    const freeThreshold = Number(settingsMap.free_shipping_threshold ?? 250);
    const flatShipping = Number(settingsMap.flat_shipping_cost ?? 25);

    const createdOrder = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const lineItems: Array<{
        productId: string;
        productName: string;
        variantLabel: string;
        quantity: number;
        unitPrice: number;
      }> = [];

      for (const item of data.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { variants: true },
        });

        if (!product || product.status !== "PUBLISHED") {
          throw new Error(`Product unavailable: ${item.productId}`);
        }

        let unitPrice = product.salePrice ?? product.price;
        if (item.variantId) {
          const variant = product.variants.find((v) => v.id === item.variantId);
          if (!variant) {
            throw new Error(`Variant not found for ${product.name}`);
          }
          if (variant.stock < item.quantity) {
            throw new Error(`Insufficient stock for ${product.name} (${variant.finishName} ${variant.size})`);
          }
          unitPrice += variant.priceDelta;
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { stock: { decrement: item.quantity } },
          });
        } else if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}`);
        }

        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: Math.min(product.stock, item.quantity) } },
        });

        subtotal += unitPrice * item.quantity;
        lineItems.push({
          productId: product.id,
          productName: product.name,
          variantLabel: item.variantLabel,
          quantity: item.quantity,
          unitPrice,
        });
      }

      let discount = 0;
      let appliedCoupon: string | null = null;
      if (data.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: data.couponCode.trim().toUpperCase() },
        });
        if (
          coupon &&
          coupon.active &&
          coupon.usedCount < coupon.usageLimit &&
          (!coupon.expiresAt || new Date(coupon.expiresAt) >= new Date()) &&
          subtotal >= coupon.minOrderAmount
        ) {
          discount =
            coupon.discountType === "PERCENT"
              ? Math.round(subtotal * (coupon.value / 100) * 100) / 100
              : Math.min(coupon.value, subtotal);
          appliedCoupon = coupon.code;
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const discountedSubtotal = Math.max(0, subtotal - discount);
      const shippingCost = discountedSubtotal >= freeThreshold ? 0 : flatShipping;
      const total = Math.round((discountedSubtotal + shippingCost) * 100) / 100;

      // Generate sequential VEL-XXXX order number
      const orderCount = await tx.order.count();
      const orderNumber = `VEL-${1001 + orderCount}`;

      return tx.order.create({
        data: {
          orderNumber,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          shippingAddress: data.shippingAddress,
          city: data.city,
          country: data.country,
          paymentMethod: data.paymentMethod,
          orderStatus: "PENDING",
          subtotal: Math.round(subtotal * 100) / 100,
          discount,
          shippingCost,
          total,
          couponCode: appliedCoupon,
          notes: data.notes || null,
          items: { create: lineItems },
        },
        include: { items: true },
      });
    });

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
