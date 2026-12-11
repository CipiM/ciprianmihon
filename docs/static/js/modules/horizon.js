// The sunrise band under the first screen.
// When the place where the sun lands scrolls into view, the sun and its clouds come
// down from under the technology strip and settle on the horizon line (CSS transitions
// on .is-up). When the band is out of view again it fades out and resets, so the scene
// replays every time you come back to it.

export function initHorizon(band) {
  if (!band || !("IntersectionObserver" in window)) return;
  const land = band.querySelector("[data-horizon-land]");   // where the sun comes to rest
  const zone = band.querySelector("[data-horizon-zone]");   // everything the scene touches
  if (!land || !zone) return;

  // Without this class the band shows the finished scene, so nothing is lost if JS never runs.
  band.classList.add("is-armed");

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === land && entry.isIntersecting) band.classList.add("is-up", "was-up");
        if (entry.target === zone && !entry.isIntersecting) band.classList.remove("is-up");
      }
    },
    // the bottom 12% of the screen does not count: the landing spot must be properly on screen
    { rootMargin: "0px 0px -12% 0px" }
  );
  observer.observe(land);
  observer.observe(zone);
}
