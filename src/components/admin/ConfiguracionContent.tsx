"use client";

import { IconInfoCircle } from "@tabler/icons-react";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, Toggle } from "@/components/admin/ui";
import type { AppConfig } from "@/lib/queries-config";
import { actualizarConfig } from "@/lib/queries-admin-client";

const ADMIN_INTEGRACIONES = [
  { nombre: "Wompi", desc: "Pasarela de pagos", estado: "pendiente" as const },
  { nombre: "Mapbox", desc: "Mapas y geolocalización", estado: "pendiente" as const },
  { nombre: "Claude API", desc: "Búsqueda con IA y generación de contenido", estado: "conectado" as const },
  { nombre: "WhatsApp Business API", desc: "Notificaciones y avisos del día", estado: "pendiente" as const },
  { nombre: "PostHog", desc: "Analítica de comportamiento", estado: "pendiente" as const },
  { nombre: "Resend", desc: "Correos transaccionales", estado: "pendiente" as const },
];

function InfoBanner({ children }: { children: ReactNode }) {
  return (
    <div className="mb-3 flex items-center gap-1.5 rounded-lg p-2.5 text-[11px]" style={{ background: "#EFF6FF", color: "#1E3A5F" }}>
      <IconInfoCircle size={14} className="flex-shrink-0" />
      {children}
    </div>
  );
}

type TabId = "general" | "comisiones" | "notificaciones" | "integraciones" | "usuarios" | "idiomas" | "log" | "peligro";

const TABS: { id: TabId; label: string }[] = [
  { id: "general", label: "General" },
  { id: "comisiones", label: "Comisiones" },
  { id: "notificaciones", label: "Notificaciones" },
  { id: "integraciones", label: "Integraciones" },
  { id: "usuarios", label: "Usuarios admin" },
  { id: "idiomas", label: "Idiomas" },
  { id: "log", label: "Log de cambios" },
  { id: "peligro", label: "Zona de peligro" },
];

const INTEGRACION_TONE: Record<string, { background: string; color: string; label: string }> = {
  conectado: { background: "#F0FDF4", color: "#166534", label: "Conectado" },
  pendiente: { background: "#FFFBEB", color: "#92400E", label: "Pendiente" },
  error: { background: "#FEF2F2", color: "#991B1B", label: "Error" },
};

