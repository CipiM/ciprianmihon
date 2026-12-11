// On a touch screen nothing can be hovered, so the middle of the screen stands in for the
// pointer: the item crossing it gets .is-focus, which the stylesheet treats exactly like :hover.
// In the gap between two items the nearest one keeps the focus (no flicker); the focus is
// dropped once the whole group has moved away from the middle of the screen.

const MIDDLE = "-49% 0px -49% 0px";   // a thin band across the centre of the viewport

export function initCenterFocus(groups) {
  if (!groups.length || !("IntersectionObserver" in window)) return;
  if (!window.matchMedia("(hover: none), (pointer: coarse)").matches) return;

  for (const group of groups) {
    const items = [...group.children];
    const inside = new Set();   // items the band is crossing right now (several, if they share a row)
    let groupInMiddle = false;

    const update = () => {
      let focused = inside;
      if (!groupInMiddle) focused = new Set();
      else if (!inside.size) focused = new Set([nearestToMiddle(items)]);   // in a gap: normally the item just left
      for (const item of items) item.classList.toggle("is-focus", focused.has(item));
    };

    const itemObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) inside.add(entry.target);
          else inside.delete(entry.target);
        }
        update();
      },
      { rootMargin: MIDDLE }
    );
    for (const item of items) itemObserver.observe(item);

    new IntersectionObserver(
      ([entry]) => {
        groupInMiddle = entry.isIntersecting;
        update();
      },
      { rootMargin: MIDDLE }
    ).observe(group);
  }
}

function nearestToMiddle(items) {
  const middle = window.innerHeight / 2;
  let best = items[0];
  let bestDistance = Infinity;
  for (const item of items) {
    const r = item.getBoundingClientRect();
    const distance = middle < r.top ? r.top - middle : middle > r.bottom ? middle - r.bottom : 0;
    if (distance < bestDistance) {
      best = item;
      bestDistance = distance;
    }
  }
  return best;
}
