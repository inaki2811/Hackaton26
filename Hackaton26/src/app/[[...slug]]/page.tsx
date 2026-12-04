import ClientApp from "./ClientApp";

// Una sola ruta "catch-all": cualquier URL (/, /ventas, /reporte...) carga la SPA.
// Las rutas /api/* siguen siendo servidor (Route Handlers) y tienen prioridad.
export default function Page() {
  return <ClientApp />;
}
