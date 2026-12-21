// node src/components/agent-game.test.js
import assert from "node:assert";
import {createGame, GOAL} from "./agent-game.js";

const settle = g => {
  for (let i = 0; i < 5000; i++) {
    g.step();
    assert(!g.walls[g.at], "agent walked into a wall");
    if (g.solved) return i;
  }
  assert.fail("never found the shortest path");
};

const g = createGame();
console.log("first solve:", settle(g), "ticks, path", g.distance());

// every wall flip, accepted or not, leaves a board it can solve again
for (let c = 0; c < g.walls.length; c++) {
  const before = [...g.walls];
  if (!g.toggle(c)) assert.deepEqual(g.walls, before, "refused flip changed the board");
  settle(g);
}
assert.equal(g.toggle(GOAL), false);

// sealing the goal in is refused
const s = createGame();
const [up, left] = [GOAL - 10, GOAL - 1];
if (!s.walls[left]) s.toggle(left);
assert.equal(s.toggle(up), false);
console.log("ok");
