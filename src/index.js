const express = require("express");
require("dotenv").config({ path: "../config/.env" });
const http = require("http");
const initWebSocket = require("./services/ticksProducer");
const pool = require("./utils/database");

const app = express();
const cors = require('cors');
const server = http.createServer(app);

// ROUTES
const historyRouter = require("./routes/history");

// Middleware setup
app.use(cors());
app.use(express.json());


// HEALTH route
app.get('/api/health', (request, response) => {
    response .json({ status: 'ok' });
});

// API Route for /history
app.use("/api/market", historyRouter);


// START SERVER ONLY IF DB WORKS
async function startServer() {
    try {
        console.log("Checking PostgresSQL connection...");

        // Run a simple test query
        await pool.query("SELECT NOW()");

        console.log("PostgresSQL connected successfully");

        // Init WS producer only after DB is ready
        initWebSocket(server);

        const PORT = process.env.APP_PORT || 3000;
        server.listen(PORT, () => {
            console.log(`HTTP + WS Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error("PostgresSQL connection failed:", err.message);
        process.exit(1);  // HARD EXIT — DO NOT CONTINUE
    }
}

startServer();
