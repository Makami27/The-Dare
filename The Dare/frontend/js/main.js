import { store } from "./state.js";
import { render } from "./router.js";
import { socket } from "./socket.js";

// Whenever state changes, re-render whatever screen is currently active.
store.subscribe(render);

// Wire server events (mocked for now) into state updates.
socket.on("lobby_update", ({ players }) => {
  store.setState({ players, screen: "lobby", error: null });
});

socket.on("scene_update", (scene) => {
  store.setState({
    scene,
    tension: scene.tension,
    screen: "scene",
    error: null,
  });
});

socket.on("ending", ({ ending, detail }) => {
  store.setState({ ending, detail, screen: "ending" });
});

socket.on("problem", ({ message }) => store.setState({ error: message }));

socket.on("closed", () => {
  if (store.getState().screen !== "ending") {
    store.setState({ screen: "join", error: "Connection lost. Refresh to rejoin." });
  }
});

socket.connect();

// Initial render
render(store.getState());
