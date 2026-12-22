/**
 * How the agent gets about once it is out of its maze, no DOM. The page is a list
 * of ledges ({x1, x2, y} in page pixels, plus a scale if it is not its own size there
 * and what they are `about`), the agent a ball with its feet at x, y.
 */
export const R = 18;
/** As near as it gets to the sides, so the finger-sized area around it stays on the page. */
export const SIDE = R + 12;
const GRAVITY = 1900;
const FASTEST = 1700;
const MOST_LEAPS = 5;
const SKIP = 0.4; // seconds a bounce takes
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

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
  // well ahead of them, so it isn't off again at once
  const ideal = top + height * (y < top + height / 2 ? 0.62 : 0.4);
  const near = lines.filter(l => l.y > top && l.y < top + height);
  let best;
  let least = Infinity;
  for (const ledge of ledges) {
    if (ledge.y <= top + menu || ledge.y >= top + height * 0.7) continue;
    for (const aim of [x, ledge.x1, (ledge.x1 + ledge.x2) / 2, ledge.x2]) {
      const to = stand(ledge, aim);
      let far = Math.abs(to.y - ideal) + Math.abs(to.x - x) / 2;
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
    mode: "stand", // or hop, held, fly
    rest: 1, // seconds until it fidgets
    ledge: null, // the one it stands on
    ledges: [],
    width: 0,
    onland: () => {} // called with the speed of every landing
  };
  let path = [];
  let hop = null;
  let spring = 0;
  let fall = 0; // pixels a second, up or down
  let beat = 0; // seconds until it touches down again, while it skips
  let way = 1; // left or right

  const land = (ledge, speed) => {
    w.ledge = ledge;
    spring = -Math.min(speed / 60, 9);
    w.turn = ((((w.turn + 180) % 360) + 360) % 360) - 180;
    w.onland(speed);
  };

  const next = () => {
    const to = path.shift();
    w.mode = to ? "hop" : "stand";
    w.rest = 1.6 + Math.random() * 2.4;
    if (!to) return (hop = null);
    const dx = Math.abs(to.x - w.x);
    const dy = Math.abs(to.y - w.y);
    const far = Math.hypot(dx, dy);
    hop = {
      from: {x: w.x, y: w.y, scale: w.scale},
      t: 0,
      wait: 0.05,
      time: 0.26 + far / 3900,
      // over a quarter of the drop, so a leap down still starts with a jump up
      lift: 26 + dx * 0.1 + dy * 0.34,
      // head over heels on a long one, the way it is going
      roll: far > 120 && dx > 20 ? 360 * Math.sign(to.x - w.x) : 0,
      scale: 1,
      ...to
    };
  };

  /**
   * Hop from stop to stop ({x, y, ledge} plus any of wait, time, lift, roll, scale, then).
   * A leap already in the air is finished first, without its `then`.
   */
  w.go = stops => {
    path = [...stops];
    if (w.mode === "hop") hop.then = null;
    else next();
  };

  w.hold = () => {
    path = [];
    hop = null;
    w.vx = w.vy = beat = 0;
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
  /**
   * While a fast scroll takes it along: it bounces on y from side to side, back and forth
   * across the middle of the page. True each time it touches down.
   */
  w.skip = (y, dt) => {
    const down = (beat -= dt) <= 0;
    if (down) [beat, way, w.squash] = [SKIP, w.x < w.width / 2 ? 1 : -1, -0.2];
    const t = 1 - beat / SKIP;
    w.x += (way * Math.min(w.width * 0.28, 220) * dt) / SKIP;
    w.y = y - 4 * 44 * t * (1 - t);
    w.turn = way * 360 * t;
    return down;
  };
  /** Let go. Returns the speed it leaves the hand with. */
  w.drop = () => {
    w.mode = "fly";
    w.vx = clamp(w.vx, -FASTEST, FASTEST);
    w.vy = clamp(w.vy, -FASTEST, FASTEST);
    return Math.hypot(w.vx, w.vy);
  };

  const leap = dt => {
    if ((hop.wait -= dt) > 0) return;
    const t = (hop.t = Math.min(hop.t + dt / hop.time, 1));
    const mix = k => hop.from[k] + (hop[k] - hop.from[k]) * t;
    w.x = mix("x");
    w.y = mix("y") - 4 * hop.lift * t * (1 - t);
    w.scale = mix("scale");
    if (hop.roll) w.turn = hop.roll * t;
    if (t < 1) return;
    land(hop.ledge, (hop.lift * 4) / hop.time);
    hop.then?.(); // may call go(), which only swaps the path while mode is "hop"
    next();
  };

  const fly = dt => {
    // let go below the lowest edge, it lands on that
    const y0 = Math.min(w.y, Math.max(...w.ledges.map(l => l.y)));
    w.vy = Math.min(w.vy + GRAVITY * dt, FASTEST);
    w.x += w.vx * dt;
    w.y += w.vy * dt;
    w.turn += w.vx * dt * 0.5;
    if (w.x < SIDE || w.x > w.width - SIDE) {
      w.x = clamp(w.x, SIDE, w.width - SIDE);
      w.vx *= -0.6;
    }
    if (w.y < 2 * R && w.vy < 0) {
      w.y = 2 * R;
      w.vy *= -0.4;
    }
    if (w.vy <= 0) return;
    // the first edge it fell past in this frame
    let hit;
    for (const l of w.ledges)
      if (l.y >= y0 - 1 && l.y <= w.y && w.x > l.x1 - 4 && w.x < l.x2 + 4)
        if (!hit || l.y < hit.y) hit = l;
    if (!hit) return;
    const speed = w.vy;
    w.y = hit.y;
    if (speed > 620) {
      w.vy *= -0.38;
      w.vx *= 0.6;
    } else {
      w.x = stand(hit, w.x).x;
      next();
    }
    land(hit, speed);
  };

  w.step = dt => {
    const y0 = w.y;
    // squash and stretch: a damped spring, crouched before a leap and long in the air
    const pose = hop?.wait > 0 ? -0.28 : Math.min(fall / 11000, 0.17);
    spring += ((pose - w.squash) * 420 - spring * 17) * dt;
    w.squash = clamp(w.squash + spring * dt, -0.45, 0.45);
    if (w.mode === "hop" || w.mode === "stand") w.turn *= Math.exp(-dt * 14);
    else w.scale += (1 - w.scale) * Math.min(dt * 12, 1); // full size in the hand
    if (w.mode === "hop") leap(dt);
    else if (w.mode === "fly") fly(dt);
    else if (w.mode === "stand" && (w.rest -= dt) < 0) {
      // fidget: a small hop to the next letter, or along the edge, on the same block
      const x =
        w.x + (Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 40);
      const same = w.ledges.filter(l => l.about === w.ledge?.about);
      const to = nearest(same, x, w.y, 40);
      if (to) w.go([{...to, lift: 11, time: 0.24, wait: 0}]);
    }
    fall = w.mode === "held" ? 0 : Math.abs(w.y - y0) / dt;
  };

  return w;
}
