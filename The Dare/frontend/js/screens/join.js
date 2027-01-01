import { store } from "../state.js";
import { socket } from "../socket.js";
import { escapeHtml } from "../escape.js";

export function renderJoin(root) {
  const { error, playerName, roomCode } = store.getState();

  root.innerHTML = `
    <div class="screen screen-join">
      <h1>The Dare</h1>
      <p>Five of you went in. The door locked behind you. By dawn, only one walks back out.</p>
      <p role="alert">${escapeHtml(error ?? "")}</p>
      <form id="join-form">
        <div class="field">
          <label for="name">Your name</label>
          <input id="name" type="text" value="${escapeHtml(playerName ?? "")}" required maxlength="20" autocomplete="off" />
        </div>
        <div class="field">
          <label for="room">Room code</label>
          <input id="room" type="text" value="${escapeHtml(roomCode ?? "")}" required maxlength="6" autocomplete="off" placeholder="e.g. HOUSE1" />
        </div>
        <button type="submit" class="primary-button">Enter the house</button>
      </form>
    </div>
  `;

  root.querySelector("#join-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const playerName = root.querySelector("#name").value.trim();
    const roomCode = root.querySelector("#room").value.trim().toUpperCase();
    if (!playerName || !roomCode) return;

    store.setState({ playerName, roomCode, error: null });
    socket.send({ type: "join", playerName, roomCode });
  });
}
