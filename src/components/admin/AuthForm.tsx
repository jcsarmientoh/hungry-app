"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { registrarAdmin } from "@/lib/queries-admin-client";

export function AdminAuthForm({ mode }: { mode: "login" | "registro" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (mode === "registro") {
      const { error } = await registrarAdmin(email, password);
      if (error) {
        setError(traducirError(error.message));
        setLoading(false);
        return;
      }
    } else {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(traducirError(error.message));
        setLoading(false);
        return;
      }
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6" style={{ background: "var(--color-background-tertiary)" }}>
      <div className="w-full max-w-sm rounded-2xl border bg-white p-8" style={{ borderColor: "var(--color-border-tertiary)" }}>
        <div className="mb-6 text-center">
          <span className="text-xl font-medium tracking-tight" style={{ color: "#3B1A06" }}>hungry.</span>
          <p className="mt-1 text-xs uppercase tracking-wider" style={{ color: "var(--color-text-secondary)" }}>
            Panel Servidor
          </p>
          <p className="mt-3 text-sm" style={{ color: "var(--color-text-secondary)" }}>
            {mode === "registro" ? "Crea la cuenta de administrador" : "Inicia sesión como administrador"}
          </p>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{ borderColor: "var(--color-border-tertiary)" }}
              placeholder="admin@hungry.app"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Contraseña</label>
            <input
              required
              type="password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{ borderColor: "var(--color-border-tertiary)" }}
              placeholder="Mínimo 6 caracteres"
            />
          </div>

          {error && <p className="text-xs text-red-600">{error}</p>}
          {mode === "registro" && (
            <p className="text-[10px] leading-relaxed" style={{ color: "var(--color-text-secondary)" }}>
              Solo funciona una vez: crea la cuenta del primer administrador. Si ya existe uno, pide que te inviten desde Configuración.
            </p>
          )}

          <button type="submit" disabled={loading} className="mt-2 rounded-lg py-2.5 text-sm font-medium text-white disabled:opacity-50" style={{ background: "#C8870A" }}>
            {loading ? "Un momento..." : mode === "registro" ? "Crear cuenta" : "Iniciar sesión"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
          {mode === "registro" ? (
            <>
              ¿Ya tienes cuenta? <Link href="/admin/login" className="font-medium" style={{ color: "#C8870A" }}>Inicia sesión</Link>
            </>
          ) : (
            <>
              ¿No tienes cuenta? <Link href="/admin/registro" className="font-medium" style={{ color: "#C8870A" }}>Regístrate</Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

function traducirError(msg: string) {
  if (msg.includes("Invalid login credentials")) return "Email o contraseña incorrectos.";
  if (msg.includes("User already registered")) return "Ya existe una cuenta con ese email.";
  if (msg.includes("Password should be at least")) return "La contraseña debe tener al menos 6 caracteres.";
  return msg;
}
