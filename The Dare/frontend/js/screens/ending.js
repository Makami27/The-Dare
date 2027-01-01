import { store } from "../state.js";

export function renderEnding(root) {
  const { ending, detail } = store.getState();
  const survived = ending === "survived";

  root.innerHTML = `
    <div class="screen screen-ending ${survived ? "survived" : "caught"}">
      <h1>${survived ? "You made it out." : "You didn't make it out."}</h1>
      <p>${detail}</p>
    </div>
  `;
}
