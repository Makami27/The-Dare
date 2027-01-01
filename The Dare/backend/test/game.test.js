import test from "node:test";
import assert from "node:assert/strict";
import * as g from "../src/game.js";

function setup(count) {
  const game = g.createGame();
  for (let i = 0; i < count; i++) g.addPlayer(game, i, `p${i}`);
  g.start(game);
  return game;
}
const play = (game, ...ids) => { ids.forEach((c, i) => assert.ok(g.choose(game, i, c))); return g.advance(game); };

test("one player's noise changes where the entity goes", () => {
  const game = setup(3);
  play(game, "mock", "drawers", "call");
  assert.equal(game.world.entityRoom, "Upstairs Hallway");
  assert.equal(g.view(game, 2).tension, "high");
});

test("only the first grab gets the key", () => {
  const game = setup(2);
  play(game, "quiet", "drawers");
  play(game, "study", "study");
  assert.equal(game.world.keyHolder, "Tobi");
});

test("no double choice, and only one survivor", () => {
  const game = setup(2);
  play(game, "quiet", "door");
  assert.ok(g.choose(game, 0, "stay"));
  assert.ok(!g.choose(game, 0, "stay"));
  g.choose(game, 1, "stay");
  g.advance(game);
  const results = play(game, "back", "kitchenExit");
  assert.equal([...results.values()].filter(Boolean).length, 1);
});
