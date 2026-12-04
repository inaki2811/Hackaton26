import { getDb } from "@/lib/db";
import { getUserId } from "@/lib/session";
import { invalidarCache } from "@/lib/reporte";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const rows = getDb()
    .prepare(
      `SELECT v.id, p.nombre AS producto, v.cantidad, v.total, v.fecha
       FROM ventas v JOIN productos p ON p.id = v.producto_id
       WHERE v.user_id = ? ORDER BY v.fecha DESC, v.id DESC LIMIT 200`
    )
    .all(getUserId(req));
  return Response.json(rows);
}

export async function POST(req: Request) {
  const userId = getUserId(req);
  const body = await req.json().catch(() => ({}));
  const productoId = Number(body.producto_id);
  const cantidad = Math.floor(Number(body.cantidad));
  if (!Number.isInteger(productoId) || !(cantidad > 0) || cantidad > 10000) {
    return Response.json({ error: "Elige un producto y una cantidad mayor a 0." }, { status: 400 });
  }
  const db = getDb();
  const registrar = db.transaction(() => {
    const p = db
      .prepare("SELECT id, precio, stock FROM productos WHERE id = ? AND user_id = ?")
      .get(productoId, userId) as { id: number; precio: number; stock: number } | undefined;
    if (!p) return { error: "Ese producto no existe.", status: 404 };
    if (p.stock < cantidad) return { error: `Solo quedan ${p.stock} en inventario.`, status: 409 };
    db.prepare("UPDATE productos SET stock = stock - ? WHERE id = ?").run(cantidad, p.id);
    db.prepare("INSERT INTO ventas (user_id, producto_id, cantidad, total) VALUES (?,?,?,?)")
      .run(userId, p.id, cantidad, cantidad * p.precio);
    return { ok: true, total: cantidad * p.precio };
  });
  const r: any = registrar();
  if (r.error) return Response.json({ error: r.error }, { status: r.status });
  invalidarCache(userId); // el reporte se recalcula con la venta nueva
  return Response.json(r, { status: 201 });
}
