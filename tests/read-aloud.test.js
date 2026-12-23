"use strict";

const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  chunkText,
  collectVisibleText,
  createSpeechController,
  selectVoice,
} = require("../pages/read-aloud.js");

function node(tagName, children = [], attributes = {}, extra = {}) {
  const element = {
    nodeType: 1,
    tagName,
    children: [],
    childNodes: [],
    hidden: false,
    isContentEditable: false,
    hasAttribute(name) {
      return Object.prototype.hasOwnProperty.call(attributes, name);
    },
    getAttribute(name) {
      return attributes[name] ?? null;
    },
    ...extra,
  };
  element.children = children.filter(child => child.nodeType === 1);
  element.childNodes = children;
  return element;
}

function text(value) {
  return { nodeType: 3, nodeValue: value };
}

test("selects only the requested language, preferring local voices to network voices", () => {
  const enNetwork = { name: "English network", lang: "en-US", localService: false };
  const enLocal = { name: "English local", lang: "en-GB", localService: true };
  const ltNetwork = { name: "Lithuanian network", lang: "lt-LT", localService: false };

  assert.deepEqual(selectVoice([enNetwork, ltNetwork, enLocal], "en"), {
    voice: enLocal,
    network: false,
  });
  assert.deepEqual(selectVoice([enNetwork], "en"), {
    voice: enNetwork,
    network: true,
  });
  assert.equal(selectVoice([enLocal], "lt"), null);
});

test("splits long content at word boundaries without losing text", () => {
  const source = "A longer Lithuanian sentence with several words and punctuation.";
  const chunks = chunkText(source, 15);
  assert.ok(chunks.every(part => part.length <= 15));
  assert.equal(chunks.join(" "), source);
  assert.deepEqual(chunkText("one extraordinarilylongword", 8), [
    "one", "extraord", "inarilyl", "ongword",
  ]);
});

test("visible main text preserves reading order and excludes hidden, duplicate, and private controls", () => {
  const main = node("MAIN", [
    node("H1", [text("Pagrindinė antraštė")]),
    node("P", [text("Pirmas sakinys.")]),
    node("DIV", [text("Paslėptas dubliuotas tekstas.")], { hidden: "" }),
    node("SECTION", [text("English-only text.")], { "data-language-only": "en" }),
    node("P", [text("Matoma dalis.")], { "aria-hidden": "true" }),
    node("LABEL", [text("Slaptas laukelio pavadinimas"), node("INPUT", [], { value: "private input" })]),
    node("P", [text("Pabaiga.")]),
  ]);

  assert.equal(
    collectVisibleText(main, "lt", () => ({})),
    "Pagrindinė antraštė Pirmas sakinys. Slaptas laukelio pavadinimas Pabaiga.",
  );
});

test("mock speech advances chunks, pauses/resumes, and cancels pending speech on stop", () => {
  const utterances = [];
  const states = [];
  const synthesis = {
    speak(utterance) { utterances.push(utterance); },
    pause() {},
    resume() {},
    cancel() {},
  };
  class MockUtterance {
    constructor(textValue) { this.text = textValue; }
  }
  const controller = createSpeechController({
    synthesis,
    Utterance: MockUtterance,
    maxChunkLength: 9,
    onState: (state, metadata) => states.push({ state, ...metadata }),
  });
  const voice = { lang: "en-US", localService: false };

  assert.equal(controller.start("one two three four five", "en", voice), true);
  assert.equal(utterances[0].text, "one two");
  assert.equal(utterances[0].lang, "en");
  assert.equal(utterances[0].voice, voice);
  utterances[0].onstart();
  utterances[0].onend();
  assert.equal(utterances[1].text, "three");
  utterances[1].onstart();
  assert.equal(controller.togglePauseResume(), true);
  assert.equal(controller.paused, true);
  assert.equal(controller.togglePauseResume(), true);
  assert.equal(controller.paused, false);
  utterances[1].onend();
  assert.equal(utterances[2].text, "four five");

  const staleHandler = utterances[2].onend;
  assert.equal(controller.stop(), true);
  staleHandler();
  assert.equal(utterances.length, 3);
  assert.equal(controller.active, false);
  assert.ok(states.some(state => state.state === "reading" && state.networkVoice));
  assert.equal(states.at(-1).state, "stopped");
});

test("missing speech support or a matching voice reports an honest unavailable state", () => {
  const states = [];
  const controller = createSpeechController({
    synthesis: null,
    Utterance: null,
    onState: state => states.push(state),
  });

  assert.equal(controller.start("Tekstas", "lt", null), false);
  assert.equal(states.at(-1), "unsupported");

  class MockUtterance {}
  const noVoiceController = createSpeechController({
    synthesis: { speak() {} },
    Utterance: MockUtterance,
    onState: state => states.push(state),
  });
  assert.equal(noVoiceController.start("Tekstas", "lt", selectVoice([], "lt")?.voice), false);
  assert.equal(states.at(-1), "noVoice");
});

test("silent speech times out with a retry path instead of claiming to read indefinitely", () => {
  const states = [];
  const timers = [];
  let cancelCount = 0;
  let speakCount = 0;
  const controller = createSpeechController({
    synthesis: {
      speak() { speakCount += 1; },
      cancel() { cancelCount += 1; },
    },
    Utterance: class MockUtterance {},
    startupTimeoutMs: 5,
    setTimer(callback, delay) {
      timers.push({ callback, delay, cleared: false });
      return timers.length - 1;
    },
    clearTimer(id) { timers[id].cleared = true; },
    onState: (state, metadata) => states.push({ state, ...metadata }),
  });
  const networkVoice = { lang: "lt-LT", localService: false };

  assert.equal(controller.start("Viešas tekstas", "lt", networkVoice), true);
  assert.equal(states.at(-1).state, "starting");
  assert.equal(states.at(-1).networkVoice, true);
  assert.equal(controller.active, true);
  assert.equal(timers[0].delay, 5);
  timers[0].callback();

  assert.equal(states.at(-1).state, "timeout");
  assert.equal(controller.active, false);
  assert.equal(cancelCount, 1);
  assert.equal(controller.start("Bandyti dar kartą", "lt", networkVoice), true);
  assert.equal(speakCount, 2);
  controller.stop();
});

test("slow network voices get a generous start and utterance window", () => {
  const timers = [];
  let utterance;
  const controller = createSpeechController({
    synthesis: { speak(value) { utterance = value; }, cancel() {} },
    Utterance: class MockUtterance {},
    setTimer(callback, delay) {
      timers.push({ callback, delay });
      return timers.length - 1;
    },
    clearTimer() {},
  });

  assert.equal(controller.start("A network-backed voice", "en", {
    lang: "en-US",
    localService: false,
  }), true);
  assert.equal(timers[0].delay, 60000);
  utterance.onstart();
  assert.equal(timers.at(-1).delay, 360000);
  utterance.onend();
  assert.equal(controller.active, false);
});
