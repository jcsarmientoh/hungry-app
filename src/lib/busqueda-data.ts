"use server";

// Primera integración real de IA para Plazigo.
//
// Esta Server Action interpreta la intención de búsqueda y devuelve
// filtros estructurados y validados.
//
// IMPORTANTE:
// - No consulta Supabase.
// - No ejecuta la búsqueda.
// - No reemplaza todavía interpretarIA().
// - Claude interpreta; el código valida y normaliza.

import { llamarClaude } from "@/lib/claude";

// -----------------------------------------------------------------------------
// TIPOS
// -----------------------------------------------------------------------------

export interface InterpretacionBusqueda {
  cocinas: string[];
  tipo_promo: string | null;
  modalidad: string | null;
  presupuesto_max: number | null;
  personas: number | null;
  terminos: string[];
  confianza: number;
}

export interface IaChips {
  cocina: string | null;
  tipoPromo: string | null;
  modalidad: string | null;
  presupuestoMax: number | null;
  personas: number | null;
}

// -----------------------------------------------------------------------------
// VALORES PERMITIDOS
// -----------------------------------------------------------------------------

const COCINAS_VALIDAS = [
  "Vegetariana",
  "Vegana",
  "Italiana",
  "Mexicana",
  "Colombiana",
  "Peruana",
  "Japonesa",
  "China",
  "Coreana",
  "Árabe",
  "India",
  "Mediterránea",
  "Americana",
  "Internacional",
];

const TIPOS_PROMO_VALIDOS = [
  "Happy Hour",
  "2x1",
  "Descuento",
  "Combo",
  "Menú ejecutivo",
  "Almuerzo",
  "Promoción",
];

const MODALIDADES_VALIDAS = [
  "Domicilio",
  "Para llevar",
  "En restaurante",
];

// -----------------------------------------------------------------------------
// UTILIDADES
// -----------------------------------------------------------------------------

function interpretacionVacia(): InterpretacionBusqueda {
  return {
    cocinas: [],
    tipo_promo: null,
    modalidad: null,
    presupuesto_max: null,
    personas: null,
    terminos: [],
    confianza: 0,
  };
}

function normalizarTexto(valor: unknown): string | null {
  if (typeof valor !== "string") {
    return null;
  }

  const texto = valor.trim();

  return texto.length > 0 ? texto : null;
}

function normalizarNumero(valor: unknown): number | null {
  if (typeof valor === "number" && Number.isFinite(valor)) {
    return valor;
  }

  if (typeof valor === "string") {
    const numero = Number(valor);

    if (Number.isFinite(numero)) {
      return numero;
    }
  }

  return null;
}

function normalizarConfianza(valor: unknown): number {
  const numero = normalizarNumero(valor);

  if (numero === null) {
    return 0;
  }

  return Math.min(1, Math.max(0, numero));
}

function buscarValorValido(
  valor: unknown,
  valoresPermitidos: string[]
): string | null {
  const texto = normalizarTexto(valor);

  if (!texto) {
    return null;
  }

  const encontrado = valoresPermitidos.find(
    (item) => item.toLowerCase() === texto.toLowerCase()
  );

  return encontrado ?? null;
}

function normalizarCocinas(valor: unknown): string[] {
  if (!Array.isArray(valor)) {
    return [];
  }

  const resultado: string[] = [];

  for (const item of valor) {
    const cocina = buscarValorValido(item, COCINAS_VALIDAS);

    if (cocina && !resultado.includes(cocina)) {
      resultado.push(cocina);
    }
  }

  return resultado;
}

// -----------------------------------------------------------------------------
// VALIDACIÓN Y NORMALIZACIÓN
// -----------------------------------------------------------------------------

function normalizarInterpretacion(
  datos: unknown
): InterpretacionBusqueda {
  if (!datos || typeof datos !== "object") {
    return interpretacionVacia();
  }

  const objeto = datos as Record<string, unknown>;

  const presupuesto = normalizarNumero(
    objeto.presupuesto_max
  );

  const personas = normalizarNumero(
    objeto.personas
  );

  const terminos = Array.isArray(objeto.terminos)
    ? objeto.terminos
        .filter(
          (item): item is string =>
            typeof item === "string"
        )
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

  return {
    cocinas: normalizarCocinas(objeto.cocinas),

    tipo_promo: buscarValorValido(
      objeto.tipo_promo,
      TIPOS_PROMO_VALIDOS
    ),

    modalidad: buscarValorValido(
      objeto.modalidad,
      MODALIDADES_VALIDAS
    ),

    presupuesto_max:
      presupuesto !== null && presupuesto >= 0
        ? presupuesto
        : null,

    personas:
      personas !== null && personas > 0
        ? Math.round(personas)
        : null,

    terminos,

    confianza: normalizarConfianza(
      objeto.confianza
    ),
  };
}

