"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Category, RecurrenceRule, Task } from "./types";
import { expandRecurrence } from "./date";
import { uid } from "./utils";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface StoreContextValue {
  // Autenticação
  authReady: boolean; // já consultamos /me?
  user: AuthUser | null;
  login: (email: string, password: string) => Promise<string | null>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<string | null>;
  logout: () => Promise<void>;

  // Dados
  ready: boolean; // tarefas/categorias já carregadas?
  tasks: Task[];
  categories: Category[];
  addTask: (
    data: Omit<Task, "id" | "createdAt" | "completed" | "seriesId">,
    rule?: RecurrenceRule | null
  ) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  deleteSeries: (seriesId: string) => void;
  toggleTask: (id: string) => void;
  moveTask: (id: string, date: string) => void;
  addCategory: (name: string, color: string) => void;
  deleteCategory: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

async function postJSON(url: string, body: unknown) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const loadData = useCallback(async () => {
    setReady(false);
    const [tRes, cRes] = await Promise.all([
      fetch("/api/tasks"),
      fetch("/api/categories"),
    ]);
    if (tRes.ok && cRes.ok) {
      const [{ tasks: t }, { categories: c }] = await Promise.all([
        tRes.json(),
        cRes.json(),
      ]);
      setTasks(t);
      setCategories(c);
    }
    setReady(true);
  }, []);

  // Ao montar, verifica se há sessão ativa.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.user) {
          setUser(data.user);
          await loadData();
        }
      } catch {
        /* offline — segue como deslogado */
      } finally {
        setAuthReady(true);
      }
    })();
  }, [loadData]);

  const login = useCallback(
    async (email: string, password: string): Promise<string | null> => {
      const res = await postJSON("/api/auth/login", { email, password });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return data.error ?? "Não foi possível entrar.";
      setUser(data.user);
      await loadData();
      return null;
    },
    [loadData]
  );

  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string
    ): Promise<string | null> => {
      const res = await postJSON("/api/auth/register", {
        name,
        email,
        password,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return data.error ?? "Não foi possível criar a conta.";
      setUser(data.user);
      await loadData();
      return null;
    },
    [loadData]
  );

  const logout = useCallback(async () => {
    await postJSON("/api/auth/logout", {});
    setUser(null);
    setTasks([]);
    setCategories([]);
    setReady(false);
  }, []);

  // ---- Tarefas ----

  const addTask = useCallback(
    (
      data: Omit<Task, "id" | "createdAt" | "completed" | "seriesId">,
      rule: RecurrenceRule | null = null
    ) => {
      const dates = rule ? expandRecurrence(data.date, rule) : [data.date];
      const seriesId = dates.length > 1 ? uid() : null;
      const drafts = dates.map((date) => ({
        title: data.title,
        description: data.description,
        date,
        time: data.time,
        priority: data.priority,
        categoryId: data.categoryId,
        seriesId,
      }));
      (async () => {
        const res = await postJSON("/api/tasks", { tasks: drafts });
        if (res.ok) {
          const { tasks: created } = await res.json();
          setTasks((prev) => [...prev, ...created]);
        }
      })();
    },
    []
  );

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    (async () => {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.ok) {
        const { task } = await res.json();
        setTasks((prev) => prev.map((t) => (t.id === id ? task : t)));
      }
    })();
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    fetch(`/api/tasks/${id}`, { method: "DELETE" });
  }, []);

  const deleteSeries = useCallback((seriesId: string) => {
    setTasks((prev) => prev.filter((t) => t.seriesId !== seriesId));
    fetch(`/api/tasks/series/${seriesId}`, { method: "DELETE" });
  }, []);

  const toggleTask = useCallback((id: string) => {
    let next = false;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        next = !t.completed;
        return { ...t, completed: next };
      })
    );
    (async () => {
      await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: next }),
      });
    })();
  }, []);

  const moveTask = useCallback((id: string, date: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, date } : t)));
    fetch(`/api/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date }),
    });
  }, []);

  // ---- Categorias ----

  const addCategory = useCallback((name: string, color: string) => {
    (async () => {
      const res = await postJSON("/api/categories", { name, color });
      if (res.ok) {
        const { category } = await res.json();
        setCategories((prev) => [...prev, category]);
      }
    })();
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setTasks((prev) =>
      prev.map((t) => (t.categoryId === id ? { ...t, categoryId: null } : t))
    );
    fetch(`/api/categories/${id}`, { method: "DELETE" });
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      authReady,
      user,
      login,
      register,
      logout,
      ready,
      tasks,
      categories,
      addTask,
      updateTask,
      deleteTask,
      deleteSeries,
      toggleTask,
      moveTask,
      addCategory,
      deleteCategory,
    }),
    [
      authReady,
      user,
      login,
      register,
      logout,
      ready,
      tasks,
      categories,
      addTask,
      updateTask,
      deleteTask,
      deleteSeries,
      toggleTask,
      moveTask,
      addCategory,
      deleteCategory,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore deve ser usado dentro de <StoreProvider>");
  return ctx;
}
