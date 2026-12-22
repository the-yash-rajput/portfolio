// node src/components/agent-walk.test.js
import assert from "node:assert";
import {
  R,
  SIDE,
  beside,
  createWalker,
  falls,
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

// and no further than it has to if it is in front of them already
assert.equal(keepUp(both, [], {x: 300, y: 500}, 0, 900, 100).y, 558);
assert.equal(keepUp(both, [], {x: 300, y: 400}, 0, 900, 100).y, 360);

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

// it gets there, says so once when it comes down, and the whole page takes a few seconds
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
  assert(w.ledge === goal.ledge && took > 1 && took < 7, `took ${took}s`);
  until(w, () => w.mode === "stand");
  assert.deepEqual([w.x, w.y, w.scale], [goal.x, goal.y, 1]);
  assert.equal(arrived, 1);
}

/**
 * Lets it go until it stands, on a page that scrolls at `pace(t)`. Fails if anything but
 * gravity pulls at it in the air, seen from the page or, if it is `loose`, on screen.
 */
const fall = (w, {pace = () => 0, loose = true, limit = 20} = {}) => {
  const dt = 1 / 60;
  const g = 2 / falls(1) ** 2;
  const hits = [];
  w.onland = speed => hits.push({speed, x: w.x, y: w.y, ledge: w.ledge});
  let [ys, scrolled, turned, top] = [[], 0, 0, Infinity];
  for (let t = 0; t < limit; t += dt) {
    const [touches, turn, moved] = [hits.length, w.turn, pace(t) * dt];
    const [vx, speed] = [w.vx, w.vy];
    w.step(dt, moved, pace(t));
    scrolled += moved;
    const y = w.y - (loose ? scrolled : 0);
    top = Math.min(top, y);
    if (w.mode === "stand") return {hits, turned, top, took: t, scrolled};
    // still on its way, with nothing touched, nor the side of the page
    const free =
      hits.length === touches &&
      w.mode !== "roll" &&
      w.vy !== speed &&
      w.vx * vx >= 0;
    ys = free ? [...ys.slice(-2), y] : [];
    if (free) turned += w.turn - turn;
    if (ys.length < 3 || w.vy >= 2000) continue;
    const pull = (ys[2] - 2 * ys[1] + ys[0]) / dt ** 2;
    assert(Math.abs(pull - g) < 1, `pulled at ${pull} at ${t}s`);
  }
  assert.fail(`still in mode ${w.mode} after ${limit}s`);
};
const ball = (x, y, more) =>
  Object.assign(createWalker(), {ledges, width: WIDTH, x, y, ...more});

// a leap up, down, along or far obeys gravity, bounces lower every time and ends upright
// on the spot, and it has rolled as far as it went
const wide = {x1: 0, x2: WIDTH, y: 2000};
for (const [x, y] of [
  [300, 1500],
  [900, 1650],
  [340, 2000],
  [700, 2400],
  [1000, 400]
]) {
  const w = ball(x, y, {ledges: [wide]});
  w.go([stand(wide, 600)]);
  const {hits, turned} = fall(w);
  const speeds = hits.map(hit => hit.speed);
  assert(speeds.every((v, i) => !i || v < speeds[i - 1] / 2));
  assert.deepEqual([w.x, w.y, w.ledge], [600, 2000, wide]);
  // up on something it lands softly, otherwise it touches down before it is there
  assert(y > 2000 ? speeds.length === 1 : hits[0].x !== 600);
  assert(Math.abs(turned - ((600 - x) * 180) / Math.PI / R) < 360);
  assert(Math.sign(turned) === Math.sign(600 - x));
}
// so does one that has to be quick, and one straight up doesn't turn
{
  const w = ball(300, 500, {ledges: [wide]});
  w.go([{...stand(wide, 400), time: 0.6}]);
  assert(fall(w).hits[0].speed > 2500);
  const up = ball(600, 2300, {ledges: [wide]});
  up.go([stand(wide, 600)]);
  assert.equal(fall(up).turned, 0);
}

