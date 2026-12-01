const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const menu = document.querySelector(".main-nav");
const hero = document.querySelector(".hero");
const launcher = hero?.querySelector(".project-launcher");
const process = document.querySelector("[data-process]");
const processMap = process?.querySelector(".process-map");
const processLabel = processMap?.querySelector(".process-label");
const processCount = processMap?.querySelector(".process-count");
const processStations = [...(processMap?.querySelectorAll(".process-stations a") ?? [])];
const processSteps = [...(process?.querySelectorAll(".process-step") ?? [])];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileLayout = window.matchMedia("(max-width: 47rem)");
const menuLinks = [...(menu?.querySelectorAll("a") ?? [])];
const menuSections = menuLinks
  .filter(link => link.getAttribute("href").startsWith("#"))
  .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter(({ section }) => section);
let activeStep = -1;
let pendingFrame = 0;

function setMenu(open, restoreFocus = false) {
  menu.toggleAttribute("data-open", open);
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  if (open) menuLinks[0]?.focus();
  if (restoreFocus) menuButton.focus();
}

if (menuButton && menu) {
  header.classList.add("menu-ready");
  menuButton.hidden = false;
  menuButton.addEventListener("click", () => setMenu(!menu.hasAttribute("data-open")));
  for (const link of menuLinks) link.addEventListener("click", () => setMenu(false));
  header.querySelector(".header-contact")?.addEventListener("click", () => setMenu(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.hasAttribute("data-open")) setMenu(false, true);
  });
  document.addEventListener("click", event => {
    if (!header.contains(event.target) && menu.hasAttribute("data-open")) setMenu(false);
  });
  mobileLayout.addEventListener("change", () => setMenu(false));
}

if (launcher) {
  const summary = launcher.querySelector("summary");
  summary.addEventListener("pointermove", event => {
    if (reducedMotion.matches || event.pointerType === "touch") return;
    const bounds = summary.getBoundingClientRect();
    summary.style.setProperty("--launch-x", (event.clientX - bounds.left) + "px");
    summary.style.setProperty("--launch-y", (event.clientY - bounds.top) + "px");
  });
  summary.addEventListener("pointerleave", () => {
    summary.style.removeProperty("--launch-x");
    summary.style.removeProperty("--launch-y");
  });
  launcher.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !launcher.open) return;
    launcher.open = false;
    summary.focus();
  });
  launcher.querySelector('a[href^="#"]')?.addEventListener("click", () => {
    launcher.open = false;
  });
  document.addEventListener("click", event => {
    if (launcher.open && !launcher.contains(event.target)) launcher.open = false;
  });
}

function syncProcess() {
  if (!processMap || processSteps.length < 2) return;
  if (reducedMotion.matches) {
    if (activeStep === -1) return;
    processMap.style.removeProperty("--route-progress");
    processMap.removeAttribute("data-running");
    processLabel.textContent = "Del contacto a la publicación";
    processCount.textContent = processSteps.length + " etapas";
    processSteps[activeStep].removeAttribute("data-active");
    processStations[activeStep].removeAttribute("aria-current");
    for (const station of processStations) {
      station.removeAttribute("data-visited");
    }
    activeStep = -1;
    return;
  }
  const { top, bottom } = process.getBoundingClientRect();
  const height = window.innerHeight;
  if (top > height || bottom < 0) return;
  const reader = height * (mobileLayout.matches ? .48 : .45);
  const cardCenters = processSteps.map(card => {
    const bounds = card.getBoundingClientRect();
    return bounds.top + bounds.height / 2;
  });
  const last = cardCenters.length - 1;
  const next = cardCenters.findIndex(center => center > reader);
  let position = 0;
  if (next === -1) position = last;
  else if (next > 0) {
    const previous = cardCenters[next - 1];
    position = next - 1 + (reader - previous) / (cardCenters[next] - previous);
  }
  processMap.style.setProperty("--route-progress", String(position / last));
  const step = Math.round(position);
  if (step === activeStep) return;
  if (activeStep >= 0) {
    processSteps[activeStep].removeAttribute("data-active");
    processStations[activeStep].removeAttribute("aria-current");
  }
  activeStep = step;
  processMap.setAttribute("data-running", "");
  processSteps[step].setAttribute("data-active", "");
  processStations[step].setAttribute("aria-current", "step");
  processStations.forEach((station, index) => station.toggleAttribute("data-visited", index < step));
  processLabel.textContent = processStations[step].querySelector(".station-name").textContent;
  processCount.textContent = String(step + 1).padStart(2, "0") + " / " + String(last + 1).padStart(2, "0");
}

function syncHero() {
  if (!hero) return;
  if (reducedMotion.matches || mobileLayout.matches) {
    hero.style.removeProperty("--hero-shift");
    hero.style.removeProperty("--hero-scale");
    return;
  }
  const { top, height, bottom } = hero.getBoundingClientRect();
  if (bottom < 0) return;
  const progress = Math.min(1, Math.max(0, -top / height));
  hero.style.setProperty("--hero-shift", `${progress * 24}px`);
  hero.style.setProperty("--hero-scale", String(1 + progress * 0.045));
}

function syncScroll() {
  pendingFrame = 0;
  const marker = header.offsetHeight + 40;
  for (const { link, section } of menuSections) {
    const { top, bottom } = section.getBoundingClientRect();
    const isCurrent = top <= marker && bottom > marker;
    if (isCurrent && !link.hasAttribute("aria-current")) link.setAttribute("aria-current", "location");
    if (!isCurrent && link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
  }
  syncProcess();
  syncHero();
}

function scheduleScroll() {
  if (!pendingFrame) pendingFrame = window.requestAnimationFrame(syncScroll);
}

window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
reducedMotion.addEventListener("change", scheduleScroll);
scheduleScroll();

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveals = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  for (const section of document.querySelectorAll("[data-reveal]")) reveals.observe(section);
  document.documentElement.classList.add("reveal-ready");
}

