import { test } from "node:test";
import assert from "node:assert/strict";
import { afterPageLoad } from "./afterLoad.js";

function fakeWindow(readyState) {
  const listeners = {};
  const timers = [];
  return {
    document: { readyState },
    addEventListener: (e, fn) => { listeners[e] = fn; },
    removeEventListener: (e) => { delete listeners[e]; },
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeout: (id) => { if (timers[id - 1]) timers[id - 1].cleared = true; },
    fireLoad: () => listeners.load?.(),
    runTimers: () => timers.filter((t) => !t.cleared).forEach((t) => t.fn()),
    timers,
  };
}

test("waits for the page to load, then the delay", () => {
  const win = fakeWindow("loading");
  let done = 0;
  afterPageLoad(win, () => done++, 1500);
  win.runTimers();
  assert.equal(done, 0, "nothing before load");
  win.fireLoad();
  assert.equal(win.timers[0].ms, 1500);
  win.runTimers();
  assert.equal(done, 1);
});

test("a page that already loaded only waits the delay", () => {
  const win = fakeWindow("complete");
  let done = 0;
  afterPageLoad(win, () => done++);
  win.runTimers();
  assert.equal(done, 1);
});

test("leaving before it fires cancels it", () => {
  const win = fakeWindow("complete");
  let done = 0;
  const stop = afterPageLoad(win, () => done++);
  stop();
  win.runTimers();
  assert.equal(done, 0);
});
