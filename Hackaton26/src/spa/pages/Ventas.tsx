import { useCallback, useEffect, useState } from "react";
import { api, fechaLocal, peso, type Producto, type Venta } from "../api";

export default function Ventas() {
  const [ventas, setVentas] = useState<Venta[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState("1");
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);

  const cargar = useCallback(async () => {
    const [v, p] = await Promise.all([api<Venta[]>("/api/ventas"), api<Producto[]>("/api/productos")]);
    setVentas(v);
    setProductos(p);
    setProductoId((actual) => actual || String(p[0]?.id ?? ""));
  }, []);
  useEffect(() => { cargar().catch((e) => setMensaje({ ok: false, texto: e.message })); }, [cargar]);

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    try {
      const r = await api<{ total: number }>("/api/ventas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ producto_id: Number(productoId), cantidad: Number(cantidad) }),
      });
      setMensaje({ ok: true, texto: `Venta registrada: ${peso(r.total)}` });
      await cargar();
    } catch (err: any) {
      setMensaje({ ok: false, texto: err.message });
    }
  }

  return (
    <>
      <h1>Ventas</h1>
      <form className="tarjeta formulario" onSubmit={registrar}>
        <label>Producto
          <select value={productoId} onChange={(e) => setProductoId(e.target.value)}>
            {productos.map((p) => (
              <option key={p.id} value={p.id}>{p.nombre} · {peso(p.precio)} · quedan {p.stock}</option>
            ))}
          </select>
        </label>
        <label>Cantidad
          <input type="number" min={1} value={cantidad} onChange={(e) => setCantidad(e.target.value)} />
        </label>
        <button className="boton" type="submit">Registrar venta</button>
        {mensaje && <p className={mensaje.ok ? "ok" : "error"} role="status">{mensaje.texto}</p>}
      </form>

      <div className="acciones">
        <a className="boton secundario" href="/api/reporte.xlsx" download>Descargar Excel</a>
      </div>
      <div className="tabla-scroll">
        <table>
          <thead><tr><th>Fecha</th><th>Producto</th><th className="num">Cantidad</th><th className="num">Total</th></tr></thead>
          <tbody>
            {ventas.map((v) => (
              <tr key={v.id}>
                <td>{fechaLocal(v.fecha)}</td><td>{v.producto}</td>
                <td className="num">{v.cantidad}</td><td className="num">{peso(v.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {ventas.length === 0 && <p>Aún no registras ventas. Usa el formulario de arriba.</p>}
      </div>
    </>
  );
}
