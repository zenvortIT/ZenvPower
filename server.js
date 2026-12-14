
const http = require("http");
const { URL } = require("url");

const PORT = 3000;

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const requestUrl = new URL(
    req.url,
    `http://localhost:${PORT}`
  );

  if (req.method === "GET" && requestUrl.pathname === "/api/schedule") {
    const region = requestUrl.searchParams.get("region");
    const queue = requestUrl.searchParams.get("queue");
    const day = requestUrl.searchParams.get("day");

    if (!region || !queue || !day) {
      res.writeHead(400);
      return res.end(JSON.stringify({
        error: "Не вказано область, чергу або день."
      }));
    }

    const validQueues = [
      "1.1", "1.2", "2.1", "2.2",
      "3.1", "3.2", "4.1", "4.2",
      "5.1", "5.2", "6.1", "6.2"
    ];

    if (!validQueues.includes(queue) ||
        !["today", "tomorrow"].includes(day)) {
      res.writeHead(400);
      return res.end(JSON.stringify({
        error: "Неправильні параметри запиту."
      }));
    }

    res.writeHead(200);
    return res.end(JSON.stringify({
      region,
      queue,
      day,
      intervals: [],
      updatedAt: null,
      message: "Офіційні дані ще не підключені."
    }));
  }

  res.writeHead(404);
  res.end(JSON.stringify({
    error: "Сторінку не знайдено."
  }));
});

server.listen(PORT, () => {
  console.log(`ZenvPower server працює: http://localhost:${PORT}`);
});
