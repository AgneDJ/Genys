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
        <section class="accessibility-read-aloud" aria-labelledby="read-aloud-title">
          <h3 id="read-aloud-title" data-read-aloud-title></h3>
          <p data-read-aloud-note></p>
          <div class="read-aloud-controls">
            <button type="button" data-read-aloud-start></button>
            <button type="button" data-read-aloud-pause disabled></button>
            <button type="button" data-read-aloud-stop disabled></button>
          </div>
          <p class="read-aloud-status" role="status" aria-live="polite" aria-atomic="true" data-read-aloud-status></p>
        </section>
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
      readAloudTitle: "Skaitymas balsu",
      readAloudNote: "Skaitymas balsu yra pasirenkamas ir nepakeičia ekrano skaitytuvo. Pirmiausia naudojamas vietinis naršyklės balsas. Jei jo nėra, gali būti naudojamas tinklu teikiamas naršyklės balsas; tokiu atveju viešas puslapio tekstas perduodamas balso paslaugai. Nežadama, kad skaitymas veiks neprisijungus. Formų reikšmės neskaitomos ir nesiunčiamos.",
      readAloudStart: "Pradėti skaityti",
      readAloudPause: "Pristabdyti skaitymą",
      readAloudResume: "Tęsti skaitymą",
      readAloudStop: "Sustabdyti skaitymą",
      readAloudIdle: "Skaitymas nepradėtas.",
      readAloudStarting: "Laukiama naršyklės balso. Tinklo balsui tai gali užtrukti.",
      readAloudStartingNetwork: "Laukiama tinklu teikiamo naršyklės balso; tai gali užtrukti.",
      readAloudReading: "Skaitomas pagrindinis puslapio turinys.",
      readAloudReadingNetwork: "Skaitomas viešas puslapio tekstas tinklu teikiamu naršyklės balsu.",
      readAloudPaused: "Skaitymas pristabdytas.",
      readAloudPausedNetwork: "Skaitymas tinklu teikiamu balsu pristabdytas.",
      readAloudComplete: "Puslapio skaitymas baigtas.",
      readAloudStopped: "Skaitymas sustabdytas.",
      readAloudLanguageChanged: "Skaitymas sustabdytas pasikeitus kalbai. Pradėkite iš naujo pasirinkta kalba.",
      readAloudNavigated: "Skaitymas sustabdytas naršant puslapį.",
      readAloudUnsupported: "Ši naršyklė nepalaiko kalbos sintezės. Tekstas nebuvo skaitomas.",
      readAloudNoVoice: "Nerastas tinkamas lietuvių kalbos balsas. Tekstas nebuvo skaitomas. Įjunkite lietuvių kalbos balsą naršyklėje arba įrenginyje, palaukite ir bandykite dar kartą.",
      readAloudLanguageUnavailable: "Šio puslapio pagrindinis turinys nepateiktas pasirinkta kalba. Tekstas nebuvo skaitomas, kad nebūtų tariamas netinkamu balsu.",
      readAloudEmpty: "Pagrindiniame turinyje nerasta matomo teksto.",
      readAloudError: "Skaitymo balsu metu įvyko klaida. Tekstas gali būti neperskaitytas; bandykite dar kartą.",
      readAloudTimeout: "Balsas nepradėjo arba neužbaigė kalbėti. Skaitymas sustabdytas; galite bandyti dar kartą.",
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
      readAloudTitle: "Read aloud",
      readAloudNote: "Read aloud is optional and is not a replacement for a screen reader. A matching local browser voice is preferred. If none is available, a matching browser-provided network voice may be used; in that case, public page text is sent to the speech provider. Offline operation is not guaranteed. Form values are not read or sent.",
      readAloudStart: "Start reading",
      readAloudPause: "Pause reading",
      readAloudResume: "Resume reading",
      readAloudStop: "Stop reading",
      readAloudIdle: "Reading has not started.",
      readAloudStarting: "Waiting for the browser voice to start; network voices may take a little while.",
      readAloudStartingNetwork: "Waiting for the browser-provided network voice; this may take a little while.",
      readAloudReading: "Reading the visible main page content.",
      readAloudReadingNetwork: "Reading public page text with a browser-provided network voice.",
      readAloudPaused: "Reading is paused.",
      readAloudPausedNetwork: "Reading with a browser-provided network voice is paused.",
      readAloudComplete: "Page reading is complete.",
      readAloudStopped: "Reading stopped.",
      readAloudLanguageChanged: "Reading stopped because the language changed. Start again in the selected language.",
      readAloudNavigated: "Reading stopped because you navigated to another page.",
      readAloudUnsupported: "This browser does not support speech synthesis. No text was read.",
      readAloudNoVoice: "No suitable English voice is available. No text was read. Enable an English voice in your browser or device, wait, and try again.",
      readAloudLanguageUnavailable: "This page's main content is not available in the selected language. No text was read to avoid using the wrong pronunciation.",
      readAloudEmpty: "No visible text was found in the main content.",
      readAloudError: "Speech encountered an error. Some text may not have been read; please try again.",
      readAloudTimeout: "The voice did not start or finish speaking in time. Reading stopped; you can try again.",
    },
  };
  const text = selector => dialog.querySelector(selector);
  const startReadButton = text("[data-read-aloud-start]");
  const pauseReadButton = text("[data-read-aloud-pause]");
  const stopReadButton = text("[data-read-aloud-stop]");
  const readAloudStatus = text("[data-read-aloud-status]");
  function selectedLanguage() {
    const selected = document.querySelector('.language-switch [data-lang][aria-pressed="true"]');
    if (selected?.dataset.lang === "en" || selected?.dataset.lang === "lt") return selected.dataset.lang;
    try {
      if (localStorage.getItem("sf-genys-language") === "en") return "en";
    } catch {}
    return document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "lt";
  }
  let language = selectedLanguage();
  let speechState = "idle";
  let speechUsesNetworkVoice = false;
  const speechController = window.SFGenysReadAloud?.createSpeechController({
    synthesis: window.speechSynthesis,
    Utterance: window.SpeechSynthesisUtterance,
    onState: (state, metadata) => {
      speechState = state;
      if (metadata.networkVoice !== undefined) speechUsesNetworkVoice = metadata.networkVoice;
      renderReadAloudState();
    },
  }) || null;

  function renderReadAloudState() {
    const copy = labels[language];
    const statusKey = speechUsesNetworkVoice && speechState === "reading"
      ? "readAloudReadingNetwork"
      : speechUsesNetworkVoice && speechState === "paused"
        ? "readAloudPausedNetwork"
        : speechUsesNetworkVoice && speechState === "starting"
          ? "readAloudStartingNetwork"
        : ({
            idle: "readAloudIdle",
            starting: "readAloudStarting",
            reading: "readAloudReading",
            paused: "readAloudPaused",
            complete: "readAloudComplete",
            stopped: "readAloudStopped",
            languageChanged: "readAloudLanguageChanged",
            navigated: "readAloudNavigated",
            unsupported: "readAloudUnsupported",
            noVoice: "readAloudNoVoice",
            languageUnavailable: "readAloudLanguageUnavailable",
            empty: "readAloudEmpty",
            error: "readAloudError",
            timeout: "readAloudTimeout",
          }[speechState] || "readAloudIdle");
    readAloudStatus.textContent = copy[statusKey];
    const active = speechController?.active === true;
    startReadButton.disabled = active;
    pauseReadButton.disabled = !active;
    stopReadButton.disabled = !active;
    pauseReadButton.textContent = speechController?.paused ? copy.readAloudResume : copy.readAloudPause;
    pauseReadButton.setAttribute("aria-label", pauseReadButton.textContent);
  }

  function renderLanguage() {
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
    text("[data-read-aloud-title]").textContent = copy.readAloudTitle;
    text("[data-read-aloud-note]").textContent = copy.readAloudNote;
    startReadButton.textContent = copy.readAloudStart;
    pauseReadButton.textContent = speechController?.paused ? copy.readAloudResume : copy.readAloudPause;
    pauseReadButton.setAttribute("aria-label", pauseReadButton.textContent);
    stopReadButton.textContent = copy.readAloudStop;
    closeButton.setAttribute("aria-label", copy.closeLabel);
    renderReadAloudState();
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
        language
      ].saved;
    } catch {
      text(".accessibility-status").textContent = labels[
        language
      ].saveFailed;
    }
  }

  startReadButton.addEventListener("click", () => {
    if (!window.SFGenysReadAloud || !speechController) {
      speechState = "unsupported";
      renderReadAloudState();
      return;
    }
    const mainContent = document.querySelector("main");
    const declaredLanguage = mainContent?.getAttribute("lang")
      || mainContent?.querySelector("article[lang]")?.getAttribute("lang")
      || document.documentElement.lang;
    if ((declaredLanguage.toLowerCase().startsWith("en") ? "en" : "lt") !== language) {
      speechState = "languageUnavailable";
      speechUsesNetworkVoice = false;
      renderReadAloudState();
      return;
    }
    const textToRead = window.SFGenysReadAloud.collectVisibleText(mainContent, language);
    if (!textToRead) {
      speechState = "empty";
      speechUsesNetworkVoice = false;
      renderReadAloudState();
      return;
    }
    let selectedVoice = null;
    try {
      const voices = window.speechSynthesis?.getVoices?.() || [];
      selectedVoice = window.SFGenysReadAloud?.selectVoice(voices, language)?.voice || null;
    } catch {
      speechState = "error";
      renderReadAloudState();
      return;
    }
    speechController.start(textToRead, language === "en" ? "en" : "lt", selectedVoice);
  });
  pauseReadButton.addEventListener("click", () => speechController?.togglePauseResume());
  stopReadButton.addEventListener("click", () => speechController?.stop());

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
  const documentLanguage = () => document.documentElement.lang.toLowerCase().startsWith("en") ? "en" : "lt";
  let observedDocumentLanguage = documentLanguage();
  function changeLanguage(nextLanguage) {
    const normalized = nextLanguage === "en" ? "en" : "lt";
    if (normalized !== language) {
      if (speechController?.active) speechController.stop("languageChanged");
      else {
        speechState = "languageChanged";
        speechUsesNetworkVoice = false;
      }
      language = normalized;
    }
    observedDocumentLanguage = documentLanguage();
    renderLanguage();
  }
  document.addEventListener("sf-genys-language-change", event => {
    const selected = event.detail?.language
      || document.querySelector('.language-switch [data-lang][aria-pressed="true"]')?.dataset.lang
      || selectedLanguage();
    changeLanguage(selected);
  });
  new MutationObserver(() => {
    const current = documentLanguage();
    if (current !== observedDocumentLanguage) changeLanguage(current);
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  for (const eventName of ["beforeunload", "pagehide", "hashchange", "popstate"]) {
    window.addEventListener(eventName, () => {
      if (speechController?.active) speechController.stop("navigated");
    });
  }

  renderLanguage();
  applyPreferences();
})();
