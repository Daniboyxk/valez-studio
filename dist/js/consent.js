(() => {
  const cookieName = "valez_consent";
  const fontId = "optional-google-font";

  function readChoice() {
    try {
      const saved = document.cookie.split("; ").find(item => item.startsWith(cookieName + "="));
      const choice = saved?.slice(cookieName.length + 1);
      return choice === "accepted" || choice === "rejected" ? choice : null;
    } catch {
      return null;
    }
  }

  function applyChoice(choice) {
    const stylesheet = document.getElementById(fontId);
    if (choice !== "accepted") {
      stylesheet?.remove();
      return;
    }
    if (stylesheet) return;
    const link = document.createElement("link");
    link.id = fontId;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap";
    document.head.append(link);
  }

  const panel = document.createElement("section");
  panel.className = "cookie-panel";
  panel.setAttribute("aria-labelledby", "cookie-title");
  panel.innerHTML = `
    <div><h2 id="cookie-title">Preferencias de cookies</h2>
    <p>Guardamos tu elección en una cookie. Si aceptas los recursos opcionales, la web cargará una tipografía secundaria desde Google Fonts.</p></div>
    <div class="cookie-actions">
      <button type="button" data-choice="rejected">Rechazar opcionales</button>
      <button type="button" data-choice="accepted">Aceptar opcionales</button>
    </div>`;

  let choice = readChoice();
  panel.hidden = Boolean(choice);
  document.body.append(panel);
  applyChoice(choice);

  let footer = document.querySelector(".footer");
  if (!footer) {
    footer = document.createElement("footer");
    footer.className = "footer footer-secondary frame";
    document.body.append(footer);
  }
  const settings = document.createElement("button");
  settings.type = "button";
  settings.className = "cookie-settings";
  settings.textContent = "Gestionar cookies";
  (footer.querySelector(".footer-actions") || footer).append(settings);

  let fromSettings = false;
  settings.addEventListener("click", () => {
    fromSettings = true;
    panel.hidden = false;
    panel.querySelector("button").focus();
  });

  panel.addEventListener("click", event => {
    const decision = event.target.closest("button[data-choice]");
    if (!decision) return;
    choice = decision.dataset.choice;
    try {
      const secure = location.protocol === "https:" ? "; Secure" : "";
      document.cookie = cookieName + "=" + choice + "; Path=/; Max-Age=15552000; SameSite=Lax" + secure;
    } catch {
      // The decision still applies to this page if browser storage is unavailable.
    }
    applyChoice(choice);
    panel.hidden = true;
    if (fromSettings) settings.focus();
    fromSettings = false;
  });

  panel.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !fromSettings || !choice) return;
    panel.hidden = true;
    fromSettings = false;
    settings.focus();
  });

  function restoreChoice() {
    const saved = readChoice();
    if (!saved || saved === choice) return;
    choice = saved;
    applyChoice(choice);
    if (!fromSettings) panel.hidden = true;
  }
  window.addEventListener("focus", restoreChoice);
  window.addEventListener("pageshow", restoreChoice);
})();
