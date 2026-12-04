import { useRef, useState } from "react";
import { api } from "../api";

type Mensaje = { de: "yo" | "ia" | "error"; texto: string };
const sugeridas = ["¿Cuál fue mi producto estrella?", "¿Qué debo reordenar?", "¿Qué producto vendo menos?"];

export default function Asistente() {
  const [msgs, setMsgs] = useState<Mensaje[]>([]);
  const [q, setQ] = useState("");
  const [esperando, setEsperando] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const fin = useRef<HTMLDivElement>(null);

  async function preguntar(texto: string) {
    const t = texto.trim();
    if (!t || esperando) return;
    setMsgs((m) => [...m, { de: "yo", texto: t }]);
    setQ("");
    setEsperando(true);
    try {
      const r = await api<{ respuesta: string }>("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pregunta: t }),
      });
      setMsgs((m) => [...m, { de: "ia", texto: r.respuesta }]);
    } catch (e: any) {
      setMsgs((m) => [...m, { de: "error", texto: e.message }]);
    } finally {
      setEsperando(false);
      setTimeout(() => fin.current?.scrollIntoView({ behavior: "smooth" }), 50);
    }
  }

  function dictar() {
    const R = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!R) {
      setMsgs((m) => [...m, { de: "error", texto: "Tu navegador no permite dictar. Usa Chrome o Edge." }]);
      return;
    }
    const s = new R();
    s.lang = "es-MX";
    s.onstart = () => setEscuchando(true);
    s.onend = () => setEscuchando(false);
    s.onerror = () => setEscuchando(false);
    s.onresult = (e: any) => preguntar(e.results[0][0].transcript);
    s.start();
  }

  return (
    <>
      <h1>Asistente</h1>
      <div className="sugeridas">
        {sugeridas.map((s) => (
          <button key={s} className="chip" onClick={() => preguntar(s)}>{s}</button>
        ))}
      </div>
      <div className="chat" aria-live="polite">
        {msgs.length === 0 && <p>Pregunta por tus ventas, tu inventario o lo que debes reordenar.</p>}
        {msgs.map((m, i) => <div key={i} className={"burbuja " + m.de}>{m.texto}</div>)}
        {esperando && <div className="burbuja ia">Pensando…</div>}
        <div ref={fin} />
      </div>
      <form className="barra" onSubmit={(e) => { e.preventDefault(); preguntar(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Escribe o dicta tu pregunta" maxLength={300} />
        <button className="boton" type="submit" disabled={esperando}>Preguntar</button>
        <button className="boton secundario" type="button" onClick={dictar}>{escuchando ? "Escuchando…" : "Dictar"}</button>
      </form>
    </>
  );
}
