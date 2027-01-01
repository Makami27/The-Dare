// HTTP serves the frontend; WebSocket carries the game. Rooms live in memory.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { randomUUID } from "node:crypto";
import { WebSocketServer } from "ws";
import * as game from "./game.js";

const PORT = process.env.PORT || 3000;
const ROOT = resolve(import.meta.dirname, "../../frontend");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
const rooms = new Map(); // code -> { game, sockets: Map(id -> ws) }

const server = http.createServer(async (req, res) => {
  const path = req.url.split("?")[0];
  const file = resolve(ROOT, "." + (path === "/" ? "/index.html" : path));
  try {
    if (!file.startsWith(ROOT + sep)) throw new Error("outside root");
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});

const send = (ws, type, payload) => ws.send(JSON.stringify({ type, payload }));

function broadcast(room) {
  const players = [...room.game.players.values()];
  for (const [id, ws] of room.sockets) {
    if (room.game.round === 0) {
      send(ws, "lobby_update", {
        players: players.map((p) => ({ name: p.name, character: p.character, isYou: p.id === id })),
      });
    } else if (!room.game.over) {
      send(ws, "scene_update", game.view(room.game, id));
    }
  }
}

function progress(room) {
  if (game.roundComplete(room.game)) {
    const results = game.advance(room.game);
    if (results) {
      const anyone = [...results.values()].includes(true);
      for (const [id, ws] of room.sockets) {
        const survived = results.get(id);
        const detail = survived ? "The others weren't so lucky."
          : anyone ? "Someone else saw the sunrise. You didn't." : "Nobody saw the sunrise.";
        send(ws, "ending", { ending: survived ? "survived" : "caught", detail });
      }
      return;
    }
  }
  broadcast(room);
}

new WebSocketServer({ server, maxPayload: 1024 }).on("connection", (ws) => {
  const id = randomUUID();
  let code = null;

  ws.on("error", () => ws.terminate());

  ws.on("message", (raw) => {
    try {
      const msg = JSON.parse(raw);
      if (msg.type === "join" && !code) {
        const name = String(msg.playerName ?? "").trim().slice(0, 20);
        const wanted = String(msg.roomCode ?? "").trim().toUpperCase().slice(0, 6);
        if (!name || !wanted) throw new Error("Name and room code are required.");
        const room = rooms.get(wanted) ?? { game: game.createGame(), sockets: new Map() };
        game.addPlayer(room.game, id, name);
        room.sockets.set(id, ws);
        rooms.set(wanted, room);
        code = wanted;
        return broadcast(room);
      }
      const room = rooms.get(code);
      if (!room) return;
      if (msg.type === "start_game") {
        game.start(room.game);
        broadcast(room);
      } else if (msg.type === "choice" && game.choose(room.game, id, msg.choiceId)) {
        progress(room);
      }
    } catch (err) {
      send(ws, "problem", { message: err.message });
    }
  });

  ws.on("close", () => {
    const room = rooms.get(code);
    if (!room) return;
    room.sockets.delete(id);
    game.removePlayer(room.game, id);
    if (room.sockets.size === 0) rooms.delete(code);
    else if (!room.game.over) progress(room);
  });
});

server.listen(PORT, () => console.log(`The Dare: http://localhost:${PORT}`));
