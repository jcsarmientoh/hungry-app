"use client";

import { useState } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, Toggle } from "@/components/admin/ui";
import { ADMIN_MULTISEDE, ADMIN_PLANES } from "@/lib/admin-mock-data";

function fmt(n: number) {
  return n === 0 ? "Gratis" : "$" + n.toLocaleString("es-CO");
}

export function PlanesContent() {
  const [anual, setAnual] = useState(false);
  const [premiumPrecio, setPremiumPrecio] = useState(9_900);

  return (
    <>
      <TopBar
        title="Planes y precios"
        right={
          <>
            <Btn>Historial de cambios</Btn>
            <Btn variant="primary">Guardar cambios</Btn>
          </>
        }
      />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: anual ? "var(--color-text-secondary)" : undefined, fontWeight: anual ? 400 : 500 }}>Mensual</span>
          <Toggle on={anual} onChange={setAnual} />
          <span className="text-xs" style={{ color: anual ? undefined : "var(--color-text-secondary)", fontWeight: anual ? 500 : 400 }}>Anual (2 meses gratis)</span>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {ADMIN_PLANES.map((p) => {
            const precio = anual ? p.precioMes * 10 : p.precioMes;
            return (
              <div key={p.id} className="flex flex-col overflow-hidden rounded-xl border" style={p.destacado ? { borderColor: "#C8870A", boxShadow: "0 0 0 1px #C8870A" } : { borderColor: "var(--color-border-tertiary)" }}>
                <div className="border-b p-3.5" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }}>
                  <div className="mb-1.5 h-3.5 text-[9px] font-medium" style={{ color: p.color }}>{p.destacado ? "✦ MÁS POPULAR" : ""}</div>
                  <div className="text-sm font-medium" style={{ color: p.color }}>{p.nombre}</div>
                  <div className="mt-1 text-xl font-medium leading-none">{fmt(precio)}</div>
                  {precio > 0 && <div className="mt-0.5 text-[10px]" style={{ color: "var(--color-text-secondary)" }}>{anual ? "/año" : "/mes"}</div>}
                  <div className="mt-2 flex items-center gap-1.5">
                    <input
                      type="number"
                      defaultValue={p.precioMes}
                      className="w-full rounded-lg border px-2 py-1 text-[11px] outline-none"
                      style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
                    />
                    <Btn>OK</Btn>
                  </div>
                </div>
                <div className="flex-1 p-3 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>
                  {p.features.map((f) => (
                    <div key={f.texto} className="flex items-start gap-1.5 py-1">
                      <span style={{ color: f.ok ? "#22C55E" : "var(--color-border-tertiary)" }}>{f.ok ? "✓" : "✕"}</span>
                      <span>{f.texto}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t p-3" style={{ borderColor: "var(--color-border-tertiary)" }}>
                  <div className="mb-2 text-center text-[10px]" style={{ color: "var(--color-text-secondary)" }}>
                    Comisión: <strong style={{ color: "var(--color-text-primary)" }}>{p.comisionPct}%</strong>
                  </div>
                  <Btn className="w-full justify-center">Editar features</Btn>
                </div>
              </div>
            );
          })}
        </div>

        <Card title="Descuentos multisede" action={<Btn>Editar</Btn>}>
          <div className="grid grid-cols-4 gap-2">
            {ADMIN_MULTISEDE.map((m) => (
              <div key={m.n} className="rounded-lg p-3 text-center" style={{ background: "var(--color-background-secondary)" }}>
                <div className="mb-1 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{m.n}</div>
                <div className="text-sm font-medium" style={{ color: "#166534" }}>{m.off}% off</div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Premium comensal">
          <div className="flex items-center justify-between rounded-lg p-3" style={{ background: "var(--color-background-secondary)" }}>
            <div>
              <div className="text-xs font-medium">Precio mensual Premium</div>
              <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>Afinidad IA, alertas anticipadas, favoritos ilimitados.</div>
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                value={premiumPrecio}
                onChange={(e) => setPremiumPrecio(Number(e.target.value))}
                className="w-24 rounded-lg border px-2 py-1.5 text-xs outline-none"
                style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-primary)" }}
              />
              <Btn variant="primary">Guardar</Btn>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
