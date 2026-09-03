// Cliente/helper compartido para llamar a la API de Claude — server-only.
// No tiene "use client" y no debe importarse jamás desde un Client Component:
// si algo lo intenta, Next.js debería fallar el build (el código de este
// archivo no puede terminar en el bundle del navegador).
//
// Deliberadamente sin el SDK oficial de @anthropic-ai — usa fetch nativo para
// no agregar una dependencia nueva a package.json en esta primera etapa.

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
const ANTHROPIC_VERSION = "2023-06-01";
const TIMEOUT_MS = 5000;

// Haiku: suficiente para extracción de intención/JSON estructurado, y es el
// modelo más barato y rápido de la familia — importa para una función que
// se puede llamar en cada búsqueda de cada comensal.
const MODEL = "claude-haiku-4-5-20251001";

// TEMPORAL — modo de prueba sin gastar créditos reales de la API, mientras
// la cuenta de Anthropic no tiene facturación configurada. Simula una
// respuesta de Claude con matching simple de palabras clave, para poder
// probar el resto de la tubería (armado de prompt, parseo de JSON,
// validación estricta en busqueda-actions.ts) sin llamar a la red.
// Quitar este bloque (y CLAUDE_MOCK_MODE de .env.local) cuando haya crédito
// real y se quiera probar la interpretación de Claude de verdad.
const MOCK_MODE = process.env.CLAUDE_MOCK_MODE === "true";

function respuestaMock(prompt: string): string {
  console.log("🔥 MOCK NUEVO EJECUTÁNDOSE:", prompt);

  return JSON.stringify({
    cocinas: ["Vegetariana"],
    tipo_promo: null,
    modalidad: null,
    presupuesto_max: null,
    terminos: [],
    confianza: 0.99,
  });
}

export interface ClaudeResult {
  ok: boolean;
  text: string | null;
  error: string | null;
}

export async function llamarClaude(prompt: string, maxTokens = 500): Promise<ClaudeResult> {
  if (MOCK_MODE) {
    console.warn("llamarClaude: CLAUDE_MOCK_MODE activo — no se llamó a la API real de Anthropic");
    return { ok: true, text: respuestaMock(prompt), error: null };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.error("llamarClaude: ANTHROPIC_API_KEY no configurada");
    return { ok: false, text: null, error: "Servicio de IA no configurado" };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: maxTokens,
        messages: [{ role: "user", content: prompt }],
      }),
      signal: controller.signal,
    });

if (!response.ok) {
  const errorBody = await response.text();

  console.error(
    "llamarClaude: respuesta no OK",
    response.status,
    errorBody
  );

  return {
    ok: false,
    text: null,
    error: `Anthropic respondió ${response.status}: ${errorBody.slice(0, 300)}`,
  };
}
    const json = await response.json();
    const text = json?.content?.[0]?.text;

    if (typeof text !== "string") {
      console.error("llamarClaude: respuesta sin contenido de texto", JSON.stringify(json).slice(0, 200));
      return { ok: false, text: null, error: "El servicio de IA devolvió una respuesta vacía" };
    }

    return { ok: true, text, error: null };
  } catch (err) {
  console.error("llamarClaude ERROR REAL:", err);

  const mensaje =
    err instanceof Error
      ? `${err.name}: ${err.message}`
      : String(err);

  return {
    ok: false,
    text: null,
    error: mensaje,
  };
  } finally {
    clearTimeout(timeoutId);
  }
}
