import { generarReporte } from "@/lib/reporte";
import { getUserId } from "@/lib/session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return Response.json(await generarReporte(getUserId(req)));
}
