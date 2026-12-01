import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { bulkProductSchema, productCreateSchema } from "@/lib/validators";

export async function GET(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const categoryId = searchParams.get("categoryId");
    const search = searchParams.get("search")?.trim();

    const products = await prisma.product.findMany({
      where: {
        ...(status && status !== "ALL" ? { status } : {}),
        ...(categoryId && categoryId !== "ALL" ? { categoryId } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { sku: { contains: search } },
                { slug: { contains: search } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        variants: true,
        _count: { select: { reviews: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ products });
  } catch (err) {
    console.error("GET /api/admin/products error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = productCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const product = await prisma.product.create({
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
        specs: d.specs ?? {
          movement: "Japanese Silent Sweep (<12dB)",
          depth: "38mm Floating Projection",
          material: "Anodized Aluminum & Brass",
          warranty: "5-Year International Horology Warranty",
        },
        variants: d.variants?.length
          ? {
              create: d.variants.map((v) => ({
                finishName: v.finishName,
                colorHex: v.colorHex,
                size: v.size,
                priceDelta: v.priceDelta,
                stock: v.stock,
                sku: v.sku,
              })),
            }
          : undefined,
      },
      include: { category: true, variants: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json({ error: "Failed to create product (slug/SKU must be unique)" }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = bulkProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid bulk action payload" }, { status: 400 });
    }

    const { ids, action } = parsed.data;
    if (action === "PUBLISH") {
      await prisma.product.updateMany({ where: { id: { in: ids } }, data: { status: "PUBLISHED" } });
    } else if (action === "DRAFT") {
      await prisma.product.updateMany({ where: { id: { in: ids } }, data: { status: "DRAFT" } });
    } else if (action === "DELETE") {
      await prisma.product.deleteMany({ where: { id: { in: ids } } });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/admin/products bulk error:", err);
    return NextResponse.json(
      { error: "Bulk action failed (products with existing orders cannot be deleted)" },
      { status: 400 }
    );
  }
}
