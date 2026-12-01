import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reviewCreateSchema } from "@/lib/validators";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    const reviews = await prisma.review.findMany({
      where: {
        status: "APPROVED",
        ...(productId ? { productId } : {}),
      },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ reviews });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to load reviews" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = reviewCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Please complete all review fields" }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        productId: parsed.data.productId,
        authorName: parsed.data.authorName,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        roomStyle: parsed.data.roomStyle,
        verified: false,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      { review, message: "Thank you! Your review has been submitted for concierge approval." },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
