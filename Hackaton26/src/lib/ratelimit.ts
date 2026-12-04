// Límite simple en memoria: 10 peticiones por minuto por usuario.
const g = globalThis as unknown as { __rl?: Map<number, number[]> };
const hits = (g.__rl ??= new Map());

export function permitido(userId: number, max = 10, ventanaMs = 60_000): boolean {
  const ahora = Date.now();
  const recientes = (hits.get(userId) ?? []).filter((t) => ahora - t < ventanaMs);
  if (recientes.length >= max) {
    hits.set(userId, recientes);
    return false;
  }
  recientes.push(ahora);
  hits.set(userId, recientes);
  return true;
}
