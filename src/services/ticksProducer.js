const WebSocket = require("ws");
const Redis = require("ioredis");

const redis = new Redis();

let activeClients = 0;

function initWebSocket(server) {
    const wss = new WebSocket.Server({
        server,
        path: "/ticks"
    });

    wss.on("connection", (ws) => {
        activeClients++;
        console.log("Client connected:", activeClients);

        ws.on("close", () => {
            activeClients--;
            console.log("Client disconnected:", activeClients);
        });
    });

    setInterval(() => {
        if (activeClients === 0) return; // no clients = no production

        const bid = +(100 + Math.random() * 2).toFixed(5);
        const ask = +(bid + 0.0003).toFixed(5);

        // Imagine this as a MT5 Subscriber - That has every symbol config Bid/Ask
        const ticks = [
            { symbol: "EURUSD", bid, ask, timestamp: Date.now() },
            { symbol: "GBPUSD", bid: bid + 0.0020, ask: ask + 0.0020, timestamp: Date.now() },
            { symbol: "XAUUSD", bid: bid + 0.0040, ask: ask + 0.0040, timestamp: Date.now() },
            { symbol: "BTCUSD", bid: bid + 10, ask: ask + 10, timestamp: Date.now() }
        ];

        // Push to Redis Stream
        ticks.forEach(t => {
            redis.xadd(
                "ticks",
                "*", // * means redis will assign its OWN ID
                "symbol", t.symbol,
                "bid", String(t.bid),
                "ask", String(t.ask),
                "timestamp", String(t.timestamp)
            );
        });

        // Broadcast to clients
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(ticks));
            }
        });

    }, 100);
}

module.exports = initWebSocket;
