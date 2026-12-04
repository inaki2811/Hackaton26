import { getDb } from "@/lib/db";
import { getUserId } from "@/lib/session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const rows = getDb()
    .prepare("SELECT id, nombre, precio, costo, stock FROM productos WHERE user_id = ? ORDER BY nombre")
    .all(getUserId(req));
  return Response.json(rows);
}
