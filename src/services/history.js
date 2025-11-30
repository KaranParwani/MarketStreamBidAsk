const pool = require("../utils/database");

const intervalMap = {
    "1m": "1 minute",
    "5m": "5 minutes",
    "15m": "15 minutes",
    "1h": "1 hour",
    "1d": "1 day"
};

async function getCandles(symbol, interval, from, to) {
    const bucket = intervalMap[interval];

    if (!bucket) {
        throw new Error("Unsupported interval");
    }

    console.log(`Bucket ${interval} for ${bucket}`);

    // Convert incoming UNIX (seconds) String -> Number
    const fromUnix = Number(from);
    const toUnix = Number(to);

    if (isNaN(fromUnix) || isNaN(toUnix)) {
        console.error("Invalid interval");
    }

    // SQL query
    const sql = `
        SELECT
            time_bucket('${bucket}', time) AS bucket,
            first(bid, time) AS open,
            max(bid) AS high,
            min(bid) AS low,
            last(bid, time) AS close,
            COUNT(*) AS volume
        FROM ticks
        WHERE symbol = $1
          AND time >= to_timestamp($2)
          AND time <= to_timestamp($3)
        GROUP BY bucket
        ORDER BY bucket ASC;
    `;

    const params = [symbol, fromUnix, toUnix];

    const result = await pool.query(sql, params);

    // Convert to Assessment structure
    const t = [], o = [], h = [], l = [], c = [], v = [];

    // Lopping through all the rows and get desired Output
    result.rows.forEach(row => {
        t.push(Math.floor(new Date(row.bucket).getTime() / 1000));
        o.push(Number(row.open));
        h.push(Number(row.high));
        l.push(Number(row.low));
        c.push(Number(row.close));
        v.push(Number(row.volume));
    });

    return { t, o, h, l, c, v };
}

module.exports = { getCandles };