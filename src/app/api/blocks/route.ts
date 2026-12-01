import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const blocks = await prisma.storeBlock.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json({ blocks });
  } catch (err) {
    console.error("GET /api/blocks error:", err);
    return NextResponse.json({ error: "Failed to load blocks" }, { status: 500 });
  }
}
