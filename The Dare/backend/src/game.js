// Game rules for one room. No networking here, so it can be tested directly.
import { CHARACTERS, START_ROOMS, sceneFor } from "./story.js";

const LOUD = 5;
const LAST_ROUND = 3;

export function createGame() {
  return {
    players: new Map(), // id -> player
    round: 0, // 0 = lobby
    over: false,
    world: { noiseLevel: 0, entityRoom: "Basement", keyHolder: null, itemsFound: [],
             exits: { front: false, back: true, kitchen: false } },
  };
}

export function addPlayer(game, id, name) {
  if (game.round > 0) throw new Error("That game has already started.");
  const taken = [...game.players.values()].map((p) => p.character);
  const character = CHARACTERS.find((n) => !taken.includes(n));
  if (!character) throw new Error("That house is full.");
  game.players.set(id, { id, name, character, room: START_ROOMS[character],
    choice: null, noise: 0, knows: false });
}

export function start(game) {
  if (game.round > 0) throw new Error("The game has already started.");
  if (game.players.size < 2) throw new Error("You need at least 2 players.");
  game.round = 1;
}

export function view(game, id) {
  const player = game.players.get(id);
  const { text, choices } = sceneFor(game.round, player, game.world);
  const hunted = player.room === game.world.entityRoom;
  // Only this player's room, text and labels leave the server, never the world.
  return {
    room: player.room,
    text,
    choices: choices.map(({ id, label }) => ({ id, label })),
    tension: hunted ? "high" : game.world.noiseLevel >= 3 ? "rising" : "low",
    waiting: player.choice !== null,
  };
}

// Effects apply on arrival, so the first player to grab the key gets it.
export function choose(game, id, choiceId) {
  const player = game.players.get(id);
  if (!player || game.round === 0 || game.over || player.choice) return false;
  const choice = sceneFor(game.round, player, game.world).choices.find((c) => c.id === choiceId);
  if (!choice) return false;
  const { world } = game;
  player.choice = choice;
  player.room = choice.room ?? player.room;
  player.noise += choice.noise ?? 0;
  world.noiseLevel += choice.noise ?? 0;
  if (choice.item) world.itemsFound.push(choice.item);
  if (choice.open) world.exits[choice.open] = true;
  if (choice.close) world.exits[choice.close] = false;
  if (choice.learn) player.knows = true;
  if (choice.takeKey) world.keyHolder ??= player.character;
  return true;
}

export function removePlayer(game, id) {
  const player = game.players.get(id);
  game.players.delete(id);
  // A key must not vanish with a disconnected player.
  if (player && game.world.keyHolder === player.character) game.world.keyHolder = null;
}

export const roundComplete = (game) =>
  game.round > 0 && !game.over && game.players.size > 0 &&
  [...game.players.values()].every((p) => p.choice);

// Returns null while the game goes on, or a Map of id -> survived after the last round.
export function advance(game) {
  const players = [...game.players.values()];
  if (game.round === LAST_ROUND) return resolveEnding(game, players);
  const loudest = players
    .filter((p) => p.choice.noise)
    .sort((a, b) => b.choice.noise - a.choice.noise)[0];
  if (loudest && game.world.noiseLevel >= LOUD) game.world.entityRoom = loudest.room;
  players.forEach((p) => (p.choice = null));
  game.round += 1;
  return null;
}

function resolveEnding(game, players) {
  const { world } = game;
  const canEscape = (p) => {
    const { exit } = p.choice;
    if (!exit) return false;
    const open = exit === "front" ? world.keyHolder === p.character : world.exits[exit];
    return open && (p.room !== world.entityRoom || p.knows);
  };
  const score = (p) => (p.knows ? 2 : 0) + (world.keyHolder === p.character ? 1 : 0);
  const [winner] = players.filter(canEscape).sort((a, b) => score(b) - score(a) || a.noise - b.noise);
  game.over = true;
  return new Map(players.map((p) => [p.id, p === winner]));
}
