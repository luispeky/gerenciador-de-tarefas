import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ seriesId: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { seriesId } = await params;

  await prisma.task.deleteMany({
    where: { seriesId, userId: session.userId },
  });
  return NextResponse.json({ ok: true });
}
