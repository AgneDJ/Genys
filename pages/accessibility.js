(() => {
  const storageKey = "sf-genys-accessibility";
  const defaults = { highContrast: false, largerText: false, reducedMotion: false };
  let preferences = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved && typeof saved === "object") {
      preferences = {
        highContrast: saved.highContrast === true,
        largerText: saved.largerText === true,
        reducedMotion: saved.reducedMotion === true,
      };
    }
  } catch {
    preferences = { ...defaults };
  }

  const main = document.querySelector("main");
  let skipLink = null;
  if (main) {
    if (!main.id) main.id = "main-content";
    if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
    skipLink = document.createElement("a");
    skipLink.className = "skip-link";
    skipLink.href = `#${main.id}`;
    skipLink.dataset.lt = "Pereiti prie pagrindinio turinio";
    skipLink.dataset.en = "Skip to main content";
    document.body.prepend(skipLink);
  }

  const tools = document.createElement("div");
  tools.className = "a11y-tools";
  tools.innerHTML = `<button class="a11y-launcher" type="button" aria-haspopup="dialog" aria-controls="accessibility-dialog">
      <svg class="a11y-person-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24">
        <circle cx="12" cy="4.5" r="2" fill="currentColor"></circle>
        <path d="M3 9h18M12 7v7m0 0-5 7m5-7 5 7" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
      </svg><span data-a11y-launcher-label></span>
    </button>`;
  const header = document.querySelector(".header, .site-nav");
  const languageSwitch = header?.querySelector(".language-switch");
  if (languageSwitch) {
    const controls = document.createElement("div");
    controls.className = "header-controls";
    languageSwitch.replaceWith(controls);
    controls.append(languageSwitch, tools);
  } else if (skipLink) skipLink.after(tools);
  else document.body.prepend(tools);

  document.body.insertAdjacentHTML(
    "beforeend",
    `<dialog class="accessibility-dialog" id="accessibility-dialog" aria-labelledby="accessibility-title" aria-describedby="accessibility-description">
      <div class="accessibility-panel">
        <header class="accessibility-panel-header">
          <h2 id="accessibility-title"></h2>
          <button class="accessibility-close" type="button" aria-label="Close settings">×</button>
        </header>
        <p id="accessibility-description"></p>
        <fieldset>
          <legend data-a11y-legend></legend>
          <label><input type="checkbox" data-a11y-setting="highContrast"><span data-a11y-label="highContrast"></span></label>
          <label><input type="checkbox" data-a11y-setting="largerText"><span data-a11y-label="largerText"></span></label>
          <label><input type="checkbox" data-a11y-setting="reducedMotion"><span data-a11y-label="reducedMotion"></span></label>
        </fieldset>
        <p class="accessibility-motion-note" data-a11y-motion-note></p>
        <p class="accessibility-status" role="status" aria-live="polite"></p>
        <div class="accessibility-actions">
          <button class="accessibility-reset" type="button"></button>
          <button class="accessibility-done" type="button"></button>
        </div>
      </div>
    </dialog>`,
  );

  const dialog = document.querySelector("#accessibility-dialog");
  const launcher = document.querySelector(".a11y-launcher");
  const closeButton = dialog.querySelector(".accessibility-close");
  let returnFocusTarget = null;
  const labels = {
    lt: {
      launcher: "Prieinamumas",
      title: "Prieinamumo nustatymai",
      description: "Pasirinkite jums patogius rodinio nustatymus.",
      legend: "Rodinio nuostatos",
      highContrast: "Didelis kontrastas",
      largerText: "Didesnis tekstas",
      reducedMotion: "Sumažinti judesį",
      motionNote: "Svetainė taip pat paiso įrenginio judesio mažinimo nustatymo.",
      reset: "Atkurti numatytuosius",
      done: "Uždaryti",
      closeLabel: "Uždaryti prieinamumo nustatymus",
      saved: "Nuostatos išsaugotos šiame įrenginyje.",
      saveFailed: "Nepavyko išsaugoti nuostatų. Jos galios tik šiame puslapyje.",
    },
    en: {
      launcher: "Accessibility",
      title: "Accessibility settings",
      description: "Choose display settings that work best for you.",
      legend: "Display preferences",
      highContrast: "High contrast",
      largerText: "Larger text",
      reducedMotion: "Reduce motion",
      motionNote: "The site also respects your device’s reduced-motion setting.",
      reset: "Reset to defaults",
      done: "Close",
      closeLabel: "Close accessibility settings",
      saved: "Preferences saved on this device.",
      saveFailed: "Could not save preferences. They will apply on this page only.",
    },
  };
  const text = selector => dialog.querySelector(selector);

  function renderLanguage() {
    const language = document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "lt";
    const copy = labels[language];
    const skipLink = document.querySelector(".skip-link");
    if (skipLink) {
      skipLink.textContent = language === "en" ? skipLink.dataset.en : skipLink.dataset.lt;
    }
    launcher.setAttribute("aria-label", copy.launcher);
    launcher.setAttribute("title", copy.launcher);
    launcher.querySelector("[data-a11y-launcher-label]").textContent = copy.launcher;
    text("#accessibility-title").textContent = copy.title;
    text("#accessibility-description").textContent = copy.description;
    text("[data-a11y-legend]").textContent = copy.legend;
    for (const [setting, label] of Object.entries({
      highContrast: copy.highContrast,
      largerText: copy.largerText,
      reducedMotion: copy.reducedMotion,
    })) {
      text(`[data-a11y-label="${setting}"]`).textContent = label;
    }
    text("[data-a11y-motion-note]").textContent = copy.motionNote;
    text(".accessibility-reset").textContent = copy.reset;
    text(".accessibility-done").textContent = copy.done;
    closeButton.setAttribute("aria-label", copy.closeLabel);
  }

  function applyPreferences() {
    const root = document.documentElement;
    root.dataset.a11yContrast = preferences.highContrast ? "high" : "standard";
    root.dataset.a11yText = preferences.largerText ? "large" : "standard";
    if (preferences.reducedMotion) root.dataset.a11yMotion = "reduced";
    else delete root.dataset.a11yMotion;
    for (const input of dialog.querySelectorAll("[data-a11y-setting]")) {
      input.checked = preferences[input.dataset.a11ySetting];
    }
  }

  function savePreferences() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences));
      text(".accessibility-status").textContent = labels[
        document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "lt"
      ].saved;
    } catch {
      text(".accessibility-status").textContent = labels[
        document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "lt"
      ].saveFailed;
    }
  }

  for (const input of dialog.querySelectorAll("[data-a11y-setting]")) {
    input.addEventListener("change", () => {
      preferences[input.dataset.a11ySetting] = input.checked;
      applyPreferences();
      savePreferences();
    });
  }

  launcher.addEventListener("click", () => {
    returnFocusTarget = document.activeElement;
    dialog.showModal();
  });
  closeButton.addEventListener("click", () => dialog.close());
  text(".accessibility-done").addEventListener("click", () => dialog.close());
  text(".accessibility-reset").addEventListener("click", () => {
    preferences = { ...defaults };
    applyPreferences();
    savePreferences();
  });
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (returnFocusTarget?.isConnected) returnFocusTarget.focus();
    returnFocusTarget = null;
  });
  document.addEventListener("sf-genys-language-change", renderLanguage);
  new MutationObserver(renderLanguage).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });

  renderLanguage();
  applyPreferences();
})();
