import { datosReporte } from "@/lib/reporte";
import { responderPregunta } from "@/lib/ollama";
import { permitido } from "@/lib/ratelimit";
import { getUserId } from "@/lib/session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const userId = getUserId(req);
  if (!permitido(userId)) {
    return Response.json({ error: "Muchas preguntas seguidas. Espera un minuto." }, { status: 429 });
  }
  const { pregunta } = await req.json().catch(() => ({ pregunta: "" }));
  if (!String(pregunta || "").trim()) {
    return Response.json({ error: "Escribe una pregunta." }, { status: 400 });
  }
  try {
    const respuesta = await responderPregunta(String(pregunta), datosReporte(userId));
    return Response.json({ respuesta });
  } catch {
    return Response.json(
      { error: "El asistente no está disponible. Revisa que Ollama esté corriendo." },
      { status: 503 }
    );
  }
}
