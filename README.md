# Gerenciador de Tarefas — Calendário

Aplicativo web para organizar tarefas em um **calendário mensal completo**, com
prioridades, categorias, recorrências, busca e visão de agenda. Cada usuário tem
**conta própria com login**, e os dados ficam salvos em um **banco de dados** —
acessíveis de qualquer dispositivo onde você entrar.

🔗 **Em produção:** <https://gerenciador-de-tarefas-two-pink.vercel.app>
(Vercel + Postgres no Supabase)

## Recursos

- 🔐 **Cadastro e login** — cada conta tem suas próprias tarefas e categorias
- 📅 **Calendário mensal** com navegação entre meses e destaque do dia atual
- 🖱️ **Arrastar e soltar** tarefas de um dia para outro
- 🔁 **Recorrência completa** — diária/semanal/mensal/anual, "a cada N", dias da
  semana específicos, mensal por dia-do-mês ou posição (ex.: 3ª terça), término
  por nº de ocorrências / data / nunca
- 🗂️ **Painel do dia** ao clicar em qualquer data
- 📝 Tarefas com título, descrição, data, horário, **prioridade** e **categoria**
- 🏷️ **Categorias personalizáveis** com cores
- ✅ Concluir tarefas, ocultar concluídas
- 🔎 **Busca** por texto e **filtros** por prioridade/categoria
- 📋 **Visão de agenda** (próximas ou todas), agrupada por dia
- 📊 Estatísticas: total, pendentes, concluídas e atrasadas
- 📱 Layout responsivo (mobile e desktop)

## Tecnologias

- [Next.js 15](https://nextjs.org/) (App Router) + React 19 — TypeScript
- Tailwind CSS · lucide-react (ícones)
- **Prisma** + **Postgres** (Supabase em produção; SQLite também funciona local)
- **bcryptjs** (hash de senha) + **jose** (sessão JWT em cookie httpOnly)
- Deploy na **Vercel**

## Como rodar

```bash
npm install
npm run setup   # gera o Prisma Client e cria o banco (dev.db)
npm run dev
```

Acesse <http://localhost:3012>, crie sua conta e comece a usar.

Para produção:

```bash
npm run build
npm start
```

### Scripts úteis

- `npm run db:studio` — abre o Prisma Studio para inspecionar o banco
- `npm run db:reset` — recria o banco vazio (apaga todos os dados)

## Configuração (.env)

```
DATABASE_URL="file:./dev.db"      # banco SQLite local
AUTH_SECRET="..."                 # segredo para assinar as sessões (troque em produção)
```

## Estrutura

```
app/
  api/            # rotas: auth (register/login/logout/me), tasks, categories
  page.tsx        # gate de autenticação + app
components/        # AuthScreen, Sidebar, CalendarView, DayPanel, AgendaView,
                  #   TaskItem, TaskModal, RecurrenceEditor
lib/              # db (Prisma), auth (sessão/bcrypt), store (API + estado),
                  #   types, date (pt-BR + recorrência), serialize
prisma/schema.prisma  # modelos User, Category, Task
```

Os dados são gravados no banco via API e ligados ao usuário logado. A sessão é um
cookie httpOnly assinado, válido por 30 dias.
