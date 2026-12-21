/**
 * The maze agent, no DOM. It starts knowing nothing and remembers what each move
 * did. A move it hasn't tried is assumed to be as good as the goal, so it gets
 * curious about gaps in its memory and settles on the shortest path by itself.
 */
export const COLS = 10;
// S start, G goal, # wall
const MAP = [
  "S..#......",
  ".#.#.####.",
  ".#...#....",
  ".####.#.#.",
  "......#.#.",
  ".#.##.#.#.",
  ".#..#...#G"
].join("");
const START = MAP.indexOf("S");
export const GOAL = MAP.indexOf("G");
const SIZE = MAP.length;
const GAMMA = 0.95;

/** The cell a move points at, or -1 off the board. Moves: up, right, down, left. */
const toward = (s, a) => {
  const x = (s % COLS) + [0, 1, 0, -1][a];
  const y = Math.floor(s / COLS) + [-1, 0, 1, 0][a];
  const t = y * COLS + x;
  return x < 0 || x >= COLS || y < 0 || t >= SIZE ? -1 : t;
};
const MOVES = [0, 1, 2, 3];

export function createGame() {
  const walls = Array.from(MAP, c => c === "#");
  /** memory[s][a] = the cell that move ended in, undefined until tried */
  const memory = walls.map(() => []);
  const value = walls.map(() => 1);
  const g = {walls, memory, value, at: START, run: 1, steps: 0, solved: false};

  const worth = (s, a) => {
    const next = memory[s][a];
    return next === undefined || next === GOAL ? 1 : GAMMA * value[next];
  };
  const best = s => Math.max(...MOVES.map(a => worth(s, a)));
  const think = () => {
    // values only ever need to travel the length of the board's longest path
    for (let i = 0; i < SIZE; i++) for (let s = 0; s < SIZE; s++) value[s] = best(s);
  };

  /** Steps from `from` to the goal, Infinity if it is walled off. */
  g.distance = (from = START) => {
    const dist = {[from]: 0};
    const queue = [from];
    for (const s of queue) {
      if (s === GOAL) return dist[s];
      for (const a of MOVES) {
        const t = toward(s, a);
        if (t < 0 || walls[t] || t in dist) continue;
        dist[t] = dist[s] + 1;
        queue.push(t);
      }
    }
    return Infinity;
  };

  /** One move. At the goal, the next tick starts a new run. */
  g.step = () => {
    if (g.at === GOAL) {
      g.at = START;
      g.run++;
      g.steps = 0;
      return;
    }
    const top = best(g.at);
    const a = MOVES.find(m => worth(g.at, m) === top);
    const t = toward(g.at, a);
    const next = t < 0 || walls[t] ? g.at : t;
    memory[g.at][a] = next;
    g.at = next;
    g.steps++;
    if (g.at === GOAL) g.solved = g.steps === g.distance();
    think();
  };

  /** Flip a wall. False if the cell is taken or it would seal the goal off. */
  g.toggle = c => {
    if (c === START || c === GOAL || c === g.at) return false;
    walls[c] = !walls[c];
    if (g.distance() === Infinity || g.distance(g.at) === Infinity) {
      walls[c] = !walls[c];
      return false;
    }
    // what it knew about this cell is out of date
    memory[c] = [];
    for (const a of MOVES) {
      const n = toward(c, a);
      if (n >= 0) delete memory[n][(a + 2) % 4];
    }
    g.solved = false;
    think();
    return true;
  };

  return g;
}