// when the page scrolls it stays where it is on screen, and still comes down on the spot
for (const pace of [
  () => 400,
  () => -250,
  t => 600 * Math.max(0, Math.sin(t * 9)),
  t => (t < 0.2 ? 0 : 900)
]) {
  const w = ball(300, 1500, {ledges: [wide]});
  w.go([{...stand(wide, 600), loose: true}]);
  // the bounces are the page's own again
  fall(w, {pace: t => (w.ledge ? 0 : pace(t))});
  assert.deepEqual([w.x, w.y, w.ledge], [600, 2000, wide]);
}
// or on whatever is next, if the page has taken that away
{
  const high = {x1: 0, x2: WIDTH, y: 1400};
  const w = ball(300, 1700, {ledges: [high, wide]});
  w.go([{...stand(high, 600), loose: true}, stand(high, 900)]);
  fall(w, {pace: t => (t > 0.1 && t < 0.5 ? 900 : 0)});
  assert.equal(w.ledge, wide);
  // unless it knows before it jumps, and a page that stops takes nothing away
  for (const pace of [() => 900, t => (t < 0.2 ? -400 : 0)]) {
    const sure = ball(300, 1700, {ledges: [high, wide]});
    sure.go([{...stand(high, 600), loose: true}]);
    fall(sure, {pace: t => (sure.ledge ? 0 : pace(t))});
    assert.equal(sure.ledge, high);
  }
  // told that before the leap it stays, in the air it falls, turning as it did
  for (const [frames, mode] of [
    [1, "stand"],
    [9, "fly"]
  ]) {
    const late = ball(300, 2000, {ledges: [high, wide]});
    late.go([{...stand(high, 600), loose: true}]);
    const turns = [];
    for (let i = 0; i <= frames; i++) {
      const before = late.turn;
      if (i === frames) late.fall();
      assert.equal(i < frames || late.mode, i < frames || mode);
      late.step(1 / 60);
      turns.push(late.turn - before);
    }
    assert(Math.abs(turns.at(-1) - turns.at(-2)) < 0.5);
    assert(mode === "stand" || turns.at(-1) > 5);
  }
}
// on its own way it goes high rather than fast to the side, but not higher than it may
for (const [dx, dy] of [
  [3, -400],
  [200, 0],
  [150, 300],
  [0, 300]
]) {
  const w = ball(300, 1000, {ledges: [{...wide, y: 1000 + dy}]});
  w.go([{...stand(w.ledges[0], 300 + dx), wait: 0, loose: true}]);
  w.step(1 / 60);
  assert(Math.abs(w.vx) < 310, `${w.vx} to the side`);
  assert(fall(w).top > 1000 + Math.min(dy, 0) - 160);
  const low = ball(300, 1000, {ledges: w.ledges});
  low.go([{...stand(w.ledges[0], 500), wait: 0, most: 5, loose: true}]);
  assert(dy <= 0 || fall(low).top > 994);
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

// a fast page keeps it bouncing on screen, but nothing level ever pushes it to the side
for (const width of [320, 390, WIDTH]) {
  const solid = [];
  for (let y = 0; y < 60000; y += 90) solid.push({x1: -99, x2: width + 99, y});
  const w = ball(SIDE, 500, {width});
  const speeds = [100];
  w.onland = () => {
    speeds.push(Math.abs(w.vx));
    w.vy = Math.min(w.vy, -250);
  };
  w.toss(100, 40);
  let y = 500;
  for (let i = 0; i < 60 * 12; i++) {
    const moved = i % 100 ? 25 : i % 200 ? -9000 : 9000; // at times the page jumps
    y += moved;
    w.solid = solid.filter(l => l.y > y + 100); // in the lower half of the screen
    w.step(1 / 60, moved, 1500);
    assert(w.mode === "fly" && w.x >= SIDE && w.x <= width - SIDE);
    assert(w.y - y > -160 && w.y - y < 300, `at ${w.y - y} on screen`);
  }
  assert(speeds.length > 15);
  assert(speeds.every((v, i) => !i || v <= speeds[i - 1]));
}

// what leans sends it off to that side and turns it that way, and it never wins any speed
for (const [ledge, x, side] of [
  [{x1: 200, x2: 600, y: 600}, 400, 0],
  [{x1: 200, x2: 600, y: 600}, 598, 1],
  [{x1: 200, x2: 600, y: 600}, 202, -1],
  [{x1: 380, x2: 420, y: 600, h: 60}, 400, 0],
  [{x1: 380, x2: 420, y: 600, h: 60}, 415, 1],
  [{x1: 380, x2: 420, y: 600, h: 60}, 385, -1]
]) {
  const w = ball(x, 300, {ledges: [ledge], mode: "fly"});
  let hit = 0;
  w.onland = speed => (hit ||= speed);
  until(w, () => hit);
  const turn = w.turn;
  w.step(1 / 60);
  assert.deepEqual([Math.sign(w.vx), Math.sign(w.turn - turn)], [side, side]);
  assert(Math.hypot(w.vx, w.vy) < Math.sqrt(2 * (2 / falls(1) ** 2) * 300));
}

// thrown onto a card it rolls on, and stops there or drops off the end, never at the
// corner, and then it rocks until it is upright
{
  const card = {x1: 200, x2: 800, y: 600};
  let off = 0;
  for (let vx = -900; vx <= 900; vx += 50) {
    const w = ball(500, 300, {ledges: [card, wide], mode: "fly", vx});
    fall(w);
    if (w.ledge === card) assert(w.x > 200 + R - 1 && w.x < 800 - R + 1);
    else off++;
    for (let i = 0; i < 90; i++) w.step(1 / 60);
    assert(Math.abs(w.turn) < 1);
  }
  assert(off > 5 && off < 30, `${off} dropped off`);
  const w = ball(300, 300, {ledges: [card], mode: "fly", vx: 400});
  const last = fall(w).hits.at(-1);
  assert(w.x - last.x > 20, `rolled ${w.x - last.x}`);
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
  while (w.mode !== "stand") {
    w.step(dt);
    assert(
      w.x >= SIDE && w.x <= WIDTH - SIDE && w.y <= FLOOR.y,
      `left the page at ${w.x}, ${w.y}`
    );
    assert((t += dt) < 30, "never landed");
  }
  // level with that, or in the dip between two letters
  const low = w.y - w.ledge.y;
  assert(low > -3 && low < (w.ledge.x2 - w.ledge.x1 > 2 * R ? 1 : 2 * R));
}

// falling fast past two edges at once, or the page brings them past it, the upper one catches it
{
  const upper = {x1: 0, x2: 200, y: 500};
  const lower = {x1: 0, x2: 200, y: 509};
  for (const [both, vy, moved] of [
    [[upper, lower], 1500, 0],
    [[lower, upper], 1500, 0],
    [[lower, upper], 10, 30]
  ]) {
    const w = Object.assign(createWalker(), {ledges: both, width: WIDTH});
    Object.assign(w, {x: 100, y: 490, vy, mode: "fly"});
    w.step(1 / 60, moved, moved * 60);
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
