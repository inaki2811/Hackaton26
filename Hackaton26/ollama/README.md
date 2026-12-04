# Espacio de Ollama

Aquí vive todo lo relacionado con la IA local de Vendí.

- `Modelfile`: modelo "vendi-asistente" con el rol y el tono ya definidos (opcional).
- `scripts/ollama-setup.ps1`: instala/descarga el modelo en Windows y calienta el modelo.

La app solo necesita dos variables en `.env.local`:

    OLLAMA_URL=http://localhost:11434
    MODELO=qwen2.5:3b

Para usar el modelo personalizado: `ollama create vendi-asistente -f ollama/Modelfile`
y cambia `MODELO=vendi-asistente`.
