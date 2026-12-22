// node src/components/agent-walk.test.js
import assert from "node:assert";
import {
  R,
  SIDE,
  beside,
  createWalker,
  fold,
  inView,
  keepUp,
  nearest,
  route,
  stand
} from "./agent-walk.js";

// a page like the real one: headings made of letters, cards, a floor
const WIDTH = 1200;
const FLOOR = {x1: 0, x2: WIDTH, y: 9000};
const ledges = [FLOOR];
for (let y = 600; y < 9000; y += 400) {
  for (let i = 0; i < 12; i++)
    ledges.push({x1: 100 + i * 30, x2: 126 + i * 30, y: y + (i % 3) * 9});
  ledges.push({x1: 100, x2: 580, y: y + 120}, {x1: 620, x2: 1100, y: y + 120});
}
// it is its own size, except where a ledge says otherwise
const tiny = {x1: 50, x2: 50, y: 9, scale: 0.5};
assert.deepEqual(stand(tiny, 0), {x: 50, y: 9, scale: 0.5, ledge: tiny});
assert.equal(stand(FLOOR, 0).scale, 1);

const until = (w, done, limit = 20) => {
  for (let t = 0; t < limit; t += 1 / 60) {
    w.step(1 / 60);
    if (done()) return t;
  }
  assert.fail(`still in mode ${w.mode} after ${limit}s`);
};

// standing: inside the ends, in the middle of anything thinner than the agent
assert.equal(stand({x1: 0, x2: 100, y: 5}, -50).x, R);
assert.equal(stand({x1: 0, x2: 20, y: 5}, 90).x, 10);
assert.equal(nearest(ledges, 300, 5000, 0.001), undefined);

// a route is on ledges, never turns back and ends at the goal, up or down
for (const [a, b] of [
  [700, 8900],
  [8900, 700],
  [700, 1500],
  [700, 705],
  [700, 700]
]) {
  const from = {x: 300, y: a};
  const goal = stand({x1: 200, x2: 260, y: b}, 230);
  const way = route(ledges, from, goal);
  assert.equal(way.at(-1), goal);
  assert(way.length <= 5, "too many leaps");
  let y = a;
  for (const stop of way) {
    assert(
      Math.sign(stop.y - y) === Math.sign(b - a) || stop === goal,
      "turned back"
    );
    assert.equal(stop.y, stop.ledge.y);
    y = stop.y;
  }
}

// nor on a page with next to nothing to stand on
for (const [a, b] of [
  [700, 8900],
  [8900, 700]
]) {
  const sparse = [1000, 4000, 8000].map(y => ({x1: 0, x2: 900, y}));
  const goal = stand({x1: 0, x2: 900, y: b}, 400);
  const ys = [a, ...route(sparse, {x: 300, y: a}, goal).map(s => s.y)];
  for (let i = 1; i < ys.length; i++)
    assert(Math.sign(ys[i] - ys[i - 1]) === Math.sign(b - a), "turned back");
}

// wherever it was, one hop puts it in front of the visitor
for (const height of [900, 640]) {
  for (const top of [300, 500, 2500, 7900]) {
    for (const y of [top - 4000, top + 100, top + height / 2, top + 5000]) {
      const to = keepUp(ledges, [], {x: 300, y}, top, height, 117);
      assert(inView(to.y, top, height, 117) && to.y === to.ledge.y);
    }
  }
}
// that is below the menu and not at the very bottom, and there it stays out of both
assert.deepEqual(
  [1100, 1101, 1719, 1720].map(y => inView(y, 1000, 900, 100)),
  [false, true, true, false]
);
const only = y => [{x1: 0, x2: 900, y}];
for (const y of [1100, 1630])
  assert.equal(keepUp(only(y), [], {x: 300, y: 0}, 1000, 900, 100), undefined);
for (const y of [1101, 1629])
  assert.equal(keepUp(only(y), [], {x: 300, y: 0}, 1000, 900, 100).y, y);
// low when they scroll down and high when they scroll up, so it isn't off again at once
const both = [...only(360), ...only(558)];
assert.equal(keepUp(both, [], {x: 300, y: -500}, 0, 900, 100).y, 558);
assert.equal(keepUp(both, [], {x: 300, y: 2000}, 0, 900, 100).y, 360);

// a bit out of its way for a place where it has something to say, if there is one
const from = {x: 300, y: -500};
assert.equal(keepUp(both, [], from, 0, 900, 100, to => to.y === 360).y, 360);
assert.equal(keepUp(both, [], from, 0, 900, 100, () => false).y, 558);

// long lines go in two rows, broken at a pause if there is one near the middle
for (const line of [
  "Drag me onto the game board.",
  "My maze is a toy.\nThis is the real thing.",
  "It clicks through websites\nso you don't have to.",
  "Yash added the maths for\ncolliding balls. Ouch.",
  "Donaudampfschifffahrtsgesellschaft"
])
  assert.equal(fold(line.replace("\n", " ")), line);
assert.equal(fold("Drag me onto the game board.", 22).indexOf("\n"), 12); // on a phone

// its words go next to it, else above it, never over the page's or past the block
{
  const at = {x: 400, y: 500};
  const text = (x1, x2, y) => ({x1, x2, y, h: 20});
  const put = (lines, x1 = 0, x2 = 800) =>
    beside(at, [200, 54], lines, {x1, x2});
  assert.deepEqual(
    [put([]), put([], 0, 600), put([], 300, 500)].map(s => s.side),
    ["right", "left", "above"]
  );
  assert.equal(put([], 300, 500).x, 300);
  assert.equal(put([text(440, 800, 480)]).side, "left");
  // words under its feet push it up, words over its head down, both close it out
  const [under, over] = [text(0, 800, 515), text(0, 800, 450)];
  assert(put([under]).y + 54 < 500 && put([over]).y > 455);
  assert.equal(
    put([under, over, text(0, 800, 420), text(0, 800, 385)]),
    undefined
  );
  // and it moves away a little if that is all it takes
  assert.equal(put([text(0, 445, 470)], 390).x, 400 + R + 36);
}

// it moves along the ledge to not stand on words, and stays away if they fill it
{
  const line = {x1: 100, x2: 700, y: 500};
  const from = {x: 300, y: 0};
  const words = x2 => [
    {x1: 100, x2, y: 490},
    {x1: 0, x2: 900, y: 460}
  ];
  assert.equal(keepUp([line], words(90), from, 0, 900, 161).x, 300);
  assert.equal(keepUp([line], words(600), from, 0, 900, 161).x, 700 - R);
  assert.equal(keepUp([line], words(700), from, 0, 900, 161), undefined);
}

// it gets there, says so once, and the whole page takes a few seconds
{
  const w = Object.assign(createWalker(), {
    ledges,
    width: WIDTH,
    x: 300,
    y: 720,
    scale: 0.5
  });
  let arrived = 0;
  const goal = {...stand(ledges.at(-1), 700), then: () => arrived++};
  w.go(route(ledges, w, goal));
  const took = until(w, () => arrived);
  assert.deepEqual([w.x, w.y, w.scale], [goal.x, goal.y, 1]);
  assert(took > 1 && took < 5, `trip took ${took}s`);
  w.step(1 / 60);
  assert.equal(arrived, 1);
}

// a long leap goes head over heels and ends upright, one straight up doesn't
for (const [x, y, rolls] of [
  [500, 600, 1],
  [100, 1100, 1],
  [310, 400, 0],
  [340, 800, 0]
]) {
  const w = Object.assign(createWalker(), {width: WIDTH, x: 300, y: 800});
  let most = 0;
  w.go([{x, y}]);
  until(w, () => {
    if (Math.abs(w.turn) > Math.abs(most)) most = w.turn;
    return w.mode === "stand";
  });
  assert.equal(Math.round(most / 360), rolls * Math.sign(x - 300));
  assert.equal(Math.round(w.turn), 0);
}

