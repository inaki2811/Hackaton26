import { useState } from "react";
import { api, peso, type Reporte as TReporte } from "../api";

export default function Reporte() {
  const [r, setR] = useState<TReporte | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function generar() {
    setCargando(true);
    setError("");
    try {
      setR(await api<TReporte>("/api/reporte"));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <>
      <h1>Reporte semanal</h1>
      <div className="acciones">
        <button className="boton" onClick={generar} disabled={cargando}>
          {cargando ? "Analizando tu negocio…" : "Generar reporte"}
        </button>
        <a className="boton secundario" href="/api/reporte.pdf" download>Descargar PDF</a>
        <a className="boton secundario" href="/api/reporte.xlsx" download>Descargar Excel</a>
      </div>
      {error && <p className="error">{error}</p>}
      {r && (
        <>
          {r.origen === "respaldo" && (
            <p className="aviso">La IA no respondió a tiempo. Este reporte usa el texto de respaldo; las cifras son las mismas.</p>
          )}
          <p>{r.analisis.resumen}</p>
          <section className="tarjeta rey"><h2>El Rey</h2><p>{r.analisis.el_rey}</p></section>
          <section className="tarjeta lento"><h2>El Lento</h2><p>{r.analisis.el_lento}</p></section>
          <section className="tarjeta joya"><h2>La Joya Oculta</h2><p>{r.analisis.la_joya_oculta}</p></section>
          {r.analisis.alertas.length > 0 && (
            <section className="tarjeta"><h2>Alertas</h2><ul>{r.analisis.alertas.map((a, i) => <li key={i}>{a}</li>)}</ul></section>
          )}
          {r.analisis.recomendaciones.length > 0 && (
            <section className="tarjeta"><h2>Recomendaciones</h2><ul>{r.analisis.recomendaciones.map((a, i) => <li key={i}>{a}</li>)}</ul></section>
          )}
          <section className="tarjeta">
            <h2>Lo que vendiste</h2>
            <ul>{r.datos.productos.map((p) => <li key={p.nombre}>{p.nombre}: {p.vendidos} pzas · {peso(p.ingresos)}</li>)}</ul>
          </section>
        </>
      )}
    </>
  );
}