function SettingRow({ label, desc, children }: { label: string; desc?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b py-3 last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
      <div>
        <div className="text-xs font-medium">{label}</div>
        {desc && <div className="mt-0.5 text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{desc}</div>}
      </div>
      {children}
    </div>
  );
}

function NumInput({ defaultValue, suffix }: { defaultValue: number; suffix?: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <input type="number" defaultValue={defaultValue} className="w-20 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
      {suffix && <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{suffix}</span>}
    </div>
  );
}

export function ConfiguracionContent({
  log,
  usuarios,
  config,
}: {
  log: { texto: string; fecha: string }[];
  usuarios: { id: string; nombre: string }[];
  config: AppConfig;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("general");
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    mantenimiento: false, aprobacionManual: true, transferAuto: true,
    n1: true, n2: true, n3: false, n4: true, n5: true, n6: false, n7: true, n8: true, n9: false,
    es: true, en: true, pt: false, fr: false, ia: true,
  });
  const t = (key: string) => (v: boolean) => setToggles((prev) => ({ ...prev, [key]: v }));

  const [trialDias, setTrialDias] = useState(String(config.trialDiasGratis));
  const [premiumPrecio, setPremiumPrecio] = useState(String(config.premiumPrecioMensual));
  const [guardandoConfig, setGuardandoConfig] = useState<string | null>(null);

  async function onToggleRegistro(key: "registro_anfitriones_abierto" | "registro_comensales_abierto", value: boolean, descripcion: string) {
    await actualizarConfig(key, value, descripcion);
    router.refresh();
  }

  async function onGuardarTrial() {
    const n = Number(trialDias);
    if (Number.isNaN(n)) return;
    setGuardandoConfig("trial");
    await actualizarConfig("trial_dias_gratis", n, `los días de trial gratis a ${n}`);
    setGuardandoConfig(null);
    router.refresh();
  }

  async function onGuardarPremium() {
    const n = Number(premiumPrecio);
    if (Number.isNaN(n)) return;
    setGuardandoConfig("premium");
    await actualizarConfig("premium_precio_mensual", n, `el precio de Premium comensal a $${n}`);
    setGuardandoConfig(null);
    router.refresh();
  }

  return (
    <>
      <TopBar title="Configuración" right={<Btn variant="primary">Guardar cambios</Btn>} />

      <div className="flex flex-1 gap-3.5 overflow-hidden p-5">
        <div className="flex w-[180px] flex-shrink-0 flex-col gap-0.5">
          {TABS.map((tb) => (
            <button
              key={tb.id}
              onClick={() => setTab(tb.id)}
              className="rounded-lg px-3 py-2 text-left text-xs transition-colors"
              style={tab === tb.id ? { background: "#FFFBEB", color: "#92400E", fontWeight: 500 } : { color: "var(--color-text-secondary)" }}
            >
              {tb.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {tab === "general" && (
            <div className="flex flex-col gap-3.5">
              <Card title="General">
                <SettingRow label="Registro de anfitriones abierto" desc="Permitir nuevas cuentas de negocio">
                  <Toggle on={config.registroAnfitrionesAbierto} onChange={(v) => onToggleRegistro("registro_anfitriones_abierto", v, `el registro de anfitriones a ${v ? "abierto" : "cerrado"}`)} />
                </SettingRow>
                <SettingRow label="Registro de comensales abierto">
                  <Toggle on={config.registroComensalesAbierto} onChange={(v) => onToggleRegistro("registro_comensales_abierto", v, `el registro de comensales a ${v ? "abierto" : "cerrado"}`)} />
                </SettingRow>
                <SettingRow label="Días de trial gratis" desc="Antes de empezar a cobrar mensualidad — se ve en Anfitrión → Mi suscripción">
                  <div className="flex items-center gap-1.5">
                    <input type="number" value={trialDias} onChange={(e) => setTrialDias(e.target.value)} className="w-20 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
                    <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>días</span>
                    <button onClick={onGuardarTrial} disabled={guardandoConfig === "trial"} className="text-[10px] underline" style={{ color: "#C8870A" }}>guardar</button>
                  </div>
                </SettingRow>
              </Card>

              <Card title="Otros ajustes generales">
                <InfoBanner>Ilustrativo — no cambian nada todavía en el resto de la app.</InfoBanner>
                <SettingRow label="Nombre de la plataforma" desc="Se muestra en la app y correos"><input defaultValue="hungry." className="w-40 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
                <SettingRow label="Ciudad activa"><input defaultValue="Bogotá" className="w-40 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
                <SettingRow label="Correo de soporte"><input defaultValue="soporte@hungry.app" className="w-48 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
                <SettingRow label="WhatsApp de soporte"><input defaultValue="+57 300 000 0000" className="w-40 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
                <SettingRow label="Aprobación manual de perfiles" desc="Un admin debe aprobar cada anfitrión nuevo"><Toggle on={toggles.aprobacionManual} onChange={t("aprobacionManual")} /></SettingRow>
                <SettingRow label="Transferencia automática diaria" desc="Pagar a anfitriones cada noche 8pm"><Toggle on={toggles.transferAuto} onChange={t("transferAuto")} /></SettingRow>
              </Card>
            </div>
          )}

          {tab === "comisiones" && (
            <div className="flex flex-col gap-3.5">
              <Card title="Comisiones">
                <InfoBanner>
                  La comisión por plan ya es real — edítala desde <a href="/admin/planes" className="font-medium underline">Planes y precios</a>.
                </InfoBanner>
                <SettingRow label="Precio mensual Premium comensal" desc="Se ve en Comensal → Mi perfil">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>$</span>
                    <input type="number" value={premiumPrecio} onChange={(e) => setPremiumPrecio(e.target.value)} className="w-24 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} />
                    <span className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>/mes</span>
                    <button onClick={onGuardarPremium} disabled={guardandoConfig === "premium"} className="text-[10px] underline" style={{ color: "#C8870A" }}>guardar</button>
                  </div>
                </SettingRow>
              </Card>

              <Card title="Otros ajustes de comisiones">
                <InfoBanner>Ilustrativo — el rango de descuento ya se aplica vía CHECK constraints en la base de datos, y no hay flujo de denuncia de bypass ni redención con temporizador todavía.</InfoBanner>
                <SettingRow label="Descuento mínimo permitido"><NumInput defaultValue={5} suffix="%" /></SettingRow>
                <SettingRow label="Descuento máximo permitido"><NumInput defaultValue={60} suffix="%" /></SettingRow>
                <SettingRow label="Premio por denuncia de bypass" desc="Recompensa al comensal que reporta cobro fuera de la app"><NumInput defaultValue={10000} suffix="COP" /></SettingRow>
                <SettingRow label="Tiempo mínimo redención promo"><NumInput defaultValue={15} suffix="min" /></SettingRow>
                <SettingRow label="Tiempo máximo redención promo"><NumInput defaultValue={120} suffix="min" /></SettingRow>
              </Card>
            </div>
          )}

          {tab === "notificaciones" && (
            <Card title="Notificaciones">
              <InfoBanner>Ilustrativo — no hay motor de notificaciones push/email conectado todavía.</InfoBanner>
              {[
                ["n1", "Nueva promo cerca del comensal"],
                ["n2", "Recordatorio de racha semanal"],
                ["n3", "Alerta de bypass detectado"],
                ["n4", "Suspensión de anfitrión"],
                ["n5", "Nueva reseña recibida"],
                ["n6", "Reporte de contenido"],
                ["n7", "Pago pendiente de transferir"],
                ["n8", "Zona lista para activación"],
                ["n9", "Resumen semanal a admins"],
              ].map(([key, label]) => (
                <SettingRow key={key} label={label}><Toggle on={toggles[key]} onChange={t(key)} /></SettingRow>
              ))}
            </Card>
          )}

          {tab === "integraciones" && (
            <Card title="Integraciones">
              <div className="flex flex-col gap-2">
                {ADMIN_INTEGRACIONES.map((i) => {
                  const tone = INTEGRACION_TONE[i.estado];
                  return (
                    <div key={i.nombre} className="flex items-center justify-between rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                      <div>
                        <div className="text-xs font-medium">{i.nombre}</div>
                        <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{i.desc}</div>
                      </div>
                      <span className="rounded-full px-2 py-0.5 text-[10px]" style={tone}>{tone.label}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {tab === "usuarios" && (
            <Card title="Usuarios admin">
              <InfoBanner>Ilustrativo el botón de invitar — hoy un nuevo admin solo puede sumarse si aún no existe ninguno (ver /admin/registro).</InfoBanner>
              <div className="flex flex-col gap-2">
                {usuarios.map((u) => (
                  <div key={u.id} className="flex items-center gap-2.5 rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-medium text-white" style={{ background: "#C8870A" }}>
                      {u.nombre.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 text-xs font-medium">{u.nombre}</div>
                    <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: "#DBEAFE", color: "#1E40AF" }}>Admin</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === "idiomas" && (
            <Card title="Idiomas">
              <InfoBanner>Ilustrativo — no hay tabla de configuración de idiomas todavía.</InfoBanner>
              <SettingRow label="Español" desc="Idioma por defecto"><Toggle on={toggles.es} onChange={t("es")} /></SettingRow>
              <SettingRow label="English"><Toggle on={toggles.en} onChange={t("en")} /></SettingRow>
              <SettingRow label="Português"><Toggle on={toggles.pt} onChange={t("pt")} /></SettingRow>
              <SettingRow label="Français"><Toggle on={toggles.fr} onChange={t("fr")} /></SettingRow>
              <SettingRow label="Traducción automática con IA" desc="Traduce reseñas y descripciones al vuelo"><Toggle on={toggles.ia} onChange={t("ia")} /></SettingRow>
            </Card>
          )}

          {tab === "log" && (
            <Card title="Log de cambios">
              {log.length === 0 ? (
                <p className="py-6 text-center text-xs" style={{ color: "var(--color-text-secondary)" }}>Sin cambios registrados todavía.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {log.map((l, i) => (
                    <div key={i} className="flex items-start gap-2 border-b py-2 text-[11px] last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                      <span className="w-24 flex-shrink-0" style={{ color: "var(--color-text-secondary)" }}>{l.fecha}</span>
                      <span>{l.texto}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === "peligro" && (
            <Card title="Zona de peligro" className="border-red-200">
              <InfoBanner>Ilustrativo — ninguno de estos botones ejecuta una acción real todavía.</InfoBanner>
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between rounded-lg p-3" style={{ background: "#FEF2F2" }}>
                  <div>
                    <div className="text-xs font-medium" style={{ color: "#7F1D1D" }}>Modo mantenimiento</div>
                    <div className="text-[11px]" style={{ color: "#991B1B" }}>La app queda inaccesible para comensales y anfitriones.</div>
                  </div>
                  <Btn variant="danger">Activar</Btn>
                </div>
                <div className="flex items-center justify-between rounded-lg p-3" style={{ background: "#FEF2F2" }}>
                  <div>
                    <div className="text-xs font-medium" style={{ color: "#7F1D1D" }}>Suspender todos los morosos</div>
                    <div className="text-[11px]" style={{ color: "#991B1B" }}>Suspende de inmediato a todos los anfitriones con pago vencido.</div>
                  </div>
                  <Btn variant="danger">Ejecutar</Btn>
                </div>
                <div className="flex items-center justify-between rounded-lg p-3" style={{ background: "#FEF2F2" }}>
                  <div>
                    <div className="text-xs font-medium" style={{ color: "#7F1D1D" }}>Limpiar caché</div>
                    <div className="text-[11px]" style={{ color: "#991B1B" }}>Fuerza a todos los clientes a recargar datos frescos.</div>
                  </div>
                  <Btn variant="danger">Limpiar</Btn>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
