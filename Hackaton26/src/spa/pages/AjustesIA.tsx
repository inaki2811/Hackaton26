import { useEffect, useState } from "react";
import { api, type EstadoOllama } from "../api";

export default function AjustesIA() {
  const [e, setE] = useState<EstadoOllama | null>(null);
  const cargar = () => { setE(null); api<EstadoOllama>("/api/ollama").then(setE); };
  useEffect(cargar, []);

  if (!e) return <p className="cargando">Buscando Ollama…</p>;
  return (
    <>
      <h1>IA local (Ollama)</h1>
      <section className="tarjeta">
        <p><b>Estado:</b> {e.activo ? "Conectado" : "Sin conexión"}</p>
        <p><b>Dirección:</b> {e.url}</p>
        <p><b>Modelo configurado:</b> {e.modelo} {e.activo && (e.modeloInstalado ? "· instalado" : "· falta descargarlo")}</p>
        {e.modelos.length > 0 && <p><b>Modelos instalados:</b> {e.modelos.join(", ")}</p>}
      </section>
      {!e.activo && (
        <section className="tarjeta alerta">
          <h2>Cómo conectarlo</h2>
          <p>Abre una terminal y ejecuta <code>ollama serve</code>. Después recarga esta página. Si usas Docker, ejecuta <code>docker compose up -d ollama</code>.</p>
        </section>
      )}
      {e.activo && !e.modeloInstalado && (
        <section className="tarjeta alerta">
          <h2>Falta el modelo</h2>
          <p>Descárgalo con <code>ollama pull {e.modelo}</code>.</p>
        </section>
      )}
      <button className="boton secundario" onClick={cargar}>Volver a comprobar</button>
    </>
  );
}
