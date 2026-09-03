
"use client";

import { useState } from "react";
import { interpretarBusquedaIA } from "@/lib/busqueda-actions";

const PRUEBAS = [
  "Quiero comida vegetariana",
  "Quiero comer algo saludable por menos de 30000",
  "Almuerzo vegetariano de máximo 25000 pesos",
  "Una pizza 2x1 para llevar",
  "Quiero comida mexicana barata",
  "Quiero una hamburguesa vegetariana por 30 lucas para llevar",
  "Algo japonés hasta 40 mil",
  "Comida vegana económica",
  "Quiero comer en el sitio",
  "Algo para llevar",
  "Pizza dos por uno",
  "Quiero unas onces",
  "Comida casera saludable",
  "Un postre italiano",
  "Algo rico y barato para cenar",
  "Comida por menos de $25.000",
  "Quiero comida árabe de 30k",
  "Algo saludable para llevar máximo 20 mil",
];

export default function TestIAPage() {
  const [texto, setTexto] = useState("");
  const [resultado, setResultado] = useState<unknown>(null);
  const [cargando, setCargando] = useState(false);

  async function probar(consulta?: string) {
    const valor = (consulta ?? texto).trim();

    if (!valor) return;

    setTexto(valor);
    setResultado(null);
    setCargando(true);

    try {
      const respuesta = await interpretarBusquedaIA(valor);
      setResultado(respuesta);
    } catch (error) {
      setResultado({
        ok: false,
        data: null,
        error:
          error instanceof Error
            ? error.message
            : "Error inesperado",
      });
    } finally {
      setCargando(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: 900,
        margin: "0 auto",
        padding: "40px 20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>Prueba de IA — Plazigo</h1>

      <p style={{ color: "#666", marginBottom: 30 }}>
        Esta pantalla prueba únicamente la interpretación de la
        búsqueda. Todavía no ejecuta ninguna búsqueda en Supabase.
      </p>

      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 20,
        }}
      >
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              probar();
            }
          }}
          placeholder="Ej: hamburguesa vegetariana por menos de 30 mil"
          style={{
            flex: 1,
            padding: "14px",
            fontSize: 16,
            border: "1px solid #ccc",
            borderRadius: 8,
          }}
        />

        <button
          onClick={() => probar()}
          disabled={cargando || !texto.trim()}
          style={{
            padding: "14px 24px",
            fontSize: 16,
            border: "none",
            borderRadius: 8,
            cursor: cargando ? "wait" : "pointer",
          }}
        >
          {cargando ? "Interpretando..." : "Interpretar"}
        </button>
      </div>

      <section style={{ marginBottom: 30 }}>
        <h2>Pruebas rápidas</h2>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          {PRUEBAS.map((prueba) => (
            <button
              key={prueba}
              onClick={() => probar(prueba)}
              disabled={cargando}
              style={{
                padding: "8px 12px",
                border: "1px solid #ccc",
                borderRadius: 20,
                background: "#fff",
                cursor: "pointer",
              }}
            >
              {prueba}
            </button>
          ))}
        </div>
      </section>

      {cargando && (
        <div
          style={{
            padding: 20,
            borderRadius: 8,
            background: "#f5f5f5",
            marginBottom: 20,
          }}
        >
          Consultando IA...
        </div>
      )}

      {resultado !== null && !cargando && (
        <section>
          <h2>Resultado</h2>

          <pre
            style={{
              background: "#111",
              color: "#eee",
              padding: 20,
              borderRadius: 8,
              overflowX: "auto",
              fontSize: 14,
              lineHeight: 1.6,
            }}
          >
            {JSON.stringify(resultado, null, 2)}
          </pre>
        </section>
      )}
    </main>
  );
}
