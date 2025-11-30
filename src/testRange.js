const pool = require("./utils/database");

async function debug(symbol, fromUnix, toUnix) {
    console.log("========= DEBUG INFORMATION =========");

    // 1. Log your UNIX → ISO conversion
    console.log("Query FROM (UNIX):", fromUnix, "→", new Date(fromUnix * 1000).toISOString());
    console.log("Query TO   (UNIX):", toUnix, "→", new Date(toUnix * 1000).toISOString());

    console.log("-------------------------------------");

    // 2. Get MIN timestamp from DB
    const minRes = await pool.query(
        `SELECT time FROM ticks WHERE symbol=$1 ORDER BY time ASC LIMIT 1`,
        [symbol]
    );

    // 3. Get MAX timestamp from DB
    const maxRes = await pool.query(
        `SELECT time FROM ticks WHERE symbol=$1 ORDER BY time DESC LIMIT 1`,
        [symbol]
    );

    console.log("DB MIN time:", minRes.rows.length ? minRes.rows[0].time : "No data");
    console.log("DB MAX time:", maxRes.rows.length ? maxRes.rows[0].time : "No data");

    console.log("-------------------------------------");

    // 4. Check whether your range overlaps any DB range
    if (minRes.rows.length && maxRes.rows.length) {
        const dbMin = new Date(minRes.rows[0].time).getTime();
        const dbMax = new Date(maxRes.rows[0].time).getTime();

        const qFrom = fromUnix * 1000;
        const qTo = toUnix * 1000;

        if (qTo < dbMin) {
            console.log("❌ Your query range is BEFORE any DB data.");
        } else if (qFrom > dbMax) {
            console.log("❌ Your query range is AFTER all DB data.");
        } else {
            console.log("✅ Your query overlaps DB data. It SHOULD return rows.");
        }
    }

    console.log("=====================================");
}

debug("EURUSD", 1764516752, 1764517765)
    .then(() => process.exit())
    .catch(err => console.error(err));
