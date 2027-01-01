import { store } from "../state.js";
import { socket } from "../socket.js";
import { escapeHtml } from "../escape.js";

export function renderLobby(root) {
  const { players, roomCode, error } = store.getState();

  root.innerHTML = `
    <div class="screen screen-lobby">
      <h2>Room ${escapeHtml(roomCode)}</h2>
      <p role="alert">${escapeHtml(error ?? "")}</p>
      <p class="subtitle">Waiting for everyone to enter the house...</p>
      <div class="player-list">
        ${players
          .map(
            (p) => `
          <div class="player-badge">
            <span>${escapeHtml(p.name)}${p.isYou ? " (you)" : ""}</span>
            <span class="status">${p.character ? p.character : "joining..."}</span>
          </div>
        `
          )
          .join("")}
      </div>
      <div class="screen-footer" style="margin-top: auto;">
        <button id="start-btn" class="primary-button">Start the dare</button>
      </div>
    </div>
  `;

  root.querySelector("#start-btn").addEventListener("click", () => {
    socket.send({ type: "start_game", roomCode });
  });
}
