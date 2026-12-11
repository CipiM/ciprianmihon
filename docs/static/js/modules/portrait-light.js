// The orange rim light on the portrait's outline.
// It sets --mx / --my (px, relative to the portrait) and --lit (0..1) on .portrait;
// CSS reveals portret-contur.webp through a radial mask at that point.
//
// With a mouse, the light follows the cursor.
// On a touch screen there is no cursor, so the light hangs at a fixed height of the screen,
// in the clear strip above the text: when the page opens it runs down the outline to that
// height, then the outline passes through it as the page scrolls. While a finger is on the
// first screen, it follows the finger. It is bright while something moves and settles to a
// soft glow when the page is still, so it never competes with the text for long.

const REACH = 300;   // how far right of the portrait the cursor still lights the outline (px)
const EASE = 0.2;    // how quickly the light catches up with its target (0..1 per frame)

const LAMP = 0.16;       // touch: the light hangs at this fraction of the screen's height
const LAMP_REST = 0.4;   // touch: how strong the glow stays once the page is still
const QUIET_MS = 1100;   // touch: how long after the last movement it settles
const INTRO_MS = 1600;   // touch: the first run down the outline

// The outline of the head inside the portrait, from the top of the hair to the chin:
// [height, distance from the left edge], both as fractions of the portrait's box.
const OUTLINE = [
  [0.02, 0.3], [0.07, 0.5], [0.125, 0.66], [0.19, 0.7], [0.25, 0.68], [0.31, 0.66],
  [0.375, 0.69], [0.44, 0.65], [0.5, 0.58], [0.56, 0.48], [0.625, 0.36],
];
const OUTLINE_TOP = OUTLINE[0][0];
const OUTLINE_END = OUTLINE[OUTLINE.length - 1][0];

export function initPortraitLight(hero, { reducedMotion = false } = {}) {
  if (!hero) return;
  const portrait = hero.querySelector("[data-portrait]");
  if (!portrait) return;

  const light = createLight(portrait);
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) followCursor(hero, portrait, light);
  else if (!reducedMotion) hangLamp(hero, portrait, light);
}

// Draws the light a little behind its target, so it glides instead of jumping.
function createLight(portrait) {
  let target = null;
  let pos = null;
  let frame = 0;

  const tick = () => {
    frame = 0;
    if (!target) return;
    pos = pos ? { x: pos.x + (target.x - pos.x) * EASE, y: pos.y + (target.y - pos.y) * EASE } : { ...target };
    portrait.style.setProperty("--mx", `${pos.x.toFixed(1)}px`);
    portrait.style.setProperty("--my", `${pos.y.toFixed(1)}px`);
    if (Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.5) frame = requestAnimationFrame(tick);
  };

  return {
    aim(x, y, lit) {
      target = { x, y };
      portrait.style.setProperty("--lit", String(lit));
      if (!frame) frame = requestAnimationFrame(tick);
    },
    off() {
      portrait.style.setProperty("--lit", "0");
    },
  };
}

function followCursor(hero, portrait, light) {
  hero.addEventListener("pointermove", (e) => {
    const r = portrait.getBoundingClientRect();
    const near = e.clientX < r.right + REACH && e.clientY > r.top && e.clientY < r.bottom;
    light.aim(e.clientX - r.left, e.clientY - r.top, near ? 1 : 0);
  });
  hero.addEventListener("pointerleave", () => light.off());
}

function hangLamp(hero, portrait, light) {
  let onScreen = true;
  let finger = null;
  let frame = 0;
  let awake = true;
  let quiet = 0;
  const started = performance.now();

  // Any movement (the opening run, a scroll, a finger) wakes the light; it dims again a moment later.
  const wake = () => {
    awake = true;
    clearTimeout(quiet);
    quiet = setTimeout(() => {
      awake = false;
      schedule();
    }, QUIET_MS);
  };

  const draw = () => {
    frame = 0;
    if (!onScreen) return;
    const r = portrait.getBoundingClientRect();

    if (finger) {
      light.aim(finger.x - r.left, finger.y - r.top, 1);
      return;
    }

    let y = window.innerHeight * LAMP - r.top;   // the lamp's height, in the portrait's own coordinates
    const progress = Math.min(1, (performance.now() - started) / INTRO_MS);
    if (progress < 1) {
      const top = OUTLINE_TOP * r.height;
      y = top + (y - top) * easeInOut(progress);
      wake();
      schedule();
    }

    const at = y / r.height;
    const onOutline = at >= OUTLINE_TOP - 0.02 && at <= OUTLINE_END + 0.02;   // past the chin there is nothing to light
    light.aim(outlineX(at) * r.width, y, onOutline ? (awake ? 1 : LAMP_REST) : 0);
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(draw);
  };

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) schedule();
  }).observe(hero);

  window.addEventListener(
    "scroll",
    () => {
      wake();
      schedule();
    },
    { passive: true }
  );
  window.addEventListener("resize", schedule, { passive: true });

  const touch = (e) => {
    const t = e.touches[0];
    if (!t) return;
    finger = { x: t.clientX, y: t.clientY };
    wake();
    schedule();
  };
  const release = () => {
    finger = null;
    wake();
    schedule();
  };
  hero.addEventListener("touchstart", touch, { passive: true });
  hero.addEventListener("touchmove", touch, { passive: true });
  hero.addEventListener("touchend", release, { passive: true });
  hero.addEventListener("touchcancel", release, { passive: true });

  schedule();
}

// Where the outline is at a given height (both as fractions of the portrait's box).
function outlineX(at) {
  if (at <= OUTLINE_TOP) return OUTLINE[0][1];
  for (let i = 1; i < OUTLINE.length; i++) {
    const [y1, x1] = OUTLINE[i];
    if (at <= y1) {
      const [y0, x0] = OUTLINE[i - 1];
      return x0 + ((at - y0) / (y1 - y0)) * (x1 - x0);
    }
  }
  return OUTLINE[OUTLINE.length - 1][1];
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}
