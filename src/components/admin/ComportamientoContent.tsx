"use client";

import { IconInfoCircle } from "@tabler/icons-react";
import { useState } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, HorizTabs, Kpi } from "@/components/admin/ui";
import {
  ADMIN_ABANDONO,
  ADMIN_BUSQUEDAS_FRECUENTES,
  ADMIN_DISPOSITIVOS,
  ADMIN_FEATURES_USO,
  ADMIN_FUNNEL,
  ADMIN_HEATMAP_HORAS,
  ADMIN_RUTAS,
} from "@/lib/admin-mock-data";

type Tab = "comensales" | "anfitriones";

export function ComportamientoContent() {
  const [tab, setTab] = useState<Tab>("comensales");

  return (
    <>
      <TopBar title="Comportamiento" right={<Btn>Exportar</Btn>} />

      <div className="flex flex-1 flex-col gap-3.5 overflow-y-auto p-5">
        <div className="flex items-center gap-2 rounded-xl border p-2.5 text-[11px]" style={{ background: "#EFF6FF", borderColor: "#BFDBFE", color: "#1E3A5F" }}>
          <IconInfoCircle size={14} className="flex-shrink-0" />
          Pantalla ilustrativa — esta analítica de comportamiento vendría de una herramienta de producto (ej. PostHog, ver Configuración → Integraciones), no de las tablas transaccionales de Supabase.
        </div>

        <HorizTabs tabs={[{ id: "comensales", label: "Comensales" }, { id: "anfitriones", label: "Anfitriones" }]} active={tab} onChange={setTab} />

        {tab === "anfitriones" ? (
          <Card>
            <p className="py-8 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>Sin datos de comportamiento de anfitriones todavía.</p>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2.5">
              <Kpi label="Sesiones esta semana" value="18.420" delta="↑ +2.340" />
              <Kpi label="Tiempo promedio/sesión" value="4m 32s" delta="↑ +48s" />
              <Kpi label="Tasa de rebote" value="28%" delta="↓ -4%" deltaTone="up" />
              <Kpi label="Acciones por sesión" value="6.8" delta="↑ +0.9" />
            </div>

            <div className="grid grid-cols-[1.4fr_1fr] gap-3.5">
              <Card title="Funnel de conversión">
                <div className="flex flex-col gap-2">
                  {ADMIN_FUNNEL.map((f, i) => (
                    <div key={f.paso} className="flex items-center gap-2.5">
                      <span className="w-40 flex-shrink-0 text-[11px]">{f.paso}</span>
                      <div className="h-5 flex-1 overflow-hidden rounded-md" style={{ background: "var(--color-background-secondary)" }}>
                        <div className="flex h-full items-center rounded-md px-2 text-[10px] font-medium text-white" style={{ width: `${f.pct}%`, background: "#C8870A" }}>
                          {f.pct}%
                        </div>
                      </div>
                      <span className="w-16 flex-shrink-0 text-right text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{f.count.toLocaleString("es-CO")}</span>
                      {i > 0 && (
                        <span className="w-14 flex-shrink-0 text-right text-[10px]" style={{ color: "#991B1B" }}>
                          -{Math.round(100 - (f.pct / ADMIN_FUNNEL[i - 1].pct) * 100)}%
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-3 rounded-lg p-2.5 text-[11px]" style={{ background: "#FFFBEB", color: "#78350F" }}>
                  67% abandona en el paso de Confirmar pago — el mayor punto de fricción del funnel.
                </div>
              </Card>

              <Card title="Dispositivos">
                <div className="grid grid-cols-2 gap-2">
                  {ADMIN_DISPOSITIVOS.map((d) => (
                    <div key={d.nombre} className="rounded-lg p-2.5 text-center" style={{ background: "var(--color-background-secondary)" }}>
                      <div className="text-lg font-medium">{d.pct}%</div>
                      <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>{d.nombre}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <Card title="Features más usadas">
                <div className="flex flex-col gap-2">
                  {ADMIN_FEATURES_USO.map((f) => (
                    <div key={f.nombre} className="flex items-center gap-2">
                      <div className="flex-1">
                        <div className="text-[11px] font-medium">{f.nombre}</div>
                        <div className="text-[10px]" style={{ color: "var(--color-text-secondary)" }}>{f.desc}</div>
                      </div>
                      <span className="text-xs font-medium" style={{ color: "#C8870A" }}>{f.pct}%</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="Búsquedas más frecuentes">
                <div className="flex flex-col gap-1.5">
                  {ADMIN_BUSQUEDAS_FRECUENTES.map((b) => (
                    <div key={b.query} className="flex items-center justify-between text-[11px]">
                      <span>&ldquo;{b.query}&rdquo;</span>
                      <span style={{ color: "var(--color-text-secondary)" }}>{b.veces}x</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <Card title="Actividad por hora del día">
              <div className="flex items-end gap-1">
                {ADMIN_HEATMAP_HORAS.map((h) => (
                  <div key={h.hora} className="flex flex-1 flex-col items-center gap-1">
                    <div className="w-full rounded-sm" style={{ height: 40, background: `rgba(200,135,10,${h.pct / 100})` }} title={`${h.pct}%`} />
                    <span className="text-[9px]" style={{ color: "var(--color-text-secondary)" }}>{h.hora}</span>
                  </div>
                ))}
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-3.5">
              <Card title="Rutas más comunes">
                <div className="flex flex-col gap-1.5">
                  {ADMIN_RUTAS.map((r) => (
                    <div key={r.ruta} className="flex items-center justify-between text-[11px]">
                      <span>{r.ruta}</span>
                      <span style={{ color: "var(--color-text-secondary)" }}>{r.pct}%</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="Puntos de abandono">
                <div className="flex flex-col gap-1.5">
                  {ADMIN_ABANDONO.map((a) => (
                    <div key={a.label} className="flex items-center justify-between text-[11px]">
                      <span>{a.label}</span>
                      <span style={{ color: "#991B1B" }}>{a.pct}%</span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}
