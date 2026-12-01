import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { productCreateSchema, quickEditProductSchema } from "@/lib/validators";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, variants: true },
  });

  if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });
  return NextResponse.json({ product });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = await req.json();

    // Support both Quick Edit and full 2-column editor update
    if (body.quickEdit) {
      const parsed = quickEditProductSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid quick edit values" }, { status: 400 });
      }
      const updated = await prisma.product.update({
        where: { id },
        data: {
          ...(parsed.data.price !== undefined ? { price: parsed.data.price } : {}),
          ...(parsed.data.salePrice !== undefined ? { salePrice: parsed.data.salePrice } : {}),
          ...(parsed.data.stock !== undefined ? { stock: parsed.data.stock } : {}),
          ...(parsed.data.sku !== undefined ? { sku: parsed.data.sku } : {}),
          ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
        },
        include: { category: true, variants: true },
      });
      return NextResponse.json({ product: updated });
    }

    const parsed = productCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      if (d.variants) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
      }
      return tx.product.update({
        where: { id },
        data: {
          name: d.name,
          slug: d.slug,
          sku: d.sku,
          shortDescription: d.shortDescription,
          description: d.description,
          price: d.price,
          salePrice: d.salePrice ?? null,
          stock: d.stock,
          status: d.status,
          featured: d.featured,
          clockStylePreset: d.clockStylePreset,
          categoryId: d.categoryId,
          ...(d.specs ? { specs: d.specs } : {}),
          ...(d.variants
            ? {
                variants: {
                  create: d.variants.map((v) => ({
                    finishName: v.finishName,
                    colorHex: v.colorHex,
                    size: v.size,
                    priceDelta: v.priceDelta,
                    stock: v.stock,
                    sku: v.sku,
                  })),
                },
              }
            : {}),
        },
        include: { category: true, variants: true },
      });
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    console.error("PATCH /api/admin/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 400 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete product linked to existing orders" },
      { status: 400 }
    );
  }
}
