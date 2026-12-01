import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const { status, verified } = await req.json();

  const review = await prisma.review.update({
    where: { id },
    data: {
      ...(status ? { status } : {}),
      ...(verified !== undefined ? { verified } : {}),
    },
  });
  return NextResponse.json({ review });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await prisma.review.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
