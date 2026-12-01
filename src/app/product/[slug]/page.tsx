import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import type { BlockRecord } from "@/components/StorefrontShell";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [product, announcement, settingsRows] = await Promise.all([
    prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        variants: true,
        reviews: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "desc" },
        },
      },
    }),
    prisma.storeBlock.findUnique({ where: { blockKey: "announcement_bar" } }),
    prisma.storeSetting.findMany(),
  ]);

  if (!product || product.status !== "PUBLISHED") {
    notFound();
  }

  const settings: Record<string, string> = {};
  for (const r of settingsRows) settings[r.key] = r.value;

  const announcementBlock: BlockRecord | undefined = announcement
    ? {
        id: announcement.id,
        blockKey: announcement.blockKey,
        title: announcement.title,
        visible: announcement.visible,
        sortOrder: announcement.sortOrder,
        content: (announcement.content as Record<string, string>) || {},
      }
    : undefined;

  return (
    <ProductDetailClient
      product={{
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        shortDescription: product.shortDescription,
        description: product.description,
        price: product.price,
        salePrice: product.salePrice,
        stock: product.stock,
        status: product.status,
        featured: product.featured,
        clockStylePreset: product.clockStylePreset,
        specs: (product.specs as Record<string, string>) || {},
        category: {
          id: product.category.id,
          name: product.category.name,
          slug: product.category.slug,
        },
        variants: product.variants,
      }}
      reviews={product.reviews.map((r) => ({
        id: r.id,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment,
        roomStyle: r.roomStyle,
        verified: r.verified,
        createdAt: r.createdAt.toISOString(),
      }))}
      announcementBlock={announcementBlock}
      settings={settings}
    />
  );
}
