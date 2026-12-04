# Ejecutar desde la carpeta del proyecto:  powershell -ExecutionPolicy Bypass -File scripts\ollama-setup.ps1
param([string]$Modelo = "qwen2.5:3b")

if (-not (Get-Command ollama -ErrorAction SilentlyContinue)) {
  Write-Host "Ollama no está instalado. Descárgalo de https://ollama.com/download y vuelve a ejecutar este script."
  exit 1
}
Write-Host "Descargando modelo $Modelo ..."
ollama pull $Modelo

Write-Host "Calentando el modelo (la primera respuesta es la más lenta) ..."
$body = @{ model = $Modelo; stream = $false; keep_alive = "60m"
  messages = @(@{ role = "user"; content = "Di hola en una frase" }) } | ConvertTo-Json -Depth 5
try {
  Invoke-RestMethod -Uri "http://localhost:11434/api/chat" -Method Post -Body $body -ContentType "application/json" | Out-Null
  Write-Host "Listo. Ollama responde en http://localhost:11434"
} catch {
  Write-Host "Ollama no responde. Abre otra terminal y ejecuta: ollama serve"
}
