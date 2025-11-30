require("dotenv").config({ path: "../config/.env" });
const { Pool } = require("pg");

const REQUIRED_ENV = [
    "DB_USER",
    "PASSWORD",
    "DB_HOST",
    "DB_PORT",
    "DATABASE",
];

// Added check, if any ENV - Raise Error
REQUIRED_ENV.forEach(key => {
    if (!process.env[key]) {
        console.error(`[FATAL] Missing required environment variable: ${key}`);
        process.exit(1);
    }
});

// Database connection
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DATABASE,
    password: String(process.env.PASSWORD),
    port: Number(process.env.DB_PORT),
});

// Exporting it Pool Object
module.exports = pool;
