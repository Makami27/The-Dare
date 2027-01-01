import { renderJoin } from "./screens/join.js";
import { renderLobby } from "./screens/lobby.js";
import { renderScene } from "./screens/scene.js";
import { renderEnding } from "./screens/ending.js";

const SCREENS = {
  join: renderJoin,
  lobby: renderLobby,
  scene: renderScene,
  ending: renderEnding,
};

export function render(state) {
  const root = document.getElementById("app");
  const renderFn = SCREENS[state.screen];
  if (!renderFn) {
    console.error(`No screen registered for "${state.screen}"`);
    return;
  }
  renderFn(root);
}
