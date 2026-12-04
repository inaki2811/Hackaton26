// Lineamiento 2: el user_id sale de la sesión, NUNCA del texto del usuario ni del prompt.
// Hackathon: usuario fijo. Producción: reemplazar por Auth.js / Clerk / Supabase Auth
// leyendo la cookie de sesión de `req`.
export function getUserId(_req?: Request): number {
  return 1;
}
