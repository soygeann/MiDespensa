-- Tabla principal de productos (La Despensa)
CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    cantidad_actual INTEGER DEFAULT 0,
    cantidad_minima INTEGER DEFAULT 1,
    precio_estimado REAL DEFAULT 0.0,
    imagen_url TEXT,
    en_carrito INTEGER DEFAULT 0,      -- 0 = No, 1 = Sí (Pendiente por comprar)
    cantidad_a_comprar INTEGER DEFAULT 0
);

-- Tabla opcional para el histórico de compras (Para ver cuánto gastaste el mes pasado)
CREATE TABLE IF NOT EXISTS historial_compras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    fecha TEXT DEFAULT CURRENT_TIMESTAMP,
    total_gastado REAL NOT NULL
);