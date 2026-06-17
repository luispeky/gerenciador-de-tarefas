import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { serializeCategory } from "@/lib/serialize";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const categories = await prisma.category.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ categories: categories.map(serializeCategory) });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const name = (body.name ?? "").trim();
  const color = (body.color ?? "").trim();
  if (!name || !color) {
    return NextResponse.json(
      { error: "Informe nome e cor." },
      { status: 400 }
    );
  }

  const category = await prisma.category.create({
    data: { name, color, userId: session.userId },
  });
  return NextResponse.json({ category: serializeCategory(category) });
}
