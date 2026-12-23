(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.SFGenysReadAloud = api;
})(typeof window === "undefined" ? null : window, function () {
  "use strict";

  const BLOCK_ELEMENTS = new Set([
    "ADDRESS", "ARTICLE", "ASIDE", "BLOCKQUOTE", "BR", "CAPTION", "DD", "DETAILS",
    "DIV", "DL", "DT", "FIELDSET", "FIGCAPTION", "FIGURE", "FOOTER", "H1", "H2",
    "H3", "H4", "H5", "H6", "HEADER", "HR", "LI", "MAIN", "OL", "P", "SECTION",
    "TABLE", "TBODY", "TD", "TFOOT", "TH", "THEAD", "TR", "UL",
  ]);
  const IGNORED_ELEMENTS = new Set([
    "CANVAS", "DIALOG", "EMBED", "IFRAME", "INPUT", "NOSCRIPT", "OBJECT",
    "OPTION", "SCRIPT", "SELECT", "STYLE", "SVG", "TEMPLATE", "TEXTAREA",
  ]);

  function selectVoice(voices, language) {
    const wanted = String(language || "").toLowerCase().startsWith("en") ? "en" : "lt";
    const matching = Array.from(voices || []).filter(voice =>
      new RegExp(`^${wanted}(?:-|$)`, "i").test(voice.lang || ""),
    );
    const local = matching.find(voice => voice.localService === true);
    if (local) return { voice: local, network: false };
    const network = matching.find(voice => voice.localService === false);
    return network ? { voice: network, network: true } : null;
  }

  function chunkText(text, maxLength = 220) {
    const limit = Math.floor(Number(maxLength));
    if (!Number.isFinite(limit) || limit < 1) return [];
    const words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    const chunks = [];
    let current = "";

    function pushLongWord(word) {
      const points = Array.from(word);
      for (let offset = 0; offset < points.length; offset += limit) {
        chunks.push(points.slice(offset, offset + limit).join(""));
      }
    }

    for (const word of words) {
      if (Array.from(word).length > limit) {
        if (current) chunks.push(current);
        current = "";
        pushLongWord(word);
      } else if (!current) current = word;
      else if (current.length + word.length + 1 <= limit) current += ` ${word}`;
      else {
        chunks.push(current);
        current = word;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  function collectVisibleText(rootNode, language, getStyle) {
    if (!rootNode) return "";
    const styleFor = getStyle || (element => {
      const view = element.ownerDocument?.defaultView;
      return view?.getComputedStyle ? view.getComputedStyle(element) : {};
    });
    const parts = [];

    function visit(node) {
      if (node.nodeType === 3) {
        parts.push(node.nodeValue || "");
        return;
      }
      if (node.nodeType !== 1) return;

      const tag = String(node.tagName || "").toUpperCase();
      const languageOnly = node.getAttribute("data-language-only");
      if (
        IGNORED_ELEMENTS.has(tag)
        || node.hidden
        || node.hasAttribute("hidden")
        || node.hasAttribute("inert")
        || node.getAttribute("aria-hidden")?.toLowerCase() === "true"
        || node.hasAttribute("data-read-aloud-ignore")
        || node.isContentEditable
        || node.getAttribute("contenteditable")?.toLowerCase() === "true"
        || (languageOnly && languageOnly !== language)
      ) return;

      const style = styleFor(node) || {};
      if (
        style.display === "none"
        || style.visibility === "hidden"
        || style.visibility === "collapse"
        || style.opacity === "0"
      ) return;

      if (tag === "IMG") {
        const alt = node.getAttribute("alt");
        if (alt) parts.push(` ${alt} `);
        return;
      }
      if (BLOCK_ELEMENTS.has(tag)) parts.push(" ");
      const children = node.children ? Array.from(node.children) : null;
      if (tag === "DETAILS" && !node.open && children) {
        const summary = children.find(child => String(child.tagName).toUpperCase() === "SUMMARY");
        if (summary) visit(summary);
      } else if (node.childNodes) {
        for (const child of Array.from(node.childNodes)) visit(child);
      }
      if (BLOCK_ELEMENTS.has(tag)) parts.push(" ");
    }

    visit(rootNode);
    return parts.join("").replace(/\s+/g, " ").trim();
  }

  function createSpeechController({
    synthesis,
    Utterance,
    onState = () => {},
    maxChunkLength = 220,
    startupTimeoutMs = 60000,
    utteranceTimeoutMs = 180000,
    networkUtteranceTimeoutMs = 360000,
    setTimer = setTimeout,
    clearTimer = clearTimeout,
  }) {
    let chunks = [];
    let active = false;
    let paused = false;
    let speaking = false;
    let generation = 0;
    let voice = null;
    let language = "lt";
    let usesNetworkVoice = false;
    let currentStarted = false;
    let startupTimer = null;
    let utteranceTimer = null;

    function publish(state) {
      onState(state, { networkVoice: usesNetworkVoice });
    }

    function clearTimers() {
      if (startupTimer !== null) clearTimer(startupTimer);
      if (utteranceTimer !== null) clearTimer(utteranceTimer);
      startupTimer = null;
      utteranceTimer = null;
    }

    function fail() {
      clearTimers();
      active = false;
      paused = false;
      speaking = false;
      chunks = [];
      generation += 1;
      publish("error");
      return false;
    }

    function endWithoutEvent(run) {
      if (run !== generation || !active) return;
      clearTimers();
      active = false;
      paused = false;
      speaking = false;
      chunks = [];
      generation += 1;
      if (synthesis && typeof synthesis.cancel === "function") {
        try {
          synthesis.cancel();
        } catch {
          publish("error");
          return;
        }
      }
      publish("timeout");
    }

    function armTimers(run) {
      clearTimers();
      if (currentStarted) {
        const timeout = usesNetworkVoice ? networkUtteranceTimeoutMs : utteranceTimeoutMs;
        utteranceTimer = setTimer(() => endWithoutEvent(run), timeout);
      } else {
        startupTimer = setTimer(() => endWithoutEvent(run), startupTimeoutMs);
      }
    }

    function speakNext(run) {
      if (run !== generation || !active || paused) return;
      if (!chunks.length) {
        clearTimers();
        active = false;
        speaking = false;
        publish("complete");
        return;
      }

      let utterance;
      try {
        utterance = new Utterance(chunks.shift());
        utterance.lang = language;
        utterance.voice = voice;
      } catch {
        fail();
        return;
      }
      utterance.onend = () => {
        if (run !== generation || !active) return;
        clearTimers();
        speaking = false;
        currentStarted = false;
        if (!paused) speakNext(run);
      };
      utterance.onstart = () => {
        if (run !== generation || !active) return;
        currentStarted = true;
        armTimers(run);
        publish("reading");
      };
      utterance.onerror = () => {
        if (run === generation && active) fail();
      };
      currentStarted = false;
      speaking = true;
      publish("starting");
      armTimers(run);
      try {
        synthesis.speak(utterance);
      } catch {
        fail();
      }
    }

    function start(text, selectedLanguage, selectedVoice) {
      if (!synthesis || typeof synthesis.speak !== "function" || typeof Utterance !== "function") {
        publish("unsupported");
        return false;
      }
      if (!selectedVoice) {
        publish("noVoice");
        return false;
      }

      if (active) stop("stopped");
      chunks = chunkText(text, maxChunkLength);
      if (!chunks.length) {
        usesNetworkVoice = false;
        publish("empty");
        return false;
      }
      voice = selectedVoice;
      language = selectedLanguage;
      usesNetworkVoice = selectedVoice.localService === false;
      active = true;
      paused = false;
      speaking = false;
      clearTimers();
      generation += 1;
      currentStarted = false;
      speakNext(generation);
      return active;
    }

    function togglePauseResume() {
      if (!active || !synthesis) return false;
      try {
        if (paused) {
          synthesis.resume();
          paused = false;
          armTimers(generation);
          publish(currentStarted ? "reading" : "starting");
          if (!speaking) speakNext(generation);
        } else {
          synthesis.pause();
          paused = true;
          clearTimers();
          publish("paused");
        }
      } catch {
        fail();
        return false;
      }
      return true;
    }

    function stop(state = "stopped") {
      const shouldCancel = active;
      clearTimers();
      generation += 1;
      active = false;
      paused = false;
      speaking = false;
      chunks = [];
      currentStarted = false;
      if (shouldCancel && synthesis && typeof synthesis.cancel === "function") {
        try {
          synthesis.cancel();
        } catch {
          publish("error");
          return false;
        }
      }
      publish(state);
      return true;
    }

    return {
      start,
      togglePauseResume,
      stop,
      cleanup: () => stop("stopped"),
      get active() { return active; },
      get paused() { return paused; },
    };
  }

  return { selectVoice, chunkText, collectVisibleText, createSpeechController };
});
