# MarketStream - Bid/Ask

Real-time tick streaming using Node.js, WebSockets, Redis Streams, and TimescaleDB.

---

## 🚀 Features
- Node.js + Express REST API
- WebSocket live tick stream
- Redis Streams for buffering ticks
- TimescaleDB for storing historical ticks
- Candle/History API
- Docker support

---

## 📦 Requirements
- Node.js >= 16
- npm >= 8
- Docker Desktop (or Docker Engine + docker-compose)

Check versions:

```
node -v
npm -v
docker -v
docker compose version
```


---

## 🔧 Installation

Install dependencies:

```
npm install
```

Run normally: Consumer and API Endpoints

```
node index.js
```

Run normally: Also start consumer inorder to send ticks to database once collected

```
node src/services/ticksConsumer.js
```

---

## ⚙️ Environment Variables

Create a `.env` file:

```
APP_PORT=5959

DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_PORT=5432
DB_NAME=marketdata

Define it in you docker file and copy it here

```

---

## 🐳 Docker Setup

Start all services:

```
docker compose up -d
```

Stop:

```
docker compose down
```

Logs:

```
docker compose logs -f
```

---

## 🐳 Example docker-compose.yml

```
version: "3.9"

services:
  timescaledb:
    image: timescale/timescaledb:latest-pg15
    container_name: timescaledb
    restart: always
    environment:
      POSTGRES_PASSWORD: -----
      POSTGRES_USER: -----
      POSTGRES_DB: ----
    ports:
      - "5432:5432"
    volumes:
      - timescale_data:/var/lib/postgresql/data

  pgadmin:
    image: dpage/pgadmin4
    restart: always
    ports:
      - "5050:80"
    environment:
      PGADMIN_DEFAULT_EMAIL: -----
      PGADMIN_DEFAULT_PASSWORD: -----

volumes:
  timescale_data:

```

---

## ▶️ Run the App

```
npm start
```

OR (dev mode):

```
npm run dev
```

Server runs at:

```
http://localhost:5959
```

---

## 🧪 API Routes

### Health check
```
GET /api/health
```

### Candle/History
```
GET /api/market/history?symbol=EURUSD&interval=1m&from=UNIX&to=UNIX
```

---

## 🔌 WebSocket

Connect:

```js
const ws = new WebSocket("ws://localhost:5959");

ws.onmessage = msg => console.log(JSON.parse(msg.data));

```

Postman:

Imagine it as a mt5 ticks reciever

```js

ws://localhost:5959/ticks

```

---

## 🛠 Troubleshooting

### Redis not receiving data
```
docker ps
```

### DB connection failing
- Check `.env`
- Check DB running
- Check credentials

---

## Project Approach explanation

### To simulate real-time MT5 tick data, I initially implemented a batch insert
system where ticks were stored in memory and flushed to TimescaleDB in batches
of 500. This worked under heavy load but failed when tick frequency was low,
because the batch never filled completely.

To solve this, I evaluated messaging systems like RabbitMQ, Kafka, and Redis
Streams. Redis Streams provided the best balance of simplicity, performance,
and reliability for a real-time tick ingestion pipeline.

The final architecture uses a producer–consumer pattern:
- Producer pushes every tick into Redis Stream (XADD)
- Consumer continuously reads ticks (XREAD BLOCK 0)
- A timed flush writes whatever is collected (1 tick or 500 ticks) to
  TimescaleDB every 10 seconds.

This ensures no tick is ever lost, database writes remain efficient, and the
system can handle both high-frequency and low-frequency tick streams cleanly.

## ✔ Done

