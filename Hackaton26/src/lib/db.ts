import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const g = globalThis as unknown as { __vendiDb?: Database.Database };

function abrir(): Database.Database {
  const ruta = process.env.DB_PATH || path.join(process.cwd(), "data", "vendi.db");
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  const db = new Database(ruta);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS productos (
      id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL DEFAULT 1,
      nombre TEXT, precio REAL, costo REAL, stock INTEGER);
    CREATE TABLE IF NOT EXISTS ventas (
      id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL DEFAULT 1,
      producto_id INTEGER, cantidad INTEGER, total REAL,
      fecha TEXT DEFAULT (datetime('now')));
  `);
  sembrar(db);
  return db;
}

// Datos de ejemplo: Café La Esquina (coinciden con el deck: 261, 8, $660, $57)
function sembrar(db: Database.Database) {
  const n = (db.prepare("SELECT COUNT(*) c FROM productos").get() as { c: number }).c;
  if (n > 0) return;
  const ins = db.prepare("INSERT INTO productos (user_id,nombre,precio,costo,stock) VALUES (1,?,?,?,?)");
  ins.run("Pan dulce", 18, 9, 12); // El Rey: se acaba
  ins.run("Smoothie verde", 85, 55, 12); // El Lento: 12 x 55 = $660 parados
  ins.run("Chilaquiles", 95, 38, 30); // La Joya Oculta: $57 de ganancia
  ins.run("Café americano", 35, 8, 40);
  const v = db.prepare(
    "INSERT INTO ventas (user_id,producto_id,cantidad,total,fecha) VALUES (1,?,?,?,datetime('now',?))"
  );
  const plan: [number, number][] = [[1, 261], [2, 8], [3, 45], [4, 120]]; // [producto, vendidos en 7 días]
  for (const [pid, cant] of plan) {
    const { precio } = db.prepare("SELECT precio FROM productos WHERE id=?").get(pid) as { precio: number };
    for (let d = 0; d < 7; d++) {
      const c = Math.floor(cant / 7) + (d < cant % 7 ? 1 : 0);
      if (c > 0) v.run(pid, c, c * precio, `-${d} days`);
    }
  }
}

export function getDb(): Database.Database {
  if (!g.__vendiDb) g.__vendiDb = abrir();
  return g.__vendiDb;
}
