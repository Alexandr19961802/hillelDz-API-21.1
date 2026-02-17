const http = require("http");

let todos = [
  { id: 1, title: "First todo", done: false },
  { id: 2, title: "Second todo", done: true },
];
let nextId = 3;

function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => resolve(body ? JSON.parse(body) : {}));
  });
}

http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      });
      return res.end();
    }
    if (req.method === "GET" && req.url === "/todos") {
      return send(res, 200, todos);
    }

    
    if (req.method === "POST" && req.url === "/todos") {
      const body = await readBody(req);
      if (!body.title) return send(res, 400, { error: "title required" });

      const newTodo = { id: nextId++, title: body.title, done: false };
      todos.push(newTodo);
      return send(res, 201, newTodo);
    }

    
    const match = req.url.match(/^\/todos\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);
      const todo = todos.find((t) => t.id === id);
      if (!todo) return send(res, 404, { error: "not found" });

     
      if (req.method === "PATCH") {
        const body = await readBody(req);
        if (body.title !== undefined) todo.title = body.title;
        if (body.done !== undefined) todo.done = body.done;
        return send(res, 200, todo);
      }

   
      if (req.method === "DELETE") {
        todos = todos.filter((t) => t.id !== id);
        res.writeHead(204, { "Access-Control-Allow-Origin": "*" });
        return res.end();
      }
    }

   
    send(res, 404, { error: "route not found" });
  })
  .listen(3001, () => {
    console.log("Backend запущен: http://localhost:3001");
  });
