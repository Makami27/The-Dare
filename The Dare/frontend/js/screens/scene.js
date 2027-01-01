import { store } from "../state.js";
import { socket } from "../socket.js";
import { renderVignette, renderTensionDot } from "../ui/vignette.js";

export function renderScene(root) {
  const { scene, tension } = store.getState();
  if (!scene) return;

  root.innerHTML = `
    <div class="screen screen-scene">
      <div>
        <div class="scene-header">
          <span class="room-label">${scene.room}</span>
        </div>
        <p class="scene-text">${scene.text}</p>
      </div>
      <div class="scene-footer">
        <p role="status">${scene.waiting ? "Waiting for the others..." : ""}</p>
        <div class="choice-list" id="choices"></div>
      </div>
    </div>
  `;

  const choiceList = root.querySelector("#choices");
  scene.choices.forEach((choice) => {
    const btn = document.createElement("button");
    btn.className = "choice-button";
    btn.textContent = choice.label;
    btn.disabled = scene.waiting;
    btn.addEventListener("click", () => {
      // Disable all choices immediately so a player can't double-submit
      // while waiting on the (mock or real) server response.
      choiceList.querySelectorAll("button").forEach((b) => (b.disabled = true));
      socket.send({ type: "choice", choiceId: choice.id });
    });
    choiceList.appendChild(btn);
  });

  // Tension indicator, next to the room label
  root.querySelector(".scene-header").appendChild(renderTensionDot(tension));

  renderVignette(document.getElementById("app"), tension);
}
