require('dotenv').config();

const mysql = require('mysql2/promise');

/**
 * Conexión a MySQL.
 * - Local: usa DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, DB_PORT del archivo .env
 * - Nube (Render + Railway): puedes poner esas mismas variables, o una sola DATABASE_URL
 *   con la forma mysql://usuario:contraseña@host:puerto/base
 * - DB_SSL=true activa conexión cifrada (necesaria en algunos proveedores; Railway no la pide).
 */
const desdeUrl = (url) => {
    const u = new URL(url);
    return {
        host: u.hostname,
        user: decodeURIComponent(u.username),
        password: decodeURIComponent(u.password),
        database: u.pathname.replace(/^\//, '') || process.env.DB_NAME,
        port: Number(u.port || 3306),
    };
};

const datos = process.env.DATABASE_URL
    ? desdeUrl(process.env.DATABASE_URL)
    : {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: Number(process.env.DB_PORT || 3306),
    };

const pool = mysql.createPool({
    ...datos,
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    waitForConnections: true,
    connectionLimit: 10,
    decimalNumbers: true, // DECIMAL llega como número, no como texto
    dateStrings: true   // DATE y TIME llegan como texto ('2026-11-07', '09:00:00'), no como Date
});

module.exports = pool;
module.exports.datosConexion = datos;
