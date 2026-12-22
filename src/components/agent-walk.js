/**
 * How the agent gets about once it is out of its maze, no DOM. The page is a list
 * of ledges ({x1, x2, y} in page pixels, plus a scale if it is not its own size there
 * and what they are `about`), the agent a ball with its feet at x, y. It moves like one:
 * the same gravity whatever it does, lower with every bounce, and nothing pushes it. What
 * it hits decides by its slope where it goes from there and how it turns.
 */
export const R = 18;
/** As near as it gets to the sides, so the finger-sized area around it stays on the page. */
export const SIDE = R + 12;
const GRAVITY = 2600;
const FASTEST = 2000;
const SLOWEST = 130; // that it still bounces at
const DRAG = 260; // how much slower it gets in a second as it rolls
const PUSH = 270; // that a page can give it as it scrolls
const ROLL = 180 / Math.PI / R; // degrees it turns for every pixel it goes
const MOST_LEAPS = 5;
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/** Seconds it takes to fall that far. */
export const falls = px => Math.sqrt((2 * px) / GRAVITY);
/** Seconds until it is dy further down when it goes down at v now. NaN if it never is. */
const until = (dy, v) => (Math.sqrt(v * v + 2 * GRAVITY * dy) - v) / GRAVITY;
/** The speed it needs to get that high. */
const lift = px => Math.sqrt(2 * GRAVITY * px);
/** How fast it comes off what it hits at this speed. */
const bounce = speed => speed * 0.35;

/**
 * Where the feet of a ball at x are when it touches a ledge, and how that leans there. It is
 * level on top, but the corners of a card are round, and so is a letter.
 */
const touch = (ledge, x) => {
  const {x1, x2, y, h} = ledge;
  const round = Math.min((x2 - x1) / 2, h / 2 || R);
  const r = x2 > x1 ? R + round : NaN; // the place of a letter is nothing to fall on
  const sin = (x - clamp(x, x1 + round, x2 - round)) / r;
  // no number past the end, or so far down its side that it only brushes past, so it is
  // neither above nor below that
  const cos = Math.sqrt(Math.abs(sin) < 0.9 ? 1 - sin * sin : NaN);
  return {ledge, r, sin, cos, y: y + r * (1 - cos)};
};

/** Where to stand on a ledge to be closest to x, and how big. On a thin one, the middle. */
export const stand = (ledge, x) => {
  const pad = Math.min(R, (ledge.x2 - ledge.x1) / 2);
  const at = clamp(x, ledge.x1 + pad, ledge.x2 - pad);
  return {x: at, y: ledge.y, scale: ledge.scale ?? 1, ledge};
};

/** The closest place to stand to a point, or undefined if none is within `reach`. */
export const nearest = (ledges, x, y, reach = Infinity) => {
  let best;
  for (const ledge of ledges) {
    const spot = stand(ledge, x);
    const far = Math.abs(spot.y - y) + Math.abs(spot.x - x) / 2;
    if (far < reach) [reach, best] = [far, spot];
  }
  return best;
};

/** Whether y is in front of someone who sees `height` of the page from `top`, less a menu. */
export const inView = (y, top, height, menu) =>
  y > top + menu && y < top + height * 0.8;

/**
 * Where to stand to be in front of them, undefined if there is nowhere. Not in front of
 * the `lines` of text ({x1, x2, y, h}, y at the feet of the words). It goes a bit out of
 * its way for a place where it `talks`.
 */
export const keepUp = (
  ledges,
  lines,
  {x, y},
  top,
  height,
  menu,
  talks = () => true
) => {
  // well ahead of them, so it isn't off again at once, or no further than it has to
  const seen = y > top + menu && y < top + height * 0.7;
  const ideal = seen ? y : top + height * (y < top + height / 2 ? 0.62 : 0.4);
  const near = lines.filter(l => l.y > top && l.y < top + height);
  let best;
  let least = Infinity;
  for (const ledge of ledges) {
    if (ledge.y <= top + menu || ledge.y >= top + height * 0.7) continue;
    const {x1, x2} = ledge;
    const mid = (x1 + x2) / 2;
    for (const aim of [x, x - 45, x + 45, x - 90, x + 90, x1, mid, x2]) {
      const to = stand(ledge, aim);
      let far = Math.abs(to.y - ideal) + Math.abs(to.x - x);
      const hides = l =>
        l.x1 < to.x + R && l.x2 > to.x - R && l.y < to.y && l.y > to.y - 2 * R;
      if (far >= least || near.some(hides)) continue;
      if (!talks(to)) far += 400;
      if (far < least) [least, best] = [far, to];
    }
  }
  return best;
};

