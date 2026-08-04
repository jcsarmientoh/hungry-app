export function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 py-16 text-center">
      <span className="text-3xl">🚧</span>
      <p className="text-sm font-medium">{title}</p>
      <p className="max-w-[240px] text-xs" style={{ color: "var(--color-text-secondary)" }}>
        Esta pantalla existe como mockup en app_recuperada/03_comensal — falta portarla a componente real.
      </p>
    </div>
  );
}
