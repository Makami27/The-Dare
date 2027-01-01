// The only file that knows about WebSockets. Screens use connect/send/on.
const callbacks = {};
const queue = [];
let ws;

const on = (event, callback) => (callbacks[event] = callback);

function connect() {
  ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}`);
  ws.onopen = () => queue.splice(0).forEach((m) => ws.send(m));
  ws.onmessage = ({ data }) => {
    const { type, payload } = JSON.parse(data);
    callbacks[type]?.(payload);
  };
  ws.onclose = () => callbacks.closed?.();
}

function send(action) {
  const message = JSON.stringify(action);
  if (ws.readyState === WebSocket.OPEN) ws.send(message);
  else if (ws.readyState === WebSocket.CONNECTING) queue.push(message);
}

export const socket = { connect, send, on };