/** A long line in two rows, as even as they come, but better broken where it pauses. */
export const fold = (text, most = 28) => {
  const uneven = i =>
    Math.abs(i - text.length / 2) - (/[.,:?!]/.test(text[i - 1]) ? 6 : 0);
  const [at] = [...text.matchAll(/ /g)]
    .map(space => space.index)
    .sort((a, b) => uneven(a) - uneven(b));
  if (text.length <= most || !at) return text;
  return `${text.slice(0, at)}\n${text.slice(at + 1)}`;
};

/**
 * Where a bubble of w by h goes to cover none of the `lines`, between x1 and x2: next to
 * it, somewhat higher or lower, or above it. Undefined if there is no such place.
 */
export const beside = ({x, y}, [w, h], lines, {x1, x2}) => {
  const near = lines.filter(l => Math.abs(l.y - y) < 200);
  const spots = [];
  for (const gap of [12, 36]) {
    for (const d of [0, -6, 6, -12, 12, -18, 18, -24, 24]) {
      const level = y - R - h / 2 - 4 + d;
      spots.push(
        {side: "right", x: x + R + gap, y: level},
        {side: "left", x: x - R - gap - w, y: level}
      );
    }
  }
  for (const to of [x - w / 2, x - 24, x - w + 24])
    spots.push({
      side: "above",
      x: clamp(to, x1, x2 - w),
      y: y - 2 * R - h - 10
    });
  // from the tops of the capitals to below a g, with a little air
  const covers = s => l =>
    l.x1 < s.x + w + 4 &&
    l.x2 > s.x - 4 &&
    l.y - l.h * 0.64 < s.y + h + 4 &&
    l.y + l.h * 0.17 > s.y - 4;
  return spots.find(s => s.x >= x1 && s.x + w <= x2 && !near.some(covers(s)));
};

/** Stops on the way from one place to another, zigzagging, always getting closer. */
export function route(ledges, from, to, stride = 850) {
  const dy = to.y - from.y;
  const n = clamp(Math.ceil(Math.abs(dy) / stride), 1, MOST_LEAPS);
  const way = [];
  for (let i = 1; i < n; i++) {
    const x = from.x + ((to.x - from.x) * i) / n + (i % 2 ? 90 : -90);
    // within half a leap of the ideal spot, so it can never turn back
    const stop = nearest(
      ledges,
      x,
      from.y + (dy * i) / n,
      Math.abs(dy) / n / 2
    );
    if (stop) way.push(stop);
  }
  return [...way, to];
}

