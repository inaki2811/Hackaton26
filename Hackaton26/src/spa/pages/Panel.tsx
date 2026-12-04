import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, peso, type Reporte } from "../api";

export default function Panel() {
  const [r, setR] = useState<Reporte | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<Reporte>("/api/reporte").then(setR).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!r) return <p className="cargando">Calculando tu semana…</p>;

  const ventas = r.datos.productos.reduce((s, p) => s + p.ingresos, 0);
  const piezas = r.datos.productos.reduce((s, p) => s + p.vendidos, 0);
  const parado = r.datos.productos.reduce((s, p) => s + p.dinero_parado, 0);

  return (
    <>
      <h1>Tu negocio esta semana</h1>
      <div className="cifras">
        <div><span>{peso(ventas)}</span>vendido en 7 días</div>
        <div><span>{piezas}</span>piezas vendidas</div>
        <div><span>{peso(parado)}</span>en inventario</div>
      </div>
      {r.datos.stock_bajo.length > 0 && (
        <section className="tarjeta alerta">
          <h2>Por reordenar</h2>
          <ul>
            {r.datos.stock_bajo.map((p) => (
              <li key={p.nombre}>Te quedan {p.stock} de {p.nombre}</li>
            ))}
          </ul>
        </section>
      )}
      <p><Link className="boton" to="/reporte">Ver el reporte completo</Link></p>
    </>
  );
}
