"use strict";
/**
 * Carga el esquema (baseTablas.sql) y los datos de ejemplo (scriptEjem.sql) en el MySQL
 * que indique tu .env (local o en la nube, p. ej. Railway).
 *
 *   npm run instalar-bd                 -> crea la base, tablas, vistas, triggers y datos de ejemplo
 *   npm run instalar-bd -- --sin-ejemplos   -> solo esquema, sin datos de ejemplo
 *   npm run instalar-bd -- --reiniciar      -> BORRA la base y la vuelve a crear desde cero
 *
 * El nombre de la base sale de DB_NAME (o de DATABASE_URL); si no hay, se usa gestor_citas.
 */
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { datosConexion } = require("../db.js");

const args = process.argv.slice(2);
const reiniciar = args.includes("--reiniciar");
const sinEjemplos = args.includes("--sin-ejemplos");
const BASE = datosConexion.database || "gestor_citas";

if (!/^[A-Za-z0-9_]+$/.test(BASE)) {
    console.error(`Nombre de base no válido: ${BASE}`);
    process.exit(1);
}

const leer = (archivo) =>
    fs.readFileSync(path.join(__dirname, archivo), "utf8").replaceAll("gestor_citas", BASE);

(async () => {
    const { database, ...sinBase } = datosConexion;
    const con = await mysql.createConnection({
        ...sinBase,
        ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : undefined,
        multipleStatements: true,
    });
    try {
        console.log(`Conectado a ${sinBase.host}:${sinBase.port}. Base destino: ${BASE}`);
        if (reiniciar) {
            await con.query(`DROP DATABASE IF EXISTS \`${BASE}\``);
            console.log("Base anterior borrada.");
        } else {
            const [ya] = await con.query(
                "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = ?", [BASE]);
            if (ya[0].n > 0) {
                console.error(`La base ${BASE} ya tiene tablas. Usa --reiniciar si quieres borrarla y crearla de nuevo.`);
                process.exitCode = 1;
                return;
            }
        }
        await con.query(leer("baseTablas.sql"));
        console.log("Esquema, vistas y triggers creados.");
        if (!sinEjemplos) {
            await con.query(leer("scriptEjem.sql"));
            console.log("Datos de ejemplo cargados (contraseña de todos: Pass123!).");
        }
        console.log("Listo.");
    } catch (e) {
        console.error("Error al instalar la base:", e.message);
        process.exitCode = 1;
    } finally {
        await con.end();
    }
})();
