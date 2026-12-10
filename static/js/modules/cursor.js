// The custom cursor: a small sun at the pointer and a moon that chases it.
// While the pointer moves, the moon trails behind and stretches with its speed. When the
// pointer rests, the moon settles into a slow orbit around the sun. Over links and buttons
// the sun opens into a ring and the moon runs along it.
// Only for a real mouse: touch screens and "reduce motion" keep the normal cursor.

const MOUSE = "(hover: hover) and (pointer: fine)";
const INTERACTIVE = "a, button, summary";
const TEXT_FIELD = "input, textarea";

const ORBIT_REST = 15;        // px, radius of the moon's orbit when the pointer rests
const ORBIT_LINK = 23;        // px, radius over links and buttons (the edge of the ring)
const TURN_REST = 4.8;        // seconds per turn at rest
const TURN_LINK = 1.7;        // seconds per turn over links and buttons
const STIFFNESS = 150;        // how hard the moon is pulled towards its target
const DAMPING = 17;           // how quickly it stops swinging
const MOVING_FOR = 160;       // ms after the last movement during which the pointer counts as moving

export function initCursor({ reducedMotion }) {
  if (reducedMotion || !window.matchMedia(MOUSE).matches) return;

  const root = document.createElement("div");
  root.className = "cursor is-hidden";
  root.setAttribute("aria-hidden", "true");
  const sun = document.createElement("span");
  sun.className = "cursor__sun";
  sun.append(document.createElement("i"));
  const moon = document.createElement("span");
  moon.className = "cursor__moon";
  moon.append(document.createElement("i"));
  root.append(moon, sun);
  document.body.append(root);
  document.documentElement.classList.add("has-cursor");   // hides the normal cursor (see main.css)

  const pointer = { x: 0, y: 0 };
  const pos = { x: 0, y: 0 };        // the moon
  const vel = { x: 0, y: 0 };
  let radius = 0;
  let angle = -Math.PI / 2;
  let overLink = false;
  let lastMove = 0;
  let lastFrame = 0;
  let frame = 0;
  let seen = false;                  // has the pointer been seen yet?

  const draw = (now) => {
    frame = 0;
    const dt = Math.min((now - lastFrame) / 1000, 1 / 30);
    lastFrame = now;

    const moving = now - lastMove < MOVING_FOR;
    const wanted = moving && !overLink ? 0 : overLink ? ORBIT_LINK : ORBIT_REST;
    radius += (wanted - radius) * (1 - Math.exp(-dt * (moving ? 14 : 5)));
    angle += ((2 * Math.PI) / (overLink ? TURN_LINK : TURN_REST)) * dt;

    const tx = pointer.x + Math.cos(angle) * radius;
    const ty = pointer.y + Math.sin(angle) * radius;
    vel.x += ((tx - pos.x) * STIFFNESS - vel.x * DAMPING) * dt;
    vel.y += ((ty - pos.y) * STIFFNESS - vel.y * DAMPING) * dt;
    pos.x += vel.x * dt;
    pos.y += vel.y * dt;

    const speed = Math.hypot(vel.x, vel.y);
    const stretch = 1 + Math.min(speed / 1500, 0.7);
    const turn = speed > 20 ? Math.atan2(vel.y, vel.x) : 0;
    sun.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
    moon.style.transform =
      `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0) rotate(${turn.toFixed(3)}rad) scale(${stretch.toFixed(3)}, ${(1 / Math.sqrt(stretch)).toFixed(3)})`;

    if (!document.hidden && !root.classList.contains("is-hidden")) frame = requestAnimationFrame(draw);
  };
  const start = () => {
    if (frame) return;
    lastFrame = performance.now();
    frame = requestAnimationFrame(draw);
  };

  const show = () => { root.classList.remove("is-hidden"); start(); };
  const hide = () => root.classList.add("is-hidden");

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return hide();          // a finger or a pen: step aside
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    lastMove = performance.now();
    if (!seen) {                                           // first sighting: appear in place, don't fly in
      seen = true;
      pos.x = pointer.x;
      pos.y = pointer.y;
    }
    if (!root.classList.contains("is-text")) show();
  }, { passive: true });

  document.addEventListener("pointerover", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    const text = Boolean(target?.closest(TEXT_FIELD));
    overLink = !text && Boolean(target?.closest(INTERACTIVE));
    root.classList.toggle("is-text", text);                // text fields keep the normal text cursor
    root.classList.toggle("is-link", overLink);
    root.classList.toggle("is-on-accent", overLink && Boolean(target?.closest(".btn--accent")));
    if (text) hide();
  }, { passive: true });

  document.addEventListener("pointerdown", () => root.classList.add("is-down"), { passive: true });
  document.addEventListener("pointerup", () => root.classList.remove("is-down"), { passive: true });
  document.documentElement.addEventListener("pointerleave", hide);
  window.addEventListener("blur", hide);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && seen && !root.classList.contains("is-hidden")) start(); });
}
