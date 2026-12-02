(() => {
  const header = document.querySelector(".site-header");
  const menuButton = document.querySelector(".menu-button");
  const menu = document.querySelector(".main-nav");
  const hero = document.querySelector(".hero");
  const process = document.querySelector("[data-process]");
  const processMap = process?.querySelector(".process-map");
  const processLabel = processMap?.querySelector(".process-label");
  const processCount = processMap?.querySelector(".process-count");
  const processStations = [...(processMap?.querySelectorAll(".process-stations a") ?? [])];
  const processSteps = [...(process?.querySelectorAll(".process-step") ?? [])];

  const offer = document.querySelector(".offer");
  const offerCards = [...(offer?.querySelectorAll(".offer-card") ?? [])];

  const studio = document.querySelector(".studio");
  const studioWords = [];

  const stage = document.querySelector("[data-services-stage]");
  const stageViewer = stage?.querySelector(".service-stage-viewer");
  const stageLabel = stageViewer?.querySelector(".stage-label");
  const stageCount = stageViewer?.querySelector(".stage-count");
  const stageCanvas = stageViewer?.querySelector(".stage-canvas");
  const stageNumeral = stageViewer?.querySelector(".stage-numeral");
  const stageBlueprint = stageViewer?.querySelector(".stage-blueprint");
  const stageDots = [...(stageViewer?.querySelectorAll("[data-stage-dot]") ?? [])];
  const stageChecks = [...(stageViewer?.querySelectorAll(".bp-checks span") ?? [])];
  const stageSections = [...(stage?.querySelectorAll("[data-service-step]") ?? [])];
  const stageSpots = [
    ["36%", "46%"],
    ["62%", "42%"],
    ["50%", "54%"],
    ["48%", "48%"],
  ];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const mobileLayout = window.matchMedia("(max-width: 47rem)");
  const menuLinks = [...(menu?.querySelectorAll("a") ?? [])];
  const menuSections = menuLinks
    .filter(link => link.getAttribute("href")?.startsWith("#"))
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);

  let activeStep = -1;
  let activeStageStep = -1;
  let stageEnabled = false;
  let pendingFrame = 0;

  function clamp(min, value, max) {
    return Math.min(max, Math.max(min, value));
  }

  function setMenu(open, restoreFocus = false) {
    if (!menu || !menuButton) return;
    menu.toggleAttribute("data-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    if (open) menuLinks[0]?.focus();
    if (restoreFocus) menuButton.focus();
  }

  if (menuButton && menu && header) {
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

  if (hero) {
    const heroArt = hero.querySelector(".hero-art");
    const resetHeroLight = () => {
      hero.style.removeProperty("--hero-tilt-x");
      hero.style.removeProperty("--hero-tilt-y");
      hero.style.removeProperty("--hero-glow-alpha");
    };
    hero.addEventListener("pointermove", event => {
      if (reducedMotion.matches || mobileLayout.matches || event.pointerType === "touch") return;
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / Math.max(1, bounds.width);
      const y = (event.clientY - bounds.top) / Math.max(1, bounds.height);
      hero.style.setProperty("--hero-tilt-x", `${((0.5 - x) * 14).toFixed(2)}px`);
      hero.style.setProperty("--hero-tilt-y", `${((0.5 - y) * 10).toFixed(2)}px`);
      if (heroArt) {
        const artBounds = heroArt.getBoundingClientRect();
        const gx = ((event.clientX - artBounds.left) / Math.max(1, artBounds.width)) * 100;
        const gy = ((event.clientY - artBounds.top) / Math.max(1, artBounds.height)) * 100;
        hero.style.setProperty("--hero-glow-x", `${gx.toFixed(1)}%`);
        hero.style.setProperty("--hero-glow-y", `${gy.toFixed(1)}%`);
        hero.style.setProperty("--hero-glow-alpha", "1");
      }
    });
    hero.addEventListener("pointerleave", resetHeroLight);
  }

  for (const card of offerCards) {
    card.addEventListener("pointermove", event => {
      if (reducedMotion.matches || event.pointerType === "touch") return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--card-x", (event.clientX - bounds.left) + "px");
      card.style.setProperty("--card-y", (event.clientY - bounds.top) + "px");
    });
    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--card-x");
      card.style.removeProperty("--card-y");
    });
  }

  for (const tile of document.querySelectorAll(".project-grid .tile-link")) {
    const resetTile = () => {
      tile.style.removeProperty("--tilt-x");
      tile.style.removeProperty("--tilt-y");
      tile.style.removeProperty("--glare-x");
      tile.style.removeProperty("--glare-y");
    };
    tile.addEventListener("pointermove", event => {
      if (reducedMotion.matches || mobileLayout.matches || event.pointerType === "touch") return;
      const bounds = tile.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / Math.max(1, bounds.width);
      const y = (event.clientY - bounds.top) / Math.max(1, bounds.height);
      tile.style.setProperty("--tilt-x", `${((0.5 - y) * 7).toFixed(2)}deg`);
      tile.style.setProperty("--tilt-y", `${((x - 0.5) * 9).toFixed(2)}deg`);
      tile.style.setProperty("--glare-x", `${(x * 100).toFixed(1)}%`);
      tile.style.setProperty("--glare-y", `${(y * 100).toFixed(1)}%`);
    });
    tile.addEventListener("pointerleave", resetTile);
    tile.addEventListener("blur", resetTile);
  }

  function wrapWords(element) {
    if (!element) return;
    const label = element.textContent?.replace(/\s+/g, " ").trim();
    if (label) element.setAttribute("aria-label", label);
    const walk = node => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE) {
          const parts = child.textContent.split(/(\s+)/);
          const fragment = document.createDocumentFragment();
          for (const part of parts) {
            if (!part) continue;
            if (/^\s+$/.test(part)) {
              fragment.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement("span");
              span.className = "scrub-word";
              span.setAttribute("aria-hidden", "true");
              span.textContent = part;
              studioWords.push(span);
              fragment.appendChild(span);
            }
          }
          node.replaceChild(fragment, child);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          walk(child);
        }
      }
    };
    walk(element);
  }

  if (studio) {
    wrapWords(studio.querySelector("h2"));
    wrapWords(studio.querySelector(".studio-intro"));
  }

  function syncProcess() {
    if (!processMap || processSteps.length < 2) return;
    if (reducedMotion.matches) {
      if (activeStep === -1) return;
      processMap.style.removeProperty("--route-progress");
      processMap.removeAttribute("data-running");
      if (processLabel) processLabel.textContent = "Del contacto a la publicación";
      if (processCount) processCount.textContent = processSteps.length + " etapas";
      processSteps[activeStep]?.removeAttribute("data-active");
      processStations[activeStep]?.removeAttribute("aria-current");
      for (const station of processStations) station.removeAttribute("data-visited");
      activeStep = -1;
      return;
    }
    const { top, bottom } = process.getBoundingClientRect();
    const height = window.innerHeight;
    if (top > height || bottom < 0) return;
    const reader = height * (mobileLayout.matches ? 0.48 : 0.45);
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
      processSteps[activeStep]?.removeAttribute("data-active");
      processStations[activeStep]?.removeAttribute("aria-current");
    }
    activeStep = step;
    processMap.setAttribute("data-running", "");
    processSteps[step]?.setAttribute("data-active", "");
    processStations[step]?.setAttribute("aria-current", "step");
    processStations.forEach((station, index) => station.toggleAttribute("data-visited", index < step));
    const stationName = processStations[step]?.querySelector(".station-name")?.textContent;
    if (processLabel && stationName) processLabel.textContent = stationName;
    if (processCount) {
      processCount.textContent = String(step + 1).padStart(2, "0") + " / " + String(last + 1).padStart(2, "0");
    }
  }

  function syncHero() {
    if (!hero) return;
    if (reducedMotion.matches || mobileLayout.matches) {
      hero.style.removeProperty("--hero-shift");
      hero.style.removeProperty("--hero-scale");
      hero.style.removeProperty("--hero-progress");
      hero.style.removeProperty("--hero-copy-y");
      hero.style.removeProperty("--hero-fade");
      hero.style.removeProperty("--hero-tilt-x");
      hero.style.removeProperty("--hero-tilt-y");
      hero.style.removeProperty("--hero-glow-alpha");
      return;
    }
    const { top, height, bottom } = hero.getBoundingClientRect();
    if (bottom < 0 || !height) return;
    const progress = clamp(0, -top / (height * 0.85), 1);
    hero.style.setProperty("--hero-progress", progress.toFixed(4));
    hero.style.setProperty("--hero-shift", `${(progress * 28).toFixed(2)}px`);
    hero.style.setProperty("--hero-scale", (1 + progress * 0.06).toFixed(4));
    hero.style.setProperty("--hero-copy-y", `${(-progress * 32).toFixed(2)}px`);
    hero.style.setProperty("--hero-fade", Math.max(0.18, 1 - progress * 0.9).toFixed(3));
  }

  function syncOffer() {
    if (!offer) return;
    if (reducedMotion.matches || mobileLayout.matches) {
      offer.style.removeProperty("--offer-inset");
      for (const card of offerCards) {
        card.style.removeProperty("--offer-shift");
        card.style.removeProperty("--offer-rot");
      }
      return;
    }
    const { top, height, bottom } = offer.getBoundingClientRect();
    const vh = window.innerHeight;
    if (top > vh) {
      offer.style.setProperty("--offer-inset", "1");
      return;
    }
    if (bottom < 0) {
      offer.style.setProperty("--offer-inset", "0");
      return;
    }
    const enter = clamp(0, (vh - top) / (vh * 0.55), 1);
    const travel = clamp(0, (vh - top) / (vh + height), 1);
    offer.style.setProperty("--offer-inset", (1 - enter).toFixed(4));
    offerCards.forEach((card, index) => {
      const direction = index % 2 === 0 ? -1 : 1;
      const shift = (travel - 0.5) * 18 * direction;
      card.style.setProperty("--offer-shift", `${shift.toFixed(2)}px`);
      card.style.setProperty("--offer-rot", `${(travel * 90).toFixed(1)}deg`);
    });
  }

  function syncStudio() {
    if (!studio || !studioWords.length) return;
    if (reducedMotion.matches) {
      for (const word of studioWords) {
        word.style.removeProperty("--word-alpha");
        word.setAttribute("data-lit", "");
      }
      return;
    }
    const { top, height, bottom } = studio.getBoundingClientRect();
    const vh = window.innerHeight;
    if (top > vh) {
      for (const word of studioWords) {
        word.style.setProperty("--word-alpha", "0.2");
        word.removeAttribute("data-lit");
      }
      return;
    }
    if (bottom < 0) {
      for (const word of studioWords) {
        word.style.setProperty("--word-alpha", "1");
        word.setAttribute("data-lit", "");
      }
      return;
    }
    const progress = clamp(0, (vh * 0.84 - top) / (height + vh * 0.16), 1);
    const total = studioWords.length;
    for (let i = 0; i < total; i++) {
      const wordProgress = clamp(0, (progress * 1.18 - (i / total) * 0.72) / 0.28, 1);
      studioWords[i].style.setProperty("--word-alpha", (0.2 + 0.8 * wordProgress).toFixed(3));
      studioWords[i].toggleAttribute("data-lit", wordProgress > 0.75);
    }
  }

  function updateStageMode() {
    if (!stage || !stageViewer) return;
    const next = !reducedMotion.matches && !mobileLayout.matches;
    if (next === stageEnabled) return;
    stageEnabled = next;
    document.documentElement.classList.toggle("stage-ready", stageEnabled);
    stageViewer.hidden = !stageEnabled;
    if (!stageEnabled) {
      for (const section of stageSections) section.removeAttribute("data-active");
      activeStageStep = -1;
    }
  }

  function syncServicesStage() {
    updateStageMode();
    if (!stageEnabled || !stageSections.length || !stageViewer) return;
    const vh = window.innerHeight;
    const marker = vh * 0.44;

    const boundsList = stageSections.map(section => section.getBoundingClientRect());
    let step = 0;
    let bestDistance = Infinity;
    boundsList.forEach((bounds, index) => {
      const center = bounds.top + bounds.height / 2;
      const dist = Math.abs(center - marker);
      if (dist < bestDistance) {
        bestDistance = dist;
        step = index;
      }
    });

    const activeBounds = boundsList[step];
    const stepProgress = clamp(0, (marker - activeBounds.top) / Math.max(1, activeBounds.height), 1);
    const firstTop = boundsList[0].top;
    const lastBottom = boundsList[boundsList.length - 1].bottom;
    const totalSpan = Math.max(1, lastBottom - firstTop - activeBounds.height * 0.4);
    const stageProgress = clamp(0.08, (marker - firstTop) / totalSpan, 1);

    stageViewer.style.setProperty("--stage-progress", stageProgress.toFixed(4));
    stageViewer.style.setProperty("--step-progress", stepProgress.toFixed(4));

    if (step === 3) {
      stageChecks.forEach((check, index) => {
        check.toggleAttribute("data-checked", stepProgress >= 0.14 + index * 0.24);
      });
    } else {
      for (const check of stageChecks) check.removeAttribute("data-checked");
    }

    if (step === activeStageStep) return;
    activeStageStep = step;

    if (stageBlueprint) stageBlueprint.dataset.step = String(step);
    if (stageNumeral) stageNumeral.textContent = String(step + 1).padStart(2, "0");
    if (stageCount) stageCount.textContent = String(step + 1).padStart(2, "0") + " / 04";
    if (stageLabel) stageLabel.textContent = stageSections[step].dataset.serviceTitle || "";
    if (stageCanvas) {
      const [spotX, spotY] = stageSpots[step] ?? ["50%", "50%"];
      stageCanvas.style.setProperty("--spot-x", spotX);
      stageCanvas.style.setProperty("--spot-y", spotY);
    }
    stageSections.forEach((section, index) => section.toggleAttribute("data-active", index === step));
    stageDots.forEach((dot, index) => dot.toggleAttribute("data-current", index === step));
  }

  function syncScroll() {
    pendingFrame = 0;
    const marker = (header?.offsetHeight ?? 72) + 40;
    for (const { link, section } of menuSections) {
      const { top, bottom } = section.getBoundingClientRect();
      const isCurrent = top <= marker && bottom > marker;
      if (isCurrent && !link.hasAttribute("aria-current")) link.setAttribute("aria-current", "location");
      if (!isCurrent && link.hasAttribute("aria-current")) link.removeAttribute("aria-current");
    }
    syncProcess();
    syncHero();
    syncOffer();
    syncStudio();
    syncServicesStage();
  }

  function scheduleScroll() {
    if (!pendingFrame) pendingFrame = window.requestAnimationFrame(syncScroll);
  }

  window.addEventListener("scroll", scheduleScroll, { passive: true });
  window.addEventListener("resize", scheduleScroll);
  reducedMotion.addEventListener("change", scheduleScroll);
  mobileLayout.addEventListener("change", scheduleScroll);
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
})();
