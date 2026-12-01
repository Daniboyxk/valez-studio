(() => {
  const root = document.documentElement;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isHome = !location.hash || location.hash === "#inicio";
  const isReload = performance.getEntriesByType("navigation")[0]?.type === "reload";
  if ((!isHome && !isReload) || motion.matches) return;

  let opening;
  let armed = true;
  root.classList.add("opening-pending");
  const deadline = window.setTimeout(finish, 3000);

  function onKey(event) {
    if (event.key === "Escape" || event.key === "Tab") finish();
  }

  function onMotionChange(event) {
    if (event.matches) finish();
  }

  function finish() {
    if (!armed) return;
    armed = false;
    window.clearTimeout(deadline);
    root.classList.remove("opening-pending", "opening-playing");
    if (opening) opening.hidden = true;
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("hashchange", finish);
    window.removeEventListener("pagehide", finish);
    motion.removeEventListener("change", onMotionChange);
  }

  document.addEventListener("keydown", onKey);
  window.addEventListener("hashchange", finish);
  window.addEventListener("pagehide", finish);
  motion.addEventListener("change", onMotionChange);

  document.addEventListener("DOMContentLoaded", () => {
    if (!armed) return;
    opening = document.querySelector(".opening-intro");
    if (!opening) {
      finish();
      return;
    }

    opening.hidden = false;
    const frame = opening.getBoundingClientRect();
    const studio = opening.querySelector(".opening-studio").getBoundingClientRect();
    const web = opening.querySelector(".opening-web").getBoundingClientRect();
    opening.style.setProperty("--studio-x", (frame.left + frame.width / 2 - (studio.left + web.right) / 2) + "px");
    opening.style.setProperty("--studio-y", (frame.top + frame.height / 2 - (studio.top + studio.height / 2)) + "px");
    opening.querySelector(".opening-skip").addEventListener("click", () => {
      finish();
      document.getElementById("contenido")?.focus({ preventScroll: true });
    }, { once: true });

    opening.querySelector(".opening-shutter-top").addEventListener("animationend", finish, { once: true });
    root.classList.replace("opening-pending", "opening-playing");
  }, { once: true });
})();
