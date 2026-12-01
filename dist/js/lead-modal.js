(() => {
  const IDLE_MS = 30000;
  const RETRY_MS = 4000;
  const SEEN_KEY = "valez_lead_modal_seen";

  function wasSeen() {
    try {
      return window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      return false;
    }
  }

  function markSeen() {
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  if (wasSeen()) return;

  let timerId = 0;
  let opened = false;
  let dialog = null;

  function isBlocked() {
    if (document.visibilityState === "hidden") return true;
    const html = document.documentElement;
    if (html.classList.contains("opening-pending") || html.classList.contains("opening-playing")) return true;
    const cookiePanel = document.querySelector(".cookie-panel");
    if (cookiePanel && !cookiePanel.hidden) return true;
    if (document.querySelector(".main-nav[data-open]")) return true;
    if (document.querySelector("dialog[open]")) return true;
    const contact = document.getElementById("contacto");
    if (contact) {
      const rect = contact.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85 && rect.bottom > 0) return true;
    }
    return false;
  }

  function buildDialog() {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "lead-modal";
    dialog.setAttribute("aria-labelledby", "lead-modal-title");
    dialog.innerHTML = `
      <div class="lead-modal-inner">
        <button class="lead-modal-close" type="button" aria-label="Cerrar ventana">×</button>
        <p class="eyebrow">Vález Studio</p>
        <h2 id="lead-modal-title">¿Damos forma a tu web?</h2>
        <p class="lead-modal-copy">Diseñamos y desarrollamos webs a medida para marcas que cuidan su presencia. Cuéntanos tu proyecto en un minuto y te respondemos con una propuesta clara.</p>
        <form class="lead-modal-form" novalidate>
          <label>
            <span>Tu nombre</span>
            <input type="text" name="name" autocomplete="name" placeholder="Ej. Laura García" required>
          </label>
          <label>
            <span>Email o WhatsApp</span>
            <input type="text" name="contact" placeholder="tu@email.com o teléfono" required>
          </label>
          <label>
            <span>¿Qué necesitas?</span>
            <select name="service">
              <option value="Primera web">Primera web desde cero</option>
              <option value="Renovar web">Renovar mi web actual</option>
              <option value="Tienda online">Tienda online</option>
              <option value="SEO y mantenimiento">SEO o mantenimiento</option>
            </select>
          </label>
          <label>
            <span>Cuéntanos brevemente <small>(opcional)</small></span>
            <textarea name="message" rows="2" placeholder="Tu sector, idea o enlace si ya tienes web..."></textarea>
          </label>
          <p class="lead-modal-status" role="status" aria-live="polite" hidden></p>
          <button class="lead-modal-submit" type="submit"><span>Enviar consulta</span><span aria-hidden="true">→</span></button>
        </form>
      </div>
    `;

    const closeBtn = dialog.querySelector(".lead-modal-close");
    const form = dialog.querySelector(".lead-modal-form");
    const status = dialog.querySelector(".lead-modal-status");

    const closeModal = () => {
      markSeen();
      if (dialog.open) dialog.close();
    };

    closeBtn.addEventListener("click", closeModal);
    dialog.addEventListener("cancel", markSeen);
    dialog.addEventListener("click", event => {
      if (event.target === dialog) closeModal();
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      const nameInput = form.elements.namedItem("name");
      const contactInput = form.elements.namedItem("contact");
      const name = nameInput?.value.trim() ?? "";
      const contact = contactInput?.value.trim() ?? "";

      if (!name || !contact) {
        status.hidden = false;
        status.dataset.state = "error";
        status.textContent = "Por favor, indica tu nombre y un email o WhatsApp para poder responderte.";
        (!name ? nameInput : contactInput)?.focus();
        return;
      }

      markSeen();
      status.hidden = false;
      status.dataset.state = "ok";
      status.textContent = `Gracias, ${name}. Consulta preparada (pendiente de conectar el canal de envío en producción).`;
      form.querySelector(".lead-modal-submit").disabled = true;
    });

    document.body.append(dialog);
    return dialog;
  }

  function stopListeners() {
    window.clearTimeout(timerId);
    for (const evt of ["pointermove", "pointerdown", "keydown", "scroll", "wheel", "touchstart"]) {
      window.removeEventListener(evt, resetTimer);
    }
    document.removeEventListener("visibilitychange", onVisibilityChange);
  }

  function tryOpen() {
    if (opened || wasSeen()) {
      stopListeners();
      return;
    }
    if (isBlocked()) {
      timerId = window.setTimeout(tryOpen, RETRY_MS);
      return;
    }
    opened = true;
    markSeen();
    stopListeners();
    const modal = buildDialog();
    if (typeof modal.showModal === "function") {
      modal.showModal();
      modal.querySelector('input[name="name"]')?.focus();
    }
  }

  function resetTimer() {
    if (opened || wasSeen()) return;
    window.clearTimeout(timerId);
    timerId = window.setTimeout(tryOpen, IDLE_MS);
  }

  function onVisibilityChange() {
    if (document.visibilityState === "hidden") {
      window.clearTimeout(timerId);
    } else {
      resetTimer();
    }
  }

  for (const evt of ["pointermove", "pointerdown", "keydown", "scroll", "wheel", "touchstart"]) {
    window.addEventListener(evt, resetTimer, { passive: true });
  }
  document.addEventListener("visibilitychange", onVisibilityChange);
  resetTimer();
})();
