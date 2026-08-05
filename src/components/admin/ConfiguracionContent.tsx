"use client";

import { useState, type ReactNode } from "react";
import { TopBar } from "@/components/admin/TopBar";
import { Btn, Card, Toggle } from "@/components/admin/ui";
import { ADMIN_INTEGRACIONES, ADMIN_LOG_CAMBIOS, ADMIN_USUARIOS } from "@/lib/admin-mock-data";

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

export function ConfiguracionContent() {
  const [tab, setTab] = useState<TabId>("general");
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    mantenimiento: false, registroAnfitriones: true, registroComensales: true, aprobacionManual: true, transferAuto: true,
    n1: true, n2: true, n3: false, n4: true, n5: true, n6: false, n7: true, n8: true, n9: false,
    es: true, en: true, pt: false, fr: false, ia: true,
  });
  const t = (key: string) => (v: boolean) => setToggles((prev) => ({ ...prev, [key]: v }));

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
            <Card title="General">
              <SettingRow label="Nombre de la plataforma" desc="Se muestra en la app y correos"><input defaultValue="hungry." className="w-40 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
              <SettingRow label="Ciudad activa"><input defaultValue="Bogotá" className="w-40 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
              <SettingRow label="Correo de soporte"><input defaultValue="soporte@hungry.app" className="w-48 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
              <SettingRow label="WhatsApp de soporte"><input defaultValue="+57 300 000 0000" className="w-40 rounded-lg border px-2 py-1 text-xs outline-none" style={{ borderColor: "var(--color-border-tertiary)", background: "var(--color-background-secondary)" }} /></SettingRow>
              <SettingRow label="Registro de anfitriones abierto" desc="Permitir nuevas cuentas de negocio"><Toggle on={toggles.registroAnfitriones} onChange={t("registroAnfitriones")} /></SettingRow>
              <SettingRow label="Registro de comensales abierto"><Toggle on={toggles.registroComensales} onChange={t("registroComensales")} /></SettingRow>
              <SettingRow label="Aprobación manual de perfiles" desc="Un admin debe aprobar cada anfitrión nuevo"><Toggle on={toggles.aprobacionManual} onChange={t("aprobacionManual")} /></SettingRow>
              <SettingRow label="Meses de trial gratis" desc="Antes de empezar a cobrar mensualidad"><NumInput defaultValue={2} suffix="meses" /></SettingRow>
              <SettingRow label="Transferencia automática diaria" desc="Pagar a anfitriones cada noche 8pm"><Toggle on={toggles.transferAuto} onChange={t("transferAuto")} /></SettingRow>
            </Card>
          )}

          {tab === "comisiones" && (
            <Card title="Comisiones">
              <SettingRow label="Comisión plan Gratuito"><NumInput defaultValue={8} suffix="%" /></SettingRow>
              <SettingRow label="Comisión plan Básico"><NumInput defaultValue={7} suffix="%" /></SettingRow>
              <SettingRow label="Comisión plan Estándar"><NumInput defaultValue={5} suffix="%" /></SettingRow>
              <SettingRow label="Comisión plan Pro"><NumInput defaultValue={4} suffix="%" /></SettingRow>
              <SettingRow label="Descuento mínimo permitido"><NumInput defaultValue={5} suffix="%" /></SettingRow>
              <SettingRow label="Descuento máximo permitido"><NumInput defaultValue={60} suffix="%" /></SettingRow>
              <SettingRow label="Descuento Premium comensal"><NumInput defaultValue={10} suffix="%" /></SettingRow>
              <SettingRow label="Premio por denuncia de bypass" desc="Recompensa al comensal que reporta cobro fuera de la app"><NumInput defaultValue={10000} suffix="COP" /></SettingRow>
              <SettingRow label="Tiempo mínimo redención promo"><NumInput defaultValue={15} suffix="min" /></SettingRow>
              <SettingRow label="Tiempo máximo redención promo"><NumInput defaultValue={120} suffix="min" /></SettingRow>
            </Card>
          )}

          {tab === "notificaciones" && (
            <Card title="Notificaciones">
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
            <Card title="Usuarios admin" action={<Btn variant="primary">Invitar usuario</Btn>}>
              <div className="flex flex-col gap-2">
                {ADMIN_USUARIOS.map((u) => (
                  <div key={u.id} className="flex items-center gap-2.5 rounded-lg p-2.5" style={{ background: "var(--color-background-secondary)" }}>
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-medium text-white" style={{ background: "#C8870A" }}>
                      {u.nombre.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-medium">{u.nombre}</div>
                      <div className="text-[11px]" style={{ color: "var(--color-text-secondary)" }}>{u.email}</div>
                    </div>
                    <span className="rounded-full px-2 py-0.5 text-[10px]" style={{ background: "#DBEAFE", color: "#1E40AF" }}>{u.rol}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === "idiomas" && (
            <Card title="Idiomas">
              <SettingRow label="Español" desc="Idioma por defecto"><Toggle on={toggles.es} onChange={t("es")} /></SettingRow>
              <SettingRow label="English"><Toggle on={toggles.en} onChange={t("en")} /></SettingRow>
              <SettingRow label="Português"><Toggle on={toggles.pt} onChange={t("pt")} /></SettingRow>
              <SettingRow label="Français"><Toggle on={toggles.fr} onChange={t("fr")} /></SettingRow>
              <SettingRow label="Traducción automática con IA" desc="Traduce reseñas y descripciones al vuelo"><Toggle on={toggles.ia} onChange={t("ia")} /></SettingRow>
            </Card>
          )}

          {tab === "log" && (
            <Card title="Log de cambios">
              <div className="flex flex-col gap-2">
                {ADMIN_LOG_CAMBIOS.map((l, i) => (
                  <div key={i} className="flex items-start gap-2 border-b py-2 text-[11px] last:border-b-0" style={{ borderColor: "var(--color-border-tertiary)" }}>
                    <span className="w-16 flex-shrink-0" style={{ color: "var(--color-text-secondary)" }}>{l.hora}</span>
                    <span><strong>{l.usuario}</strong> {l.texto}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === "peligro" && (
            <Card title="Zona de peligro" className="border-red-200">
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
