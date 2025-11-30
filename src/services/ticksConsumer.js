require("dotenv").config({ path: "../config/.env" });

const Redis = require("ioredis");
const pool = require("../utils/database");

const redis = new Redis();

let buffer = [];
let lastId = "$";   // READ ONLY NEW MESSAGES

async function processTicks() {
    try {
        const data = await redis.xread(
            "BLOCK", 0,
            "STREAMS", "ticks",
            lastId
        );

        if (!data) return;

        const entries = data[0][1];

        for (const [id, fields] of entries) {
            lastId = id; // move cursor forward

            buffer.push({
                symbol: fields[1],
                bid: parseFloat(fields[3]),
                ask: parseFloat(fields[5]),
                timestamp: parseInt(fields[7])
            });
        }
    } catch (err) {
        console.error("processTicks error:", err.message);
    }

    setImmediate(processTicks);
}

async function flushToDB() {
    if (buffer.length === 0) {
        console.log("Flush skipped — empty buffer");
        return;
    }

    const batch = buffer.splice(0, buffer.length);
    console.log(`Flushing ${batch.length} ticks`);

    const params = [];
    const values = [];

    batch.forEach((t, i) => {
        const idx = i * 4;
        params.push(`($${idx + 1}, $${idx + 2}, $${idx + 3}, $${idx + 4})`);

        values.push(
            new Date(t.timestamp),
            t.symbol,
            t.bid,
            t.ask
        );
    });

    const sql = `
        INSERT INTO ticks (time, symbol, bid, ask)
        VALUES ${params.join(",")}
    `;

    try {
        await pool.query(sql, values);
        console.log(`Inserted ${batch.length}`);
    } catch (err) {
        console.error("DB error:", err.message);
        buffer.unshift(...batch);
    }
}

console.log("Redis → Timescale Consumer Started");
processTicks();

setInterval(flushToDB, 10000);
