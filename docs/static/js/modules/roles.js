// Cycles through the roles under the greeting ("Software developer", "Aplicații web", ...).
// Screen readers get the full list once, from a visually hidden paragraph, so this one is aria-hidden.

const INTERVAL = 2800;

export function initRoles(el, { reducedMotion }) {
  if (!el || reducedMotion) return;
  const items = [...el.querySelectorAll(".roles__item")];
  if (items.length < 2) return;

  let i = 0;
  let timer = 0;
  const step = () => {
    items[i].classList.remove("is-current");
    i = (i + 1) % items.length;
    items[i].classList.add("is-current");
  };
  const start = () => { if (!timer) timer = setInterval(step, INTERVAL); };
  const stop = () => { clearInterval(timer); timer = 0; };

  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  start();
}