// let go below the end of the page, it comes back up onto that
{
  const end = {x1: 0, x2: WIDTH, y: 900};
  const w = Object.assign(createWalker(), {
    ledges: [end, {x1: 0, x2: WIDTH, y: 300}],
    width: WIDTH,
    x: 300,
    y: 930,
    mode: "fly"
  });
  until(w, () => w.mode === "stand");
  assert.equal(w.ledge, end);
  assert.equal(w.y, 900);
}

// a fast scroll takes it from side to side, and never off the page
for (const width of [320, 390, WIDTH]) {
  const w = Object.assign(createWalker(), {width, x: SIDE});
  w.hold();
  const xs = [];
  let top = 500;
  for (let i = 0; i < 60 * 8; i++) {
    if (w.skip(500, 1 / 60)) xs.push(w.x);
    top = Math.min(top, w.y);
    assert(w.x >= SIDE && w.x <= width - SIDE);
    assert(w.y <= 500);
  }
  assert(top > 440 && top < 470);
  const steps = xs.slice(1).map((x, i) => x - xs[i]);
  assert(steps.length > 15 && steps.every(dx => Math.abs(dx) > 80));
  // back and forth, once it has come to the middle
  assert(steps.slice(2).every((dx, i, all) => !i || dx * all[i - 1] < 0));
}

// sent somewhere else in mid-leap, the first errand is dropped without a word
{
  const w = Object.assign(createWalker(), {
    ledges,
    width: WIDTH,
    x: 300,
    y: 720
  });
  let first = 0;
  let second = 0;
  w.go([{...stand(FLOOR, 500), then: () => first++}]);
  for (let i = 0; i < 20; i++) w.step(1 / 60);
  w.go([{...stand(ledges[1], 100), then: () => second++}]);
  until(w, () => second);
  assert.deepEqual([first, second, w.y], [0, 1, ledges[1].y]);
}

// thrown from anywhere at any speed, it stays on the page and comes to rest on a ledge
for (let n = 0; n < 600; n++) {
  const w = Object.assign(createWalker(), {ledges, width: WIDTH});
  Object.assign(w, {x: 20 + ((n * 137) % 1160), y: 60 + ((n * 911) % 8900)});
  w.hold();
  const dt = n % 3 ? 1 / 60 : 0.05; // slow machines too
  for (let i = 0; i < 6; i++)
    w.carry(w.x + ((n * 7) % 41) - 20, w.y + ((n * 13) % 61) - 30, dt);
  w.drop();
  let t = 0;
  while (w.mode === "fly") {
    w.step(dt);
    assert(
      w.x >= SIDE && w.x <= WIDTH - SIDE && w.y <= FLOOR.y,
      `left the page at ${w.x}, ${w.y}`
    );
    assert((t += dt) < 30, "never landed");
  }
  assert.equal(w.y, w.ledge.y);
}

// falling fast past two edges at once, the upper one catches it
{
  const upper = {x1: 0, x2: 200, y: 500};
  const lower = {x1: 0, x2: 200, y: 509};
  for (const both of [
    [upper, lower],
    [lower, upper]
  ]) {
    const w = Object.assign(createWalker(), {ledges: both, width: WIDTH});
    Object.assign(w, {x: 100, y: 490, vy: 1500, mode: "fly"});
    w.step(1 / 60);
    assert.equal(w.ledge, upper);
  }
}

// left alone it fidgets, but never onto the next block, so it has nothing new to say
{
  const cards = ["a", "b"].map((about, i) => ({
    x1: i * 110,
    x2: i * 110 + 100,
    y: 500,
    about
  }));
  const w = Object.assign(createWalker(), {ledges: cards, width: 210});
  Object.assign(w, stand(cards[0], 100));
  for (let i = 0; i < 60 * 60; i++) {
    w.step(1 / 60);
    assert.equal(w.ledge, cards[0]);
  }
}

// and never far
{
  const w = Object.assign(createWalker(), {
    ledges,
    width: WIDTH,
    ...stand(ledges[5], 0)
  });
  for (let i = 0; i < 60 * 60; i++) {
    w.step(1 / 60);
    assert(Math.abs(w.y - ledges[5].y) < 60 && !Number.isNaN(w.squash));
  }
}
console.log("ok");