// -----------------------------------------------------------------------------
// CONVERSIÓN A CHIPS DE LA UI
// -----------------------------------------------------------------------------

export function interpretacionToIaChips(
  interpretacion: InterpretacionBusqueda
): IaChips {
  return {
    cocina:
      Array.isArray(interpretacion.cocinas) &&
      interpretacion.cocinas.length > 0
        ? interpretacion.cocinas[0]
        : null,

    tipoPromo:
      interpretacion.tipo_promo ?? null,

    modalidad:
      interpretacion.modalidad ?? null,

    presupuestoMax:
      interpretacion.presupuesto_max ?? null,

    personas:
      interpretacion.personas ?? null,
  };
}

// -----------------------------------------------------------------------------
// PROMPT
// -----------------------------------------------------------------------------

const SYSTEM_PROMPT = `
Eres el intérprete de búsqueda de PLAZIGO.

Tu función NO es buscar restaurantes.

Tu función es interpretar lo que el usuario quiere encontrar
y convertirlo en filtros estructurados.

Debes responder ÚNICAMENTE con JSON válido.

Estructura obligatoria:

{
  "cocinas": [],
  "tipo_promo": null,
  "modalidad": null,
  "presupuesto_max": null,
  "personas": null,
  "terminos": [],
  "confianza": 0
}

Reglas:

1. "cocinas" debe ser un array.

2. Si el usuario pide comida vegetariana:
   ["Vegetariana"]

3. Si no se identifica una cocina:
   []

4. "tipo_promo" debe ser null si no hay promoción.

5. "modalidad" debe ser null si no se especifica.

6. "presupuesto_max" debe ser un número o null.

7. "personas" debe ser un número entero o null.

8. "terminos" debe contener únicamente términos útiles
   para la búsqueda que no hayan podido convertirse
   en filtros estructurados.

9. "confianza" debe estar entre 0 y 1.

10. No inventes información.

11. No ejecutes ninguna búsqueda.

12. No agregues explicaciones fuera del JSON.

Ejemplos:

Usuario:
"Quiero comida vegetariana"

Respuesta:
{
  "cocinas": ["Vegetariana"],
  "tipo_promo": null,
  "modalidad": null,
  "presupuesto_max": null,
  "personas": null,
  "terminos": [],
  "confianza": 0.9
}

Usuario:
"Quiero un restaurante italiano con happy hour para 2 personas"

Respuesta:
{
  "cocinas": ["Italiana"],
  "tipo_promo": "Happy Hour",
  "modalidad": null,
  "presupuesto_max": null,
  "personas": 2,
  "terminos": [],
  "confianza": 0.95
}
`;

// -----------------------------------------------------------------------------
// FUNCIÓN PRINCIPAL
// -----------------------------------------------------------------------------

export async function interpretarBusquedaIA(
  texto: string
): Promise<InterpretacionBusqueda> {
  const textoLimpio = texto.trim();

  if (!textoLimpio) {
    return interpretacionVacia();
  }

  const prompt = `
${SYSTEM_PROMPT}

--------------------------------------------------

INTENCIÓN DEL USUARIO:

${textoLimpio}

--------------------------------------------------

Devuelve únicamente el JSON solicitado.
`;

  try {
    const respuesta = await llamarClaude(prompt);

    // -------------------------------------------------------------------------
    // llamarClaude() devuelve:
    //
    // {
    //   ok: boolean,
    //   text: string | null,
    //   error: string | null
    // }
    //
    // Por eso primero debemos comprobar "ok" y después usar "text".
    // -------------------------------------------------------------------------

    if (!respuesta.ok || !respuesta.text) {
      console.error(
        "PLAZIGO IA: error de Claude:",
        respuesta.error ?? "Respuesta vacía"
      );

      return interpretacionVacia();
    }

    // -------------------------------------------------------------------------
    // Parseamos ÚNICAMENTE el texto que devolvió Claude.
    // -------------------------------------------------------------------------

    let datos: unknown;

    try {
      datos = JSON.parse(respuesta.text);
    } catch (error) {
      console.error(
        "PLAZIGO IA: Claude no devolvió JSON válido:",
        respuesta.text,
        error
      );

      return interpretacionVacia();
    }

    // -------------------------------------------------------------------------
    // Claude propone.
    // Nuestro código valida y normaliza.
    // -------------------------------------------------------------------------

    return normalizarInterpretacion(datos);
  } catch (error) {
    console.error(
      "PLAZIGO IA: error interpretando búsqueda:",
      error
    );

    return interpretacionVacia();
  }
}

