import { getDb } from "./db";
import { redactarReporte, type Analisis } from "./ollama";

export type ProductoResumen = {
  nombre: string; vendidos: number; ingresos: number;
  ganancia_por_pieza: number; stock: number; dinero_parado: number;
};
export type DatosReporte = {
  productos: ProductoResumen[];
  top_vendido: ProductoResumen | null;
  mas_lento: ProductoResumen | null;
  mayor_margen: ProductoResumen | null;
  stock_bajo: ProductoResumen[];
};
export type Reporte = { datos: DatosReporte; analisis: Analisis; origen: "ollama" | "respaldo" };

const g = globalThis as unknown as { __cacheReporte?: Map<number, Reporte> };
const cache = (g.__cacheReporte ??= new Map());
export const invalidarCache = (userId?: number) => (userId ? cache.delete(userId) : cache.clear());

// Lineamiento 1: el código calcula (SQL), la IA solo redacta.
export function datosReporte(userId: number): DatosReporte {
  const productos = getDb()
    .prepare(
      `SELECT p.nombre, COALESCE(SUM(v.cantidad),0) vendidos, COALESCE(SUM(v.total),0) ingresos,
              ROUND(p.precio - p.costo, 2) ganancia_por_pieza,
              p.stock, ROUND(p.stock * p.costo, 2) dinero_parado
       FROM productos p
       LEFT JOIN ventas v ON v.producto_id = p.id AND v.user_id = p.user_id
                         AND v.fecha >= datetime('now','-7 days')
       WHERE p.user_id = ? GROUP BY p.id ORDER BY vendidos DESC`
    )
    .all(userId) as ProductoResumen[];
  const mayor = [...productos].sort((a, b) => b.ganancia_por_pieza - a.ganancia_por_pieza)[0] ?? null;
  return {
    productos,
    top_vendido: productos[0] ?? null,
    mas_lento: productos.at(-1) ?? null,
    mayor_margen: mayor,
    stock_bajo: productos.filter((p) => p.stock < 15),
  };
}

function respaldo(d: DatosReporte): Analisis {
  const t = d.top_vendido, l = d.mas_lento, m = d.mayor_margen;
  return {
    resumen: "Resumen de tu semana.",
    el_rey: t ? `${t.nombre}: ${t.vendidos} vendidos. Reordena antes de que se acabe.` : "Aún no hay ventas.",
    el_lento: l ? `${l.nombre}: solo ${l.vendidos} vendidos. Prueba un 2x1.` : "Aún no hay ventas.",
    la_joya_oculta: m ? `${m.nombre}: $${m.ganancia_por_pieza} de ganancia por pieza.` : "Aún no hay ventas.",
    alertas: d.stock_bajo.map((p) => `Te quedan ${p.stock} de ${p.nombre}`),
    recomendaciones: [],
  };
}

export async function generarReporte(userId: number): Promise<Reporte> {
  const enCache = cache.get(userId);
  if (enCache) return enCache;
  const datos = datosReporte(userId);
  let r: Reporte;
  try {
    if (!datos.top_vendido) throw new Error("sin datos");
    r = { datos, analisis: await redactarReporte(datos), origen: "ollama" };
  } catch {
    // PLAN B: el reporte sale aunque Ollama falle o tarde
    r = { datos, analisis: respaldo(datos), origen: "respaldo" };
  }
  if (r.origen === "ollama") cache.set(userId, r); // el respaldo no se guarda: se reintenta en el siguiente clic
  return r;
}
