import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import Panel from "./pages/Panel";
import Ventas from "./pages/Ventas";
import Reporte from "./pages/Reporte";
import Asistente from "./pages/Asistente";
import AjustesIA from "./pages/AjustesIA";

const enlaces = [
  { a: "/", t: "Panel" },
  { a: "/ventas", t: "Ventas" },
  { a: "/reporte", t: "Reporte" },
  { a: "/asistente", t: "Asistente" },
  { a: "/ajustes-ia", t: "IA local" },
];

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <aside className="lateral">
          <div className="marca">Vendí<small>Café La Esquina</small></div>
          <nav aria-label="Principal">
            {enlaces.map((e) => (
              <NavLink key={e.a} to={e.a} end={e.a === "/"}>{e.t}</NavLink>
            ))}
          </nav>
        </aside>
        <main className="contenido">
          <Routes>
            <Route path="/" element={<Panel />} />
            <Route path="/ventas" element={<Ventas />} />
            <Route path="/reporte" element={<Reporte />} />
            <Route path="/asistente" element={<Asistente />} />
            <Route path="/ajustes-ia" element={<AjustesIA />} />
            <Route path="*" element={<h1>Esta página no existe</h1>} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
