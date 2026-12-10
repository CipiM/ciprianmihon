// The orange rim light on the portrait's outline follows the cursor.
// It sets --mx / --my (px, relative to the portrait) and --lit (0..1) on .portrait;
// CSS reveals portret-contur.webp through a radial mask at that point.

const REACH = 300;   // how far right of the portrait the cursor still lights the outline (px)
const EASE = 0.2;    // how quickly the light catches up with the cursor (0..1 per frame)

export function initPortraitLight(hero) {
  if (!hero) return;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!fine.matches) return;
  const portrait = hero.querySelector("[data-portrait]");
  if (!portrait) return;

  let target = null;   // where the cursor is, in portrait coordinates
  let pos = null;      // where the light is drawn
  let frame = 0;

  const tick = () => {
    frame = 0;
    if (!target) return;
    pos = pos ? { x: pos.x + (target.x - pos.x) * EASE, y: pos.y + (target.y - pos.y) * EASE } : { ...target };
    portrait.style.setProperty("--mx", `${pos.x.toFixed(1)}px`);
    portrait.style.setProperty("--my", `${pos.y.toFixed(1)}px`);
    if (Math.abs(target.x - pos.x) + Math.abs(target.y - pos.y) > 0.5) frame = requestAnimationFrame(tick);
  };

  hero.addEventListener("pointermove", (e) => {
    const r = portrait.getBoundingClientRect();
    target = { x: e.clientX - r.left, y: e.clientY - r.top };
    const near = e.clientX < r.right + REACH && e.clientY > r.top && e.clientY < r.bottom;
    portrait.style.setProperty("--lit", near ? "1" : "0");
    if (!frame) frame = requestAnimationFrame(tick);
  });

  hero.addEventListener("pointerleave", () => {
    portrait.style.setProperty("--lit", "0");
  });
}
