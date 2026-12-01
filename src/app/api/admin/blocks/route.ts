import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const blocks = await prisma.storeBlock.findMany({
    orderBy: { sortOrder: "asc" },
  });
  return NextResponse.json({ blocks });
}

export async function PUT(req: Request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { blocks } = await req.json();
    if (!Array.isArray(blocks)) {
      return NextResponse.json({ error: "Invalid blocks payload" }, { status: 400 });
    }

    await prisma.$transaction(
      blocks.map((b: { id: string; title: string; visible: boolean; sortOrder: number; content: object }) =>
        prisma.storeBlock.update({
          where: { id: b.id },
          data: {
            title: b.title,
            visible: b.visible,
            sortOrder: b.sortOrder,
            content: b.content,
          },
        })
      )
    );

    const updated = await prisma.storeBlock.findMany({ orderBy: { sortOrder: "asc" } });
    return NextResponse.json({ blocks: updated });
  } catch (err) {
    console.error("PUT /api/admin/blocks error:", err);
    return NextResponse.json({ error: "Failed to save homepage blocks" }, { status: 500 });
  }
}
