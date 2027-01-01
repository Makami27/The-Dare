/**
 * A minimal observable store: subscribe to changes, update state,
 * everyone subscribed gets notified. This is the hand-built version of
 * what useState/Redux do for you in a framework.
 */
function createStore(initialState) {
  let state = { ...initialState };
  const listeners = new Set();

  function getState() {
    return state;
  }

  function setState(patch) {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener(state));
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener); // unsubscribe function
  }

  return { getState, setState, subscribe };
}

export const store = createStore({
  screen: "join",       // which screen is currently active
  playerName: null,
  roomCode: null,
  players: [],          // lobby: who's joined
  scene: null,           // current scene object for this player
  tension: "low",        // "low" | "rising" | "high" — drives the vignette
  ending: null,
  detail: "",
  error: null,          // "survived" | "caught" | null
});
