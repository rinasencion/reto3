const http = require("http");

const server = http.createServer((req, res) => {
  let body = "";

  req.on("data", chunk => {
    body += chunk.toString();
  });

  req.on("end", () => {
    // LOGIN ✅
    if (req.method === "POST" && req.url === "/login") {
      try {
        const data = JSON.parse(body || "{}");

        if (data.username && data.password) {
          res.writeHead(200, { "Content-Type": "application/json" });
          return res.end(JSON.stringify({ authToken: "fake-jwt-token" }));
        } else {
          res.writeHead(400);
          return res.end("Invalid login format");
        }
      } catch {
        res.writeHead(400);
        return res.end("Invalid JSON");
      }
    }

    // PRODUCTS ✅
    if (req.method === "GET" && req.url === "/products") {
      res.writeHead(200, { "Content-Type": "application/json" });
      return res.end(
        JSON.stringify([
          { id: 1, name: "Item 1", price: 10 },
          { id: 2, name: "Item 2", price: 20 }
        ])
      );
    }

    // DEFAULT 404
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not Found" }));
  });
});

server.listen(8080, () => {
  console.log("✅ Mock API running at http://localhost:8080");
});