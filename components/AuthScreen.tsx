"use client";

import { useState } from "react";
import {
  CalendarCheck2,
  Loader2,
  Lock,
  Mail,
  User as UserIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";

type Mode = "login" | "register";

export function AuthScreen() {
  const { login, register } = useStore();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const err =
      mode === "login"
        ? await login(email, password)
        : await register(name, email, password);
    setLoading(false);
    if (err) setError(err);
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
            <CalendarCheck2 size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Minhas Tarefas</h1>
          <p className="mt-1 text-sm text-slate-400">
            {mode === "login"
              ? "Entre para acessar sua agenda em qualquer lugar."
              : "Crie sua conta e salve suas tarefas na nuvem."}
          </p>
        </div>

        <div className="glass rounded-2xl p-6 shadow-2xl shadow-black/40">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={
                "rounded-lg px-3 py-2 text-sm font-medium transition " +
                (mode === "login"
                  ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                  : "text-slate-300 hover:text-white")
              }
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={
                "rounded-lg px-3 py-2 text-sm font-medium transition " +
                (mode === "register"
                  ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow"
                  : "text-slate-300 hover:text-white")
              }
            >
              Criar conta
            </button>
          </div>

          <form onSubmit={submit} className="space-y-3">
            {mode === "register" && (
              <Field
                icon={<UserIcon size={16} />}
                type="text"
                placeholder="Seu nome"
                value={name}
                onChange={setName}
                autoComplete="name"
              />
            )}
            <Field
              icon={<Mail size={16} />}
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={setEmail}
              autoComplete="email"
            />
            <Field
              icon={<Lock size={16} />}
              type="password"
              placeholder="Senha (mín. 6 caracteres)"
              value={password}
              onChange={setPassword}
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
            />

            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition hover:from-indigo-400 hover:to-violet-400 disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {mode === "login" ? "Entrar" : "Criar conta"}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          {mode === "login" ? (
            <>
              Ainda não tem conta?{" "}
              <button
                onClick={() => switchMode("register")}
                className="font-medium text-indigo-300 hover:text-indigo-200"
              >
                Criar agora
              </button>
            </>
          ) : (
            <>
              Já tem conta?{" "}
              <button
                onClick={() => switchMode("login")}
                className="font-medium text-indigo-300 hover:text-indigo-200"
              >
                Entrar
              </button>
            </>
          )}
        </p>
      </div>
    </main>
  );
}

function Field({
  icon,
  type,
  placeholder,
  value,
  onChange,
  autoComplete,
}: {
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete?: string;
}) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
        {icon}
      </span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/30 [color-scheme:dark]"
      />
    </div>
  );
}
