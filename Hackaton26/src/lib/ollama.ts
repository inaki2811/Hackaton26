// Cliente de Ollama. Ollama NO se publica a internet: solo el servidor de Next.js le habla.
export const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";
export const MODELO = process.env.MODELO || "qwen2.5:3b";
export const TIMEOUT_MS = Number(process.env.OLLAMA_TIMEOUT_MS || 45000);

export type Analisis = {
  resumen: string;
  el_rey: string;
  el_lento: string;
  la_joya_oculta: string;
  alertas: string[];
  recomendaciones: string[];
};

const SISTEMA_REPORTE = `Eres el asistente de Vendí para dueños de PyMEs en México. Hablas claro y sencillo.
Usa SOLO los números del JSON, no inventes cifras. Máximo dos frases por campo.
Responde en JSON con este formato exacto:
{"resumen": string, "el_rey": string, "el_lento": string, "la_joya_oculta": string,
 "alertas": [string], "recomendaciones": [string]}`;

async function llamar(body: object): Promise<any> {
  const res = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODELO, stream: false, keep_alive: "60m", options: { temperature: 0.2 }, ...body }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Ollama respondió ${res.status}`);
  return res.json();
}

export async function redactarReporte(datos: unknown): Promise<Analisis> {
  const data = await llamar({
    format: "json",
    messages: [
      { role: "system", content: SISTEMA_REPORTE },
      { role: "user", content: JSON.stringify(datos) },
    ],
  });
  const a = JSON.parse(data.message.content);
  return {
    resumen: String(a.resumen ?? ""),
    el_rey: String(a.el_rey ?? ""),
    el_lento: String(a.el_lento ?? ""),
    la_joya_oculta: String(a.la_joya_oculta ?? ""),
    alertas: Array.isArray(a.alertas) ? a.alertas.map(String) : [],
    recomendaciones: Array.isArray(a.recomendaciones) ? a.recomendaciones.map(String) : [],
  };
}

export async function responderPregunta(pregunta: string, datos: unknown): Promise<string> {
  const data = await llamar({
    messages: [
      {
        role: "system",
        content:
          "Eres el asistente de Vendí. Responde en 2 frases, en español sencillo, usando SOLO estos datos: " +
          JSON.stringify(datos),
      },
      { role: "user", content: pregunta.slice(0, 300) },
    ],
  });
  return String(data.message.content);
}

export async function estadoOllama() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) throw new Error(String(res.status));
    const { models } = (await res.json()) as { models: { name: string }[] };
    const nombres = models.map((m) => m.name);
    return {
      activo: true,
      url: OLLAMA_URL,
      modelo: MODELO,
      modeloInstalado: nombres.some((n) => n === MODELO || n.startsWith(MODELO + ":")),
      modelos: nombres,
    };
  } catch {
    return { activo: false, url: OLLAMA_URL, modelo: MODELO, modeloInstalado: false, modelos: [] as string[] };
  }
}
