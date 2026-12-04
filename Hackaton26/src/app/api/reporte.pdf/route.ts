import PDFDocument from "pdfkit";
import { generarReporte } from "@/lib/reporte";
import { getUserId } from "@/lib/session";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { datos, analisis } = await generarReporte(getUserId(req));
  const doc = new PDFDocument({ margin: 50 });
  const trozos: Buffer[] = [];
  doc.on("data", (c: Buffer) => trozos.push(c));
  const terminado = new Promise<void>((ok) => doc.on("end", () => ok()));

  doc.fontSize(22).text("Vendí · Reporte semanal");
  doc.moveDown().fontSize(12).text(analisis.resumen);
  doc.moveDown().fontSize(14).text("Lo que vendiste");
  datos.productos.forEach((p) => doc.fontSize(11).text(`${p.nombre}: ${p.vendidos} pzas · $${p.ingresos}`));
  doc.moveDown().fontSize(11).text(`Rey: ${analisis.el_rey}`);
  doc.text(`Lento: ${analisis.el_lento}`);
  doc.text(`Joya oculta: ${analisis.la_joya_oculta}`);
  if (analisis.alertas.length) {
    doc.moveDown().fontSize(14).text("Alertas");
    analisis.alertas.forEach((a) => doc.fontSize(11).text("• " + a));
  }
  if (analisis.recomendaciones.length) {
    doc.moveDown().fontSize(14).text("Recomendaciones");
    analisis.recomendaciones.forEach((a) => doc.fontSize(11).text("• " + a));
  }
  doc.end();
  await terminado;
  return new Response(new Uint8Array(Buffer.concat(trozos)), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=reporte-vendi.pdf",
    },
  });
}
