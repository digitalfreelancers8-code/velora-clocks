import { prisma } from "@/lib/prisma";
import { HomeClient } from "@/components/HomeClient";
import type { BlockRecord } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [blocksRaw, categories, productsRaw, reviews, settingsRows] = await Promise.all([
    prisma.storeBlock.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    }),
    prisma.product.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true, variants: true },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
    prisma.review.findMany({
      where: { status: "APPROVED" },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.storeSetting.findMany(),
  ]);

  const settings: Record<string, string> = {};
  for (const r of settingsRows) settings[r.key] = r.value;

  const blocks: BlockRecord[] = blocksRaw.map((b) => ({
    id: b.id,
    blockKey: b.blockKey,
    title: b.title,
    visible: b.visible,
    sortOrder: b.sortOrder,
    content: (b.content as Record<string, string>) || {},
  }));

  const products = productsRaw.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    sku: p.sku,
    shortDescription: p.shortDescription,
    description: p.description,
    price: p.price,
    salePrice: p.salePrice,
    stock: p.stock,
    status: p.status,
    featured: p.featured,
    clockStylePreset: p.clockStylePreset,
    specs: (p.specs as Record<string, string>) || {},
    category: {
      id: p.category.id,
      name: p.category.name,
      slug: p.category.slug,
    },
    variants: p.variants,
  }));

  return (
    <HomeClient
      blocks={blocks}
      categories={categories}
      products={products}
      reviews={reviews}
      settings={settings}
    />
  );
}
