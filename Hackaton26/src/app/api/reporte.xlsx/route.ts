import ExcelJS from "exceljs";
import { getDb } from "@/lib/db";
import { generarReporte } from "@/lib/reporte";
import { getUserId } from "@/lib/session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const userId = getUserId(req);
  const { datos } = await generarReporte(userId);
  const wb = new ExcelJS.Workbook();

  const ws = wb.addWorksheet("Resumen");
  ws.columns = [
    { header: "Producto", key: "nombre", width: 28 },
    { header: "Vendidos", key: "vendidos", width: 12 },
    { header: "Ingresos", key: "ingresos", width: 14 },
    { header: "Ganancia/pieza", key: "ganancia_por_pieza", width: 16 },
    { header: "Stock", key: "stock", width: 10 },
    { header: "Dinero parado", key: "dinero_parado", width: 16 },
  ];
  ws.addRows(datos.productos);

  const wv = wb.addWorksheet("Ventas");
  wv.columns = [
    { header: "Fecha", key: "fecha", width: 20 },
    { header: "Producto", key: "producto", width: 28 },
    { header: "Cantidad", key: "cantidad", width: 12 },
    { header: "Total", key: "total", width: 12 },
  ];
  wv.addRows(
    getDb()
      .prepare(
        `SELECT v.fecha, p.nombre producto, v.cantidad, v.total FROM ventas v
         JOIN productos p ON p.id = v.producto_id WHERE v.user_id = ? ORDER BY v.fecha DESC`
      )
      .all(userId) as object[]
  );

  const buf = await wb.xlsx.writeBuffer();
  return new Response(new Uint8Array(buf as ArrayBuffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": "attachment; filename=ventas-vendi.xlsx",
    },
  });
}
