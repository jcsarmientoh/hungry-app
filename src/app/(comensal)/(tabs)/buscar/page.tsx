"use client";

import { IconMapPin, IconSearch, IconSparkles, IconAdjustments, IconChevronDown, IconX, IconArrowUpLeft } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BackHeader } from "@/components/comensal/BackHeader";
import {
  FILTRO_OPCIONES,
  IA_CHIP_DEFS,
  IA_CHIP_VACIO,
  SUGERENCIAS,
  chipsToFiltros,
  filtrosManualesToFiltros,
  interpretarIA,
  type IaChips,
} from "@/lib/busqueda-data";
import { buscarEstablecimientos, type ResultadoBusqueda } from "@/lib/queries-client";

const UBICACIONES = ["Calle 67, Chapinero", "Park Way", "Zona G", "Av. Chile", "Circunvalar"];

type IaState = "empty" | "thinking" | "result";

export default function BuscarPage() {
  const [modo, setModo] = useState<"ia" | "filtros">("ia");
  const [valor, setValor] = useState("");
  const [iaState, setIaState] = useState<IaState>("empty");
  const [iaChips, setIaChips] = useState<IaChips>(IA_CHIP_VACIO);
  const [filtrosActivos, setFiltrosActivos] = useState<Record<string, string>>({});
  const [ubicacionIdx, setUbicacionIdx] = useState(0);
  const [resultados, setResultados] = useState<ResultadoBusqueda[]>([]);
  const [buscando, setBuscando] = useState(false);
  const thinkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (thinkTimer.current) clearTimeout(thinkTimer.current);
  }, []);

  async function ejecutarBusquedaIA(chips: IaChips, texto: string) {
    setBuscando(true);
    const tieneFiltros = Object.values(chips).some((v) => v !== null);
    // Si la IA logró interpretar filtros estructurados, no usamos además la frase
    // completa como texto libre (no coincidiría por nombre/descripción).
    const r = await buscarEstablecimientos(tieneFiltros ? "" : texto, chipsToFiltros(chips));
    setResultados(r);
    setBuscando(false);
  }

  function correr(val: string) {
    setValor(val);
    if (thinkTimer.current) clearTimeout(thinkTimer.current);
    if (val.trim().length > 2) {
      setIaState("thinking");
      thinkTimer.current = setTimeout(() => {
        const chips = interpretarIA(val);
        setIaChips(chips);
        setIaState("result");
        ejecutarBusquedaIA(chips, val);
      }, 1200);
    } else {
      setIaState("empty");
    }
  }

  function usarSugerencia(text: string) {
    setValor(text);
    setIaState("thinking");
    setTimeout(() => {
      const chips = interpretarIA(text);
      setIaChips(chips);
      setIaState("result");
      ejecutarBusquedaIA(chips, text);
    }, 900);
  }

  function toggleIaChip(key: keyof IaChips, val: string) {
    setIaChips((prev) => {
      const next = { ...prev, [key]: prev[key] === val ? null : val };
      ejecutarBusquedaIA(next, valor);
      return next;
    });
  }

  function toggleFiltroChip(key: string, val: string) {
    setFiltrosActivos((prev) => {
      const next = { ...prev };
      if (next[key] === val) delete next[key];
      else next[key] = val;
      if (Object.keys(next).length > 0) {
        setBuscando(true);
        buscarEstablecimientos("", filtrosManualesToFiltros(next)).then((r) => {
          setResultados(r);
          setBuscando(false);
        });
      }
      return next;
    });
  }

  const tieneAlgo = Object.values(iaChips).some((v) => v !== null);

  return (
    <>
      <BackHeader
        title="Buscar"
        right={
          <div className="flex gap-0.5 rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] p-0.5">
            <button
              onClick={() => setModo("ia")}
              className="flex items-center gap-1 rounded-[var(--border-radius-md)] px-3 py-1 text-[11px]"
              style={modo === "ia" ? { background: "var(--color-background-primary)", fontWeight: 500 } : { color: "var(--color-text-secondary)" }}
            >
              <IconSparkles size={13} /> IA
            </button>
            <button
              onClick={() => setModo("filtros")}
              className="flex items-center gap-1 rounded-[var(--border-radius-md)] px-3 py-1 text-[11px]"
              style={modo === "filtros" ? { background: "var(--color-background-primary)", fontWeight: 500 } : { color: "var(--color-text-secondary)" }}
            >
              <IconAdjustments size={13} /> Filtros
            </button>
          </div>
        }
      />

      <div className="border-b px-4 pb-3 pt-2.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}>
        <div className="relative">
          <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#C8870A]" />
          <input
            value={valor}
            onChange={(e) => correr(e.target.value)}
            placeholder="¿Qué se te antoja hoy?"
            className="w-full rounded-[var(--border-radius-lg)] border-[1.5px] border-[#C8870A] py-2.5 pl-9 pr-9 text-[13px] outline-none"
          />
          {valor && (
            <button onClick={() => correr("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]">
              <IconX size={16} />
            </button>
          )}
        </div>
        <button
          onClick={() => setUbicacionIdx((i) => (i + 1) % UBICACIONES.length)}
          className="mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]"
          style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)", color: "var(--color-text-secondary)" }}
        >
          <IconMapPin size={12} color="#C8870A" />
          {UBICACIONES[ubicacionIdx]}
          <IconChevronDown size={12} />
        </button>
      </div>

      <div className="flex flex-col gap-3 px-4 py-3">
        {modo === "ia" ? (
          <>
            {iaState === "empty" && (
              <>
                <div className="flex flex-col items-center gap-2 py-8 text-center">
                  <span className="text-4xl">✨</span>
                  <div className="text-sm font-medium italic">¿Qué se te antoja hoy?</div>
                  <div className="max-w-[220px] text-xs" style={{ color: "var(--color-text-secondary)" }}>
                    Escribe en lenguaje natural y buscamos en tiempo real entre los establecimientos activos
                  </div>
                </div>
                <div className="text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                  Búsquedas frecuentes
                </div>
                <div className="flex flex-col gap-1">
                  {SUGERENCIAS.map((s) => (
                    <button
                      key={s.text}
                      onClick={() => usarSugerencia(s.text)}
                      className="flex items-center gap-2.5 rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] px-2.5 py-2 text-left"
                    >
                      <span className="text-base">{s.icon}</span>
                      <span className="flex-1 text-xs">{s.text}</span>
                      <IconArrowUpLeft size={14} color="var(--color-text-secondary)" />
                    </button>
                  ))}
                </div>
              </>
            )}

            {iaState === "thinking" && (
              <>
                <div className="flex items-center gap-2.5 rounded-[var(--border-radius-lg)] bg-[var(--color-background-secondary)] px-3.5 py-3">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#C8870A]" />
                  <span className="text-xs italic" style={{ color: "var(--color-text-secondary)" }}>
                    Entendiendo lo que buscas...
                  </span>
                </div>
                <div className="flex flex-col gap-1 opacity-40">
                  {SUGERENCIAS.slice(0, 3).map((s) => (
                    <div key={s.text} className="flex items-center gap-2.5 rounded-[var(--border-radius-md)] bg-[var(--color-background-secondary)] px-2.5 py-2">
                      <span className="text-base">{s.icon}</span>
                      <span className="text-xs">{s.text}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {iaState === "result" && (
              <>
                <div
                  className="rounded-[var(--border-radius-lg)] border border-[#FCD34D] p-3.5"
                  style={{ background: "linear-gradient(135deg,#FFFBEB,#FFF8F0)" }}
                >
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-[#78350F]">
                    <IconSparkles size={14} color="#C8870A" /> Entendí que buscas:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {IA_CHIP_DEFS.map((cd) => {
                      const val = iaChips[cd.key];
                      return (
                        <button
                          key={cd.key}
                          onClick={() => toggleIaChip(cd.key, val ?? cd.opts[0])}
                          className="rounded-full border px-2.5 py-1 text-[11px]"
                          style={
                            val
                              ? { background: "#C8870A", color: "#fff", borderColor: "#C8870A" }
                              : { background: "#fff", color: "#78350F", borderColor: "#FCD34D" }
                          }
                        >
                          {val ? `✓ ${val} ×` : `+ ${cd.label}`}
                        </button>
                      );
                    })}
                  </div>
                  {!tieneAlgo && (
                    <div className="mt-1.5 text-[11px] text-[#92400E]">
                      No pude interpretar filtros específicos — mostrando resultados por texto libre.
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                    {buscando ? "Buscando..." : `${resultados.length} resultados`}
                  </span>
                </div>

                {!buscando && resultados.length === 0 && (
                  <div className="flex flex-col items-center gap-2 py-8 text-center">
                    <span className="text-4xl">😕</span>
                    <div className="text-sm font-medium italic">Sin resultados</div>
                    <div className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                      Intenta con otros filtros o amplía la búsqueda
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-2.5">
                  {resultados.map((r) => (
                    <ResultadoCard key={r.id} r={r} />
                  ))}
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              {Object.entries(FILTRO_OPCIONES).map(([key, grupo]) => (
                <div key={key}>
                  <div className="mb-1 text-[11px] font-medium" style={{ color: "var(--color-text-secondary)" }}>
                    {grupo.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {grupo.opts.map((opt) => {
                      const active = filtrosActivos[key] === opt;
                      return (
                        <button
                          key={opt}
                          onClick={() => toggleFiltroChip(key, opt)}
                          className="rounded-full border px-2.5 py-1 text-[11px]"
                          style={
                            active
                              ? { background: "#3B1A06", color: "#F5C842", borderColor: "#3B1A06" }
                              : { background: "var(--color-background-secondary)", color: "var(--color-text-secondary)", borderColor: "var(--color-border-tertiary)" }
                          }
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {Object.keys(filtrosActivos).length > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                    {buscando ? "Buscando..." : `${resultados.length} resultados`}
                  </span>
                  <button
                    onClick={() => {
                      setFiltrosActivos({});
                      setResultados([]);
                    }}
                    className="text-xs"
                    style={{ color: "var(--color-text-secondary)" }}
                  >
                    Limpiar
                  </button>
                </div>
                <div className="flex flex-col gap-2.5">
                  {resultados.map((r) => (
                    <ResultadoCard key={r.id} r={r} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}

function ResultadoCard({ r }: { r: ResultadoBusqueda }) {
  return (
    <Link
      href={`/establecimiento/${r.id}`}
      className="flex gap-2.5 rounded-[var(--border-radius-lg)] border p-3"
      style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
    >
      <div
        className="relative flex h-[60px] w-[60px] flex-shrink-0 items-center justify-center rounded-[var(--border-radius-md)] text-2xl"
        style={{ background: "var(--color-background-secondary)" }}
      >
        {r.emoji}
        <span className={`absolute bottom-0.5 right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${r.abierto ? "bg-green-500" : "bg-red-500"}`} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium">{r.nombre}</div>
        <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
          {r.tipo}
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {r.tags.map((t) => (
            <span
              key={t}
              className="rounded-full border px-1.5 py-0.5 text-[9px]"
              style={{ background: "var(--color-background-secondary)", borderColor: "var(--color-border-tertiary)", color: "var(--color-text-secondary)" }}
            >
              {t}
            </span>
          ))}
        </div>
        {r.precio && (
          <div className="mt-1.5 flex items-center justify-end">
            <span className="text-[11px] font-medium text-[#C8870A]">{r.precio}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
