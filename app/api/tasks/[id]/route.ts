import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { serializeTask } from "@/lib/serialize";

const PRIORITIES = ["baixa", "media", "alta"];

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { id } = await params;

  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.userId) {
    return NextResponse.json(
      { error: "Tarefa não encontrada." },
      { status: 404 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const patch: Record<string, unknown> = {};

  if (typeof body.title === "string") patch.title = body.title.trim();
  if (typeof body.description === "string")
    patch.description = body.description.trim();
  if (typeof body.date === "string") patch.date = body.date;
  if (typeof body.time === "string") patch.time = body.time;
  if (PRIORITIES.includes(body.priority)) patch.priority = body.priority;
  if (typeof body.completed === "boolean") patch.completed = body.completed;
  if (body.categoryId === null || typeof body.categoryId === "string") {
    if (body.categoryId) {
      const cat = await prisma.category.findFirst({
        where: { id: body.categoryId, userId: session.userId },
        select: { id: true },
      });
      patch.categoryId = cat ? body.categoryId : null;
    } else {
      patch.categoryId = null;
    }
  }

  const updated = await prisma.task.update({ where: { id }, data: patch });
  return NextResponse.json({ task: serializeTask(updated) });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const { id } = await params;

  const result = await prisma.task.deleteMany({
    where: { id, userId: session.userId },
  });
  if (result.count === 0) {
    return NextResponse.json(
      { error: "Tarefa não encontrada." },
      { status: 404 }
    );
  }
  return NextResponse.json({ ok: true });
}
