/**
 * The vignette isn't decoration — it's tension made visible. As
 * `state.tension` rises, the safe, lit center shrinks and the dark
 * edges darken. This is a direct visualization of game state, not a
 * cosmetic effect layered on top.
 */
const LEVELS = {
  low: { radius: "60%", strength: 0.45 },
  rising: { radius: "45%", strength: 0.6 },
  high: { radius: "30%", strength: 0.78 },
};

export function renderVignette(container, tension) {
  let el = container.querySelector(".vignette");
  if (!el) {
    el = document.createElement("div");
    el.className = "vignette";
    container.appendChild(el);
  }

  const level = LEVELS[tension] || LEVELS.low;
  el.style.setProperty("--vignette-safe-radius", level.radius);
  el.style.setProperty("--vignette-strength", level.strength);
}

export function renderTensionDot(tension) {
  const dot = document.createElement("span");
  dot.className = "tension-dot";
  dot.dataset.level = tension === "high" ? "high" : "normal";
  return dot;
}
