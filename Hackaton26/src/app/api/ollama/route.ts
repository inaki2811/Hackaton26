import { estadoOllama } from "@/lib/ollama";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await estadoOllama());
}
