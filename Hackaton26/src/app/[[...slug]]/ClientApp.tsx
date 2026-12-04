"use client";
import dynamic from "next/dynamic";

// ssr:false => la aplicación se renderiza solo en el navegador (CSR puro)
const App = dynamic(() => import("@/spa/App"), {
  ssr: false,
  loading: () => <p className="cargando">Cargando Vendí…</p>,
});

export default function ClientApp() {
  return <App />;
}
