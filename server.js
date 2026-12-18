const { WebSocketServer } = require("ws");
const port = process.env.PORT || 8080;
const wss = new WebSocketServer({ port });

const rooms = new Map();

wss.on("connection", (ws) => {
  let myRoom = null;
  ws.on("message", (raw) => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }
    if (!msg.room) return;
    if (myRoom !== msg.room) {
      if (myRoom && rooms.has(myRoom)) rooms.get(myRoom).delete(ws);
      myRoom = msg.room;
      if (!rooms.has(myRoom)) rooms.set(myRoom, new Set());
      rooms.get(myRoom).add(ws);
    }
    const text = raw.toString();
    for (const peer of rooms.get(myRoom)) {
      if (peer !== ws && peer.readyState === 1) peer.send(text);
    }
  });
  ws.on("close", () => {
    if (myRoom && rooms.has(myRoom)) {
      rooms.get(myRoom).delete(ws);
      if (rooms.get(myRoom).size === 0) rooms.delete(myRoom);
    }
  });
});

console.log("Blackzone relay running on port", port);
