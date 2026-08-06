import { AnfitrionAuthForm } from "@/components/anfitrion/AuthForm";
import { getAppConfig } from "@/lib/queries-config";

export default async function AnfitrionRegistroPage() {
  const config = await getAppConfig();

  if (!config.registroAnfitrionesAbierto) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-2 px-6 text-center">
        <span className="text-3xl">🚧</span>
        <h1 className="text-lg font-medium">Registro de anfitriones cerrado temporalmente</h1>
        <p className="max-w-xs text-sm text-neutral-500">Vuelve a intentarlo más tarde.</p>
      </div>
    );
  }

  return <AnfitrionAuthForm mode="registro" />;
}
