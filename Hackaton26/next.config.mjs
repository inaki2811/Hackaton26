/** @type {import('next').NextConfig} */
const nextConfig = {
  // Paquetes nativos / con archivos de fuentes: se cargan desde node_modules en el servidor
  serverExternalPackages: ["better-sqlite3", "pdfkit", "exceljs"],
  reactStrictMode: true,
};
export default nextConfig;
