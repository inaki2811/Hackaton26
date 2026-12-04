# Vendí · Next.js (CSR) + React Router + Ollama

Next.js entrega un solo cascarón (`src/app/[[...slug]]`) y **React Router** maneja todas las pantallas en el navegador (CSR).
El servidor de Next.js solo expone `/api/*`: SQLite, PDF, Excel y la conexión con Ollama.

## Estructura
    src/app/[[...slug]]/   cascarón: carga la SPA con ssr:false
    src/app/api/           ventas, productos, reporte (+ .pdf, .xlsx), chat, ollama
    src/spa/               App.tsx (rutas) y pages/ (Panel, Ventas, Reporte, Asistente, AjustesIA)
    src/lib/               db, ollama, reporte, session, ratelimit
    ollama/                Modelfile y notas del espacio de Ollama
    scripts/               ollama-setup.ps1 (Windows)

## Arranque en Windows
    npm install
    copy .env.local.example .env.local
    powershell -ExecutionPolicy Bypass -File scripts\ollama-setup.ps1
    npm run dev          # http://localhost:3000

Con Docker: `docker compose up -d --build` y luego `docker compose exec ollama ollama pull qwen2.5:3b`.

## Pantallas (React Router)
/ Panel · /ventas · /reporte · /asistente · /ajustes-ia

## Lineamientos aplicados
1. SQL calcula, Ollama redacta. 2. `user_id` sale de `src/lib/session.ts`, no del cliente.
5. Plan B: si Ollama falla o tarda más de 45 s, el reporte sale con texto de respaldo.
Para publicar la demo: `cloudflared tunnel --url http://localhost:3000`.
