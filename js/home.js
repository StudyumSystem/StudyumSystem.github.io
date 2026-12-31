// Page load choreography (Igar's spec of 3 Dec 2026, changed 5 Dec). One sequence only:
// the picture, ring and line come up first (once loaded), 400 ms later the callout types at 30 ms a letter
// (45 ms until 5 Dec), its cursor holds 500 ms and fades in 200 ms,
// 800 ms of stillness, then the last word of the headline cycles through the industries for as long as the page is open.
(() => {
  const hero = document.getElementById("hero");
  // The Spanish page (/es/, 6 Dec 2026) gives its own words in data-words.
  const WORDS = hero.querySelector(".word")?.dataset.words?.split("|")
    ?? ["enterprise", "defense", "spaceflight", "sport", "robotics", "eldercare", "automotive", "industrial", "simulation"];
  const LETTER_MS = 30;
  const art = hero.querySelector(".art");
  const callout = hero.querySelector(".callout");
  const typed = callout.querySelector(".typed");
  const rest = callout.querySelector(".rest");
  const calloutCaret = callout.querySelector(".caret");
  const word = hero.querySelector(".word");
  const wordCaret = hero.querySelector(".word-caret");
  const full = rest.textContent;

  // Reduced motion: everything still, the full callout, "enterprise" only, no cursors.
  if (!document.documentElement.classList.contains("motion")) return;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  // The word cycle only runs while the hero is on screen and the tab is open; it picks up where it stopped.
  let onScreen = true;
  let wake = null;
  const setOnScreen = (v) => {
    onScreen = v && !document.hidden;
    if (onScreen && wake) { const w = wake; wake = null; w(); }
  };
  const resumed = () => (onScreen ? Promise.resolve() : new Promise((r) => { wake = r; }));
  async function wait(ms) {
    let left = ms;
    while (left > 0) {
      await resumed();
      const t = performance.now();
      await sleep(Math.min(left, 40));
      if (onScreen) left -= performance.now() - t;
    }
  }
  let heroSeen = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { heroSeen = e.isIntersecting; setOnScreen(heroSeen); }).observe(hero);
  }
  document.addEventListener("visibilitychange", () => setOnScreen(heroSeen));

  async function run() {
    // The picture first: wait for the body and the ring (at most 4 s), then show them together.
    const pictures = [...art.querySelectorAll("img")].map((img) =>
      (img.decode ? img.decode() : Promise.resolve()).catch(() => {}));
    await Promise.race([Promise.all(pictures), sleep(4000)]);
    art.classList.add("ready");

    // The callout, once.
    await sleep(400);
    calloutCaret.classList.add("on");
    const start = performance.now();
    for (let i = 1; i <= full.length; i++) {
      typed.textContent = full.slice(0, i);
      rest.textContent = full.slice(i);
      if (i < full.length) {
        const next = start + i * LETTER_MS;
        await sleep(Math.max(0, next - performance.now()));
      }
    }
    await sleep(500);
    calloutCaret.classList.add("out");
    await sleep(200);
    calloutCaret.classList.remove("on");
    await sleep(800);

    // The industries, on a loop. "enterprise" is already typed when the page opens.
    wordCaret.classList.add("on");
    let n = 0;
    for (;;) {
      const w = WORDS[n];
      await wait(2000);
      for (let k = w.length - 1; k >= 0; k--) {
        await wait(40);
        word.textContent = w.slice(0, k);
      }
      await wait(250);
      n = (n + 1) % WORDS.length;
      const next = WORDS[n];
      for (let k = 1; k <= next.length; k++) {
        word.textContent = next.slice(0, k);
        if (k < next.length) await wait(80);
      }
    }
  }
  run();
})();
