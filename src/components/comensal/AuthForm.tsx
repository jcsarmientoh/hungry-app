"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "registro" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ?? "/";

  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const supabase = createClient();

    if (mode === "registro") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nombre } },
      });
      if (error) {
        setError(traducirError(error.message));
        setLoading(false);
        return;
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(traducirError(error.message));
        setLoading(false);
        return;
      }
    }

    router.push(next);
    router.refresh();
  }

  return (
    <div className="flex flex-1 flex-col justify-center px-6 py-10" style={{ background: "var(--color-background-primary)" }}>
      <div className="mb-8 text-center">
        <span className="font-serif text-3xl italic tracking-tight text-[#3B1A06]">hungry.</span>
        <p className="mt-2 text-sm" style={{ color: "var(--color-text-secondary)" }}>
          {mode === "registro" ? "Crea tu cuenta para pagar y guardar tus promos" : "Inicia sesión para continuar"}
        </p>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        {mode === "registro" && (
          <div>
            <label className="mb-1 block text-xs font-medium">Nombre</label>
            <input
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full rounded-[var(--border-radius-lg)] border px-3.5 py-2.5 text-sm outline-none"
              style={{ borderColor: "var(--color-border-tertiary)" }}
              placeholder="Tu nombre"
            />
          </div>
        )}
        <div>
          <label className="mb-1 block text-xs font-medium">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-[var(--border-radius-lg)] border px-3.5 py-2.5 text-sm outline-none"
            style={{ borderColor: "var(--color-border-tertiary)" }}
            placeholder="tucorreo@ejemplo.com"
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
            className="w-full rounded-[var(--border-radius-lg)] border px-3.5 py-2.5 text-sm outline-none"
            style={{ borderColor: "var(--color-border-tertiary)" }}
            placeholder="Mínimo 6 caracteres"
          />
        </div>

        {error && <p className="text-xs text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-[var(--border-radius-lg)] bg-[#C8870A] py-3 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "Un momento..." : mode === "registro" ? "Crear cuenta" : "Iniciar sesión"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
        {mode === "registro" ? (
          <>
            ¿Ya tienes cuenta?{" "}
            <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-[#C8870A]">
              Inicia sesión
            </Link>
          </>
        ) : (
          <>
            ¿No tienes cuenta?{" "}
            <Link href={`/registro?next=${encodeURIComponent(next)}`} className="font-medium text-[#C8870A]">
              Regístrate gratis
            </Link>
          </>
        )}
      </p>

      <Link href={next} className="mt-4 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>
        Seguir navegando sin cuenta →
      </Link>
    </div>
  );
}

function traducirError(msg: string) {
  if (msg.includes("Invalid login credentials")) return "Email o contraseña incorrectos.";
  if (msg.includes("User already registered")) return "Ya existe una cuenta con ese email.";
  if (msg.includes("Password should be at least")) return "La contraseña debe tener al menos 6 caracteres.";
  return msg;
}