export function createWalker() {
  const w = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    turn: 0,
    squash: 0,
    scale: 1,
    mode: "stand", // or hop to a place, fly until it hits something, roll, held
    rest: 1, // seconds until it fidgets
    ledge: null, // the one it stands on
    goal: null, // the y of the `loose` stop it is on its way to
    ledges: [],
    solid: null, // what it hits when it flies, if that is not just the ledges
    width: 0,
    onland: () => {} // called with the speed of every landing
  };
  let path = [];
  let hop = null;
  let spring = 0;
  let spin = 0; // degrees a second, as it last rolled off something
  let rock = 0;
  let lean = {sin: 0, cos: 1}; // what it rolls on

  const land = (ledge, speed) => {
    w.ledge = ledge;
    spring = -Math.min(speed / 60, 9);
    rock = clamp(w.vx, -300, 300);
    w.turn = ((((w.turn + 180) % 360) + 360) % 360) - 180;
    w.onland(speed);
  };

  const next = () => {
    const to = path.shift();
    w.mode = to ? "hop" : "stand";
    w.rest = 1.6 + Math.random() * 2.4;
    hop = to && {wait: 0.05, scale: 1, ...to};
    w.goal = to?.loose ? to.y : null;
  };

  /**
   * Hop from stop to stop ({x, y, ledge} plus any of wait, up, time, scale, then). `up` is
   * how high it jumps, at `most` if it goes far, `time` how long it takes instead. On its way to a `loose` one it stays
   * where it is on screen when the page scrolls. A leap already in the air is finished first,
   * without its `then`.
   */
  w.go = stops => {
    path = [...stops];
    if (w.mode === "hop") hop.then = null;
    else next();
  };

  w.hold = () => {
    path = [];
    w.goal = null;
    w.vx = w.vy = spin = rock = 0;
    w.mode = "held";
  };
  /** While held. How fast the hand moves is how fast it gets thrown. */
  w.carry = (x, y, dt) => {
    w.vx += ((x - w.x) / dt - w.vx) * 0.35;
    w.vy += ((y - w.y) / dt - w.vy) * 0.35;
    w.x = x;
    w.y = y;
    w.turn = clamp(w.vx * 0.02, -28, 28);
  };
  /** Let go. Returns the speed it leaves the hand with. */
  w.drop = () => {
    w.mode = "fly";
    w.vx = clamp(w.vx, -FASTEST, FASTEST);
    w.vy = clamp(w.vy, -FASTEST, FASTEST);
    return Math.hypot(w.vx, w.vy);
  };
  /** There is nowhere to go any more. In the air it falls on, before the leap it stays. */
  w.fall = () => {
    path = [];
    w.goal = null;
    w.mode = w.mode === "hop" && hop.wait > 0 ? "stand" : "fly";
  };
  /** Knocked off to the side and `up`, or down if that is negative. */
  w.toss = (vx, up) => {
    w.fall();
    w.vx = vx;
    w.vy = -Math.sign(up) * lift(Math.abs(up));
    spin = vx * ROLL;
  };

  /** Everything about a leap follows from how high it goes, or how long it takes. */
  const aim = pace => {
    const [dx, dy] = [hop.x - w.x, hop.y - w.y];
    // over the edge of a place higher up, even if the page takes that away or stops
    const least = dy < 0 ? lift(12 - dy) + Math.max(pace, 0) : 0;
    // and rather high than in a hurry to the side, if nobody is waiting for it
    const slow = Math.min(Math.abs(dx) / 300, 0.7);
    const t = hop.loose ? Math.max(slow, falls(Math.abs(dy))) : 0;
    const high = t && (GRAVITY * t) / 2 - dy / t + pace;
    // a page that goes down with it takes some of the height
    const up = lift(hop.up ?? 24 + Math.abs(dx) * 0.1) + Math.min(pace, 0);
    if (hop.time) w.vy = dy / hop.time - (GRAVITY * hop.time) / 2;
    else
      w.vy = -Math.max(
        Math.min(Math.max(up, high), lift(hop.most ?? 1e4)),
        least
      );
    hop.left = hop.time || until(dy, w.vy + pace);
    hop.turn = 360 * Math.round((dx * ROLL) / 360); // lands on its feet
  };
  const jump = pace => {
    aim(pace);
    const v = Math.min(bounce(w.vy + pace + GRAVITY * hop.left), 500);
    if (path.length || !hop.ledge || v < SLOWEST) return;
    // it comes down short of the last stop, and gets there in the bounces
    const up = (v * v) / GRAVITY / 2;
    const rest = {wait: 0, time: 0, most: 1e4, then: null, left: 0};
    path = [{...hop, ...rest, up}];
    const x = w.x + (hop.x - w.x) / (1 + (2 * v) / GRAVITY / hop.left);
    const same = w.ledges.filter(l => l.about === hop.ledge.about);
    Object.assign(hop, nearest(same, x, hop.y, 50));
    aim(pace);
  };
  const leap = (dt, moved, pace) => {
    if (hop.wait > 0 && (hop.wait -= dt) > 0) return;
    if (!hop.loose) moved = pace = 0;
    if (hop.left) w.y += moved; // or it was still on the page
    if (!hop.left) jump(pace);
    const left = hop.loose ? until(hop.y - w.y, w.vy + pace) : hop.left;
    // the page has taken it out of reach
    if (!(left > -0.1)) return w.fall();
    const t = Math.min(dt, left);
    const part = left > dt ? dt / left : 1;
    w.vx = (hop.x - w.x) / Math.max(left, dt);
    spin = (hop.turn - w.turn) / Math.max(left, dt);
    for (const k of ["x", "scale", "turn"]) w[k] += (hop[k] - w[k]) * part;
    w.y += w.vy * t + (GRAVITY * t * t) / 2;
    w.vy += GRAVITY * t;
    hop.left = left - t;
    if (part < 1) return;
    w.y = hop.y;
    spin = w.vx * ROLL;
    land(hop.ledge, Math.abs(w.vy + pace));
    hop.then?.(); // may call go(), which only swaps the path while mode is "hop"
    if (w.mode === "hop") next();
  };

  /**
   * Comes off something that leans like that and moves up at `pace`, as any solid ball that
   * doesn't slip. Returns how hard it was, 0 if it is on its way off.
   */
  const strike = ({sin, cos}, pace) => {
    const vy = w.vy + pace;
    const hard = vy * cos - w.vx * sin;
    if (!(hard > 0)) return 0;
    const off = bounce(hard);
    const along = (0.8 * (5 * (w.vx * cos + vy * sin) + (2 * spin) / ROLL)) / 7;
    w.vx = along * cos + off * sin;
    w.vy = along * sin - off * cos - pace;
    spin = along * ROLL;
    return hard;
  };
  const fly = (dt, moved, pace) => {
    const solid = w.solid ?? w.ledges;
    // when the page jumps, only the last bit of that goes past it
    const past = clamp(moved, -200, 200);
    w.y += moved - past;
    // let go below the lowest edge, it lands on that
    const y0 = Math.min(w.y, Math.max(...solid.map(l => l.y)));
    w.x += w.vx * dt;
    w.y += past + w.vy * dt + (GRAVITY * dt * dt) / 2;
    w.vy = Math.min(w.vy + GRAVITY * dt, FASTEST);
    w.turn += spin * dt;
    // the sides of the page, and its top
    const side = w.x < SIDE ? 1 : w.x > w.width - SIDE ? -1 : 0;
    w.x = clamp(w.x, SIDE, w.width - SIDE);
    if (side * w.vx < 0) strike({sin: side, cos: 0}, 0);
    if (w.y < 2 * R && w.vy < 0) {
      w.y = 2 * R;
      w.vy *= -0.4;
    }
    if (w.vy <= 0) return;
    // the first thing it came down on in this frame
    let hit;
    for (const l of solid) {
      const to = touch(l, w.x);
      if (to.y >= y0 - 1 && to.y <= w.y && !(hit?.y <= to.y)) hit = to;
    }
    // a fast page would throw it off the screen
    const push = hit?.ledge.still ? 0 : clamp(pace, -PUSH, PUSH);
    const hard = hit && strike(hit, push);
    if (!hard) return;
    w.y = hit.y;
    land(hit.ledge, hard);
    if (w.mode !== "fly" || bounce(hard) > SLOWEST || w.vy < -SLOWEST) return;
    w.mode = "roll";
    w.vx = spin / ROLL;
    lean = hit;
  };
  /** Along what it is on, where vx is how fast it rolls, and around the end of that. */
  const roll = dt => {
    // the highest there, so it goes on from letter to letter
    let on;
    for (const l of w.ledges) {
      const to = touch(l, w.x);
      if (Math.abs(to.y - w.y) < 3 && !(on?.y <= to.y)) on = to;
    }
    // past the end, or too fast to stay on the way around it
    if (!on || (on.sin && w.vx ** 2 > GRAVITY * on.r * on.cos)) {
      w.mode = "fly";
      spin = w.vx * ROLL;
      [w.vx, w.vy] = [w.vx * lean.cos, w.vx * lean.sin];
      return;
    }
    // where two meet it runs against the next one, and may stay in the dip
    const dip = on.ledge !== lean.ledge && on.sin * lean.sin < 0;
    if (on.ledge !== lean.ledge) w.vx *= on.cos * lean.cos + on.sin * lean.sin;
    [w.ledge, lean] = [on.ledge, on];
    const pull = (5 / 7) * GRAVITY * on.sin; // the rest of it goes into the spin
    const v = w.vx + pull * dt;
    const stops = Math.abs(v) <= DRAG * dt && Math.abs(pull) <= DRAG;
    if (stops || (dip && Math.abs(v) < 60)) return next();
    w.vx = v - Math.sign(v) * Math.min(Math.abs(v), DRAG * dt);
    w.x = clamp(w.x + w.vx * on.cos * dt, SIDE, w.width - SIDE);
    w.y = touch(on.ledge, w.x).y || w.y;
    w.turn += w.vx * ROLL * dt;
  };

  /** A frame of dt seconds, in which the page `moved` by some pixels, at `pace` a second. */
  w.step = (dt, moved = 0, pace = 0) => {
    const crouched = w.mode === "hop" && hop.wait > 0;
    const air = w.mode === "fly" || (w.mode === "hop" && !crouched);
    // squash and stretch: a damped spring, crouched before a leap and long in the air
    const long = air ? Math.min(Math.abs(w.vy) / 11000, 0.17) : 0;
    spring += (((crouched ? -0.28 : long) - w.squash) * 420 - spring * 17) * dt;
    w.squash = clamp(w.squash + spring * dt, -0.45, 0.45);
    if (w.mode === "stand" || crouched) {
      // bottom-heavy, so it rocks until it is upright
      rock -= (w.turn * 150 + rock * 11) * dt;
      w.turn += rock * dt;
    } else if (w.mode !== "hop")
      w.scale += (1 - w.scale) * Math.min(dt * 12, 1); // full size in the hand
    if (w.mode === "hop") leap(dt, moved, pace);
    else if (w.mode === "fly") fly(dt, moved, pace);
    else if (w.mode === "roll") roll(dt);
    else if (w.mode === "stand" && (w.rest -= dt) < 0) {
      // fidget: a small hop to the next letter, or along the edge, on the same block
      const x =
        w.x + (Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 40);
      const same = w.ledges.filter(l => l.about === w.ledge?.about);
      const to = nearest(same, x, w.y, 40);
      if (to) w.go([{...to, up: 11, wait: 0, loose: true}]);
    }
  };

  return w;
}
