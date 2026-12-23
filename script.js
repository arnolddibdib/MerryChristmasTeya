/* ========== EDIT HERE: text and timing (ms) ========== */
const CONFIG = {
  greeting: "Merry Christmas!",
  zoomDuration: 1400,
  letterDelay: 90,
  greetButtonAfter: 10000,  // one full character loop
  fadeOutDuration: 800,
  backButtonAfter: 12000
};

/* ========== ANIMATIONS: the intro plays once, then the loop repeats (all 1080p) ========== */
const $ = (id) => document.getElementById(id);
const timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

// Phones held upright get the portrait bouquet; wide screens get the landscape one
const portrait = matchMedia("(orientation: portrait)");
const bouquetName = () => portrait.matches ? "bouquet-portrait" : "bouquet-landscape";

function prepare(id, name) {
  const [intro, loop] = $(id).querySelectorAll("video");
  if (intro.dataset.name !== name) {
    intro.dataset.name = name;
    intro.src = `${name}-intro.mp4`;
    loop.src = `${name}-loop.mp4`;
  }
  return [intro, loop];
}

function play(id, name) {
  const [intro, loop] = prepare(id, name);
  loop.pause();
  loop.style.opacity = 0;
  intro.currentTime = loop.currentTime = 0;
  loop.onplaying = () => (loop.style.opacity = 1);
  intro.onended = () => loop.play();
  intro.play().catch(() => {});
}
prepare("character", "character");

/* ========== PHASE 2: zoom the tree away ========== */
$("tree-button").addEventListener("click", async () => {
  const tree = $("tree-button");
  tree.disabled = true;
  $("hint").style.visibility = "hidden";
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scale = calm ? 1 : Math.hypot(innerWidth, innerHeight) / (tree.offsetWidth * 0.3);
  await tree.animate(
    [{ transform: "scale(1)", opacity: 1 }, { opacity: 1, offset: .85 }, { transform: `scale(${scale})`, opacity: 0 }],
    { duration: CONFIG.zoomDuration, easing: "cubic-bezier(.6,0,.85,.4)", fill: "forwards" }
  ).finished;

  /* ========== PHASE 3: character ========== */
  $("intro").hidden = true;
  $("scene").hidden = false;
  play("character", "character");
  later(() => $("greet-button").classList.add("show"), CONFIG.greetButtonAfter);
});

/* ========== PHASE 4: greeting, then flower button ========== */
$("greet-button").addEventListener("click", () => {
  const title = $("greeting");
  title.setAttribute("aria-label", CONFIG.greeting);
  let count = 0;
  for (const text of CONFIG.greeting.split(" ")) {
    const word = document.createElement("span");
    word.className = "word";
    word.setAttribute("aria-hidden", "true");
    for (const char of text) {
      const letter = document.createElement("span");
      letter.className = "letter";
      letter.textContent = char;
      letter.style.animationDelay = `${count++ * CONFIG.letterDelay}ms`;
      word.append(letter);
    }
    title.append(word);
  }
  $("greet-button").hidden = true;
  later(() => { $("flower-button").hidden = false; $("flower-button").classList.add("show"); }, count * CONFIG.letterDelay + 800);
});

/* ========== PHASE 5 + 6: fade out, bouquet, back button ========== */
$("flower-button").addEventListener("click", async () => {
  $("flower-button").disabled = true;
  prepare("bouquet", bouquetName());  // start downloading during the fade
  await $("scene").animate([{ opacity: 1 }, { opacity: 0 }], { duration: CONFIG.fadeOutDuration, fill: "forwards" }).finished;
  $("scene").hidden = true;
  $("finale").hidden = false;
  play("bouquet", bouquetName());
  later(() => $("back-button").classList.add("show"), CONFIG.backButtonAfter);
});

// Swap bouquets if the device is rotated
portrait.addEventListener("change", () => { if (!$("finale").hidden) play("bouquet", bouquetName()); });

/* ========== RESET: back to the beginning ========== */
$("back-button").addEventListener("click", () => {
  document.querySelectorAll("video").forEach((v) => { v.onended = null; v.pause(); });
  timers.splice(0).forEach(clearTimeout);
  [$("tree-button"), $("scene")].forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  $("tree-button").disabled = $("flower-button").disabled = false;
  $("hint").style.visibility = "";
  $("greeting").textContent = "";
  $("greeting").removeAttribute("aria-label");
  document.querySelectorAll(".pill").forEach((b) => b.classList.remove("show"));
  $("greet-button").hidden = false;
  $("flower-button").hidden = true;
  $("scene").hidden = $("finale").hidden = true;
  $("intro").hidden = false;
});
