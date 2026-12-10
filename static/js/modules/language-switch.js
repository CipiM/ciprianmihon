// Switching EN / RO keeps you where you are: the same section and the same place inside
// it, in the other language. The switch never follows a "#section" left in the address bar.

const KEY = "language-switch-position";
const MAX_AGE = 10_000; // ms; an older note belongs to some other visit

function currentPosition() {
  const sections = [...document.querySelectorAll("main > section[id]")];
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= 1) current = section;
  }
  if (!current) return null;
  const box = current.getBoundingClientRect();
  return { id: current.id, part: -box.top / box.height, at: Date.now() };
}

function restorePosition() {
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
  } catch {
    return; // storage unavailable: the page simply opens at the top
  }
  if (!saved || Date.now() - saved.at > MAX_AGE) return;
  const section = document.getElementById(saved.id);
  if (!section) return;

  const place = () => {
    const box = section.getBoundingClientRect();
    window.scrollTo({ top: Math.round(window.scrollY + box.top + saved.part * box.height), behavior: "instant" });
  };
  place();
  // Text can reflow when the web fonts arrive: put the page back, unless the visitor has scrolled meanwhile.
  const y = window.scrollY;
  document.fonts?.ready.then(() => {
    if (Math.abs(window.scrollY - y) < 2) place();
  });
}

export function initLanguageSwitch(links) {
  restorePosition();
  for (const link of links) {
    link.addEventListener("click", () => {
      try {
        sessionStorage.setItem(KEY, JSON.stringify(currentPosition()));
      } catch {
        // storage unavailable: the other language opens at the top
      }
    });
  }
}
