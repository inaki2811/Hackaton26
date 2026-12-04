export type Producto = { id: number; nombre: string; precio: number; costo: number; stock: number };
export type Venta = { id: number; producto: string; cantidad: number; total: number; fecha: string };
export type ProductoResumen = {
  nombre: string; vendidos: number; ingresos: number;
  ganancia_por_pieza: number; stock: number; dinero_parado: number;
};
export type Reporte = {
  origen: "ollama" | "respaldo";
  datos: { productos: ProductoResumen[]; stock_bajo: ProductoResumen[] };
  analisis: {
    resumen: string; el_rey: string; el_lento: string; la_joya_oculta: string;
    alertas: string[]; recomendaciones: string[];
  };
};
export type EstadoOllama = {
  activo: boolean; url: string; modelo: string; modeloInstalado: boolean; modelos: string[];
};

export async function api<T>(ruta: string, init?: RequestInit): Promise<T> {
  const res = await fetch(ruta, init);
  const cuerpo = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(cuerpo.error || "Algo salió mal. Intenta de nuevo.");
  return cuerpo as T;
}

export const peso = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);

// SQLite guarda la fecha en UTC sin zona: "2026-11-06 18:22:41"
export const fechaLocal = (s: string) =>
  new Date(s.replace(" ", "T") + "Z").toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
