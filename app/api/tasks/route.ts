import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { serializeTask } from "@/lib/serialize";

const PRIORITIES = ["baixa", "media", "alta"];

interface Draft {
  title?: string;
  description?: string;
  date?: string;
  time?: string;
  priority?: string;
  categoryId?: string | null;
  seriesId?: string | null;
}

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }
  const tasks = await prisma.task.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ tasks: tasks.map(serializeTask) });
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  let body: { tasks?: Draft[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const drafts = Array.isArray(body.tasks) ? body.tasks : [];
  if (drafts.length === 0) {
    return NextResponse.json(
      { error: "Nenhuma tarefa enviada." },
      { status: 400 }
    );
  }
  if (drafts.length > 365) {
    return NextResponse.json(
      { error: "Excesso de ocorrências." },
      { status: 400 }
    );
  }

  // Categorias válidas do usuário (para não violar a chave estrangeira).
  const userCats = await prisma.category.findMany({
    where: { userId: session.userId },
    select: { id: true },
  });
  const validCatIds = new Set(userCats.map((c) => c.id));

  const data = drafts
    .filter((d) => (d.title ?? "").trim() && (d.date ?? "").trim())
    .map((d) => ({
      title: (d.title ?? "").trim(),
      description: (d.description ?? "").trim(),
      date: d.date as string,
      time: d.time ?? "",
      priority: PRIORITIES.includes(d.priority ?? "")
        ? (d.priority as string)
        : "media",
      categoryId:
        d.categoryId && validCatIds.has(d.categoryId) ? d.categoryId : null,
      seriesId: d.seriesId ?? null,
      userId: session.userId,
    }));

  if (data.length === 0) {
    return NextResponse.json(
      { error: "Dados inválidos." },
      { status: 400 }
    );
  }

  const created = await prisma.$transaction(
    data.map((d) => prisma.task.create({ data: d }))
  );
  return NextResponse.json({ tasks: created.map(serializeTask) });
}
