import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const finish = searchParams.get("finish");
    const search = searchParams.get("search")?.trim();
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sort = searchParams.get("sort") || "featured";

    const products = await prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        ...(category && category !== "all" ? { category: { slug: category } } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { shortDescription: { contains: search } },
                { sku: { contains: search } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        variants: true,
        reviews: { where: { status: "APPROVED" } },
      },
      orderBy:
        sort === "price_asc"
          ? { price: "asc" }
          : sort === "price_desc"
            ? { price: "desc" }
            : sort === "newest"
              ? { createdAt: "desc" }
              : [{ featured: "desc" }, { createdAt: "desc" }],
    });

    const filtered = products.filter((p) => {
      const effectivePrice = p.salePrice ?? p.price;
      if (minPrice && effectivePrice < Number(minPrice)) return false;
      if (maxPrice && effectivePrice > Number(maxPrice)) return false;
      if (finish && finish !== "all") {
        const hasFinish = p.variants.some((v) =>
          v.finishName.toLowerCase().includes(finish.toLowerCase())
        );
        if (!hasFinish) return false;
      }
      return true;
    });

    return NextResponse.json({ products: filtered });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}
