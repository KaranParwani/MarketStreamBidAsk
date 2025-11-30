const {getCandles} = require("../services/history");


async function candleHistory(request, response) {
    try {
        const { symbol, interval, from, to } = request.query;

        if (!symbol || !interval || !from || !to) {
            return response.status(400).json({ error: "Missing parameters" });
        }

        // Convert incoming UNIX (seconds) → Number
        const fromUnix = Number(from);
        const toUnix = Number(to);

        if (isNaN(fromUnix) || isNaN(toUnix)) {
            return response.status(400).json({ error: "Invalid UNIX timestamps" });
        }

        // Calling generate candle
        const data = await getCandles(symbol, interval, fromUnix, toUnix);

        // If no candles → return market ticks missing format “no_data”
        if (data.t.length === 0) {
            return response.json({
                s: "no_data",
                t: [],
                o: [],
                h: [],
                l: [],
                c: [],
                v: []
            });
        }

        return response.json({ s: "ok", ...data });

    } catch (err) {
        console.error(err);
        response.json({ s: "error", reason: err.message });
    }
}

module.exports = { candleHistory };