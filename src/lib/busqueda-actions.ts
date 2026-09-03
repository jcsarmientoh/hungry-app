"use server";

export async function interpretarBusquedaIA(texto: string) {
  console.log("PLAZIGO TEST SERVER ACTION:", texto);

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
