const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;

let lang = localStorage.getItem("lang") || (navigator.language.startsWith("ko") ? "ko" : "en");
let filter = "all";
let current = null; // work open in the player
let trait = 0;

const t = (value) => (typeof value === "string" ? value : value[lang]);
const lookup = (path) => path.split(".").reduce((o, key) => o[key], CONTENT);
const thumb = (work) => `https://i.ytimg.com/vi/${work.youtube}/maxresdefault.jpg`;
const tags = (work) => [work.category, ...(work.also || [])];
const matches = (work) => filter === "all" || tags(work).includes(filter);
const meta = (work) => [...tags(work).map((key) => t(CONTENT.categories[key])), work.year].filter(Boolean).join(" · ");
const visible = () => CONTENT.works.filter(matches);
// a fixed random number for each grid square, so pixels don't flicker
const noise = (a, b) => Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5453) % 1;
const awards = (work) => [].concat(work.badge || []).map((b) => `★ ${t(b)}`);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}
// long text: each sentence starts on its own line
const sentences = (text) => text.split(/(?<=[.!?])\s+/).map((s) =>
  el("span", { className: "sentence", textContent: `${s} ` }));

/* ───── cursor label / preview ───── */
const cursor = $("#cursor");
function hoverable(node, work, withImage) {
  if (!finePointer) return;
  node.addEventListener("pointerenter", () => {
    cursor.querySelector("img").src = thumb(work);
    cursor.querySelector("span").textContent = `▶ ${t(work.title)}`;
    cursor.classList.toggle("label-only", !withImage);
    cursor.classList.add("show");
  });
  node.addEventListener("pointerleave", hideCursor);
}
const hideCursor = () => cursor.classList.remove("show");
addEventListener("pointermove", (e) => {
  cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
});
addEventListener("scroll", hideCursor, { passive: true });

/* ───── 3D space ───── */
const stage = $(".stage");
const ring = $("#ring");
const center = $("#center");
let cards = [];
let spin = 0;       // added by auto-rotation and dragging
let velocity = 0;
let dragged = false;
let zero = false;
let zeroMix = 0;    // eases between 0 (orbit) and 1 (zero gravity)
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
const heights = [-0.27, 0.12, -0.08, 0.26, -0.31, 0.04, 0.2, -0.2, 0.3, -0.02, -0.25];

function buildSpace() {
  cards.forEach((c) => c.node.remove());
  cards = CONTENT.works.map((work, i) => {
    const node = el("button", { type: "button", className: "float", ariaLabel: t(work.title) },
      el("img", { src: thumb(work), alt: "", draggable: false }),
      el("canvas", { ariaHidden: "true" }));
    node.onclick = () => { if (!dragged) open(work); };
    hoverable(node, work, false);
    ring.append(node);
    return { work, node, angle: (i / CONTENT.works.length) * Math.PI * 2, scale: 1, seed: i * 2.4 };
  });
}

function frame(time) {
  requestAnimationFrame(frame);
  const space = $("#space");
  const box = space.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return; // off screen

  if (!stage.classList.contains("dragging")) {
    spin += velocity + (reduced ? 0 : 0.0016);
    velocity *= 0.94;
  }
  const progress = -box.top / Math.max(1, box.height - innerHeight);
  zeroMix += ((zero ? 1 : 0) - zeroMix) * 0.05;
  mouse.sx += (mouse.x - mouse.sx) * 0.05;
  mouse.sy += (mouse.y - mouse.sy) * 0.05;

  const small = innerWidth < 760;
  const radius = small ? innerWidth * 0.46 : Math.min(innerWidth * 0.36, 640);
  const shown = cards.filter((c) => matches(c.work));
  const seconds = reduced ? 0 : time / 1000;

  cards.forEach((c, i) => {
    const slot = shown.indexOf(c);
    const on = slot !== -1;
    if (on) {
      const target = (slot / shown.length) * Math.PI * 2;
      // take the shortest way round to the new slot
      c.angle += Math.atan2(Math.sin(target - c.angle), Math.cos(target - c.angle)) * 0.08;
    }
    c.scale += ((on ? 1 : 0) - c.scale) * 0.1;
    c.node.classList.toggle("off", !on);
    c.node.tabIndex = on ? 0 : -1;

    const a = c.angle + spin + progress * Math.PI * 2;
    const depth = Math.cos(a); // 1 = front, -1 = back
    let x = Math.sin(a) * radius;
    // cards in front dip down so they don't cover the face
    let y = heights[i % heights.length] * innerHeight * (small ? 0.85 : 1)
          + Math.sin(seconds * 0.9 + c.seed) * 9;
    const z = depth * radius * 0.75;

    x += zeroMix * Math.sin(seconds * 0.5 + c.seed * 3) * innerWidth * 0.13;
    y += zeroMix * Math.cos(seconds * 0.4 + c.seed * 5) * innerHeight * 0.2;
    const tumble = zeroMix * Math.sin(seconds * 0.35 + c.seed) * 55;

    c.node.style.transform =
      `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%) ` +
      `rotateY(${-Math.sin(a) * 38}deg) rotateZ(${tumble}deg) scale(${c.scale})`;
    c.node.style.opacity = c.scale * (0.55 + 0.45 * (depth + 1) / 2);
  });

  ring.style.transform = `rotateX(${-mouse.sy * 7}deg) rotateY(${mouse.sx * 9}deg)`;
  center.style.transform =
    `translate(-50%, -50%) translateY(${zeroMix * Math.sin(seconds * 0.8) * 34}px) ` +
    `rotate(${zeroMix * Math.sin(seconds * 0.45) * 9}deg)`;
}

let lastX = 0, startX = 0, pressed = false;
stage.addEventListener("pointerdown", (e) => {
  if (e.target.closest("#cats, #gravity")) return;
  pressed = true;
  dragged = false;
  startX = lastX = e.clientX;
  velocity = 0;
});
addEventListener("pointermove", (e) => {
  mouse.x = e.clientX / innerWidth - 0.5;
  mouse.y = e.clientY / innerHeight - 0.5;
  if (!pressed) return;
  if (Math.abs(e.clientX - startX) > 8) {
    dragged = true;
    stage.classList.add("dragging");
  }
  const delta = (e.clientX - lastX) * 0.005;
  spin += delta;
  velocity = delta;
  lastX = e.clientX;
});
const release = () => { pressed = false; stage.classList.remove("dragging"); };
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

$("#gravity").onclick = (e) => {
  zero = !zero;
  e.currentTarget.setAttribute("aria-pressed", zero);
};

/* ───── filters and list ───── */
function renderFilters() {
  ["#cats", "#filters"].forEach((id) => {
    $(id).replaceChildren(...Object.entries(CONTENT.categories).map(([key, label]) =>
      el("li", {}, el("button", {
        type: "button",
        className: key === filter ? "active" : "",
        textContent: t(label),
        onclick: () => { filter = key; renderFilters(); renderList(); },
      }))
    ));
  });
}

function renderList() {
  hideCursor();
  $("#list").replaceChildren(...visible().map((work, n) => {
    const button = el("button", { type: "button", onclick: () => open(work) },
      el("strong", { textContent: t(work.title) }),
      el("span", {},
        el("div", { textContent: meta(work) }),
        ...(work.badge ? awards(work) : [t(work.role)]).map((line) => el("div", { textContent: line }))));
    hoverable(button, work, true);
    const row = el("li", {}, button);
    row.style.setProperty("--n", n);
    return row;
  }));
}

/* ───── video player ───── */
function open(work) {
  current = work;
  hideCursor();
  const box = $("#frame");
  box.replaceChildren();
  // YouTube blocks embedded players on pages opened straight from a file.
  if (location.protocol === "file:") {
    box.style.backgroundImage = `url(${thumb(work)})`;
    box.append(el("a", {
      href: `https://youtu.be/${work.youtube}`, target: "_blank", rel: "noopener",
      textContent: `▶ ${t(CONTENT.ui.play)} (YouTube)`,
    }));
  } else {
    box.append(el("iframe", {
      src: `https://www.youtube.com/embed/${work.youtube}?autoplay=1`,
      allow: "autoplay; encrypted-media; fullscreen",
      allowFullscreen: true,
      referrerPolicy: "strict-origin-when-cross-origin",
      title: t(work.title),
    }));
  }
  $("#details").replaceChildren(...[
    el("small", { textContent: meta(work) }),
    el("h3", { textContent: t(work.title) }),
    t(work.role) && el("p", { className: "role", textContent: t(work.role) }),
    el("p", {}, ...sentences(t(work.desc))),
  ].filter(Boolean));
  if (!$("#player").open) $("#player").showModal();
}
function step(direction) {
  const list = visible().includes(current) ? visible() : CONTENT.works;
  open(list[(list.indexOf(current) + direction + list.length) % list.length]);
}
$("#prev").onclick = () => step(-1);
$("#next").onclick = () => step(1);
$("#close").onclick = () => $("#player").close();
$("#player").onclose = () => $("#frame").replaceChildren(); // stops the video

/* ───── story ───── */
const storyWatcher = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    entry.target.classList.toggle("on", entry.isIntersecting);
    if (!entry.isIntersecting) return;
    const year = $("#year");
    if (year.textContent !== entry.target.dataset.year) {
      year.textContent = entry.target.dataset.year;
      year.classList.remove("glitch");
      void year.offsetWidth; // restart the animation
      year.classList.add("glitch");
    }
  });
}, { rootMargin: "-40% 0px -40% 0px" });

function renderStory() {
  storyWatcher.disconnect();
  // school, jobs and works together, oldest first, one block per year
  const entries = [
    ...CONTENT.milestones.map((m) => ({ date: m.date, node: milestoneEntry(m) })),
    ...CONTENT.works.filter((w) => w.year).map((w) => ({ date: w.year, node: workEntry(w) })),
    ...CONTENT.experience.map((job) => ({ date: job.date, node: jobEntry(job) })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const { crew, activities } = CONTENT;
  const years = [...new Set([...entries, ...crew, ...activities].map((e) => e.date.slice(0, 4)))].sort();
  $("#timeline").replaceChildren(...years.map((year) => {
    const inYear = (e) => e.date.startsWith(year);
    const block = el("li", {},
      ...entries.filter(inYear).map((e) => e.node),
      minorGroup(CONTENT.ui.crew, crew.filter(inYear), (c) => t(c.role)),
      minorGroup(CONTENT.ui.activities, activities.filter(inYear), (a) => a.date));
    block.dataset.year = year;
    return block;
  }));
  $("#year").textContent = years[0];
  $$("#timeline > li").forEach((li) => storyWatcher.observe(li));
}

// compact list for crew work and activities
function minorGroup(title, items, side) {
  if (!items.length) return null;
  return el("div", { className: "minor" },
    el("h4", { textContent: t(title) }),
    ...items.map((item) => el("div", { className: "mini" },
      el("span", { className: "date", textContent: side(item) }),
      el("div", {},
        el("b", { textContent: t(item.title) }),
        ...(item.notes ? item.notes[lang] : []).map((n) => el("span", { className: "note", textContent: n }))))));
}

function milestoneEntry(m) {
  return el("div", { className: "entry" },
    el("span", { className: "date", textContent: m.date }),
    el("h3", { textContent: t(m.title) }));
}

function workEntry(work) {
  const button = el("button", { type: "button", className: "entry entry-work", onclick: () => open(work) },
    el("img", { src: thumb(work), alt: "", loading: "lazy" }),
    el("span", {},
      el("span", { className: "date", textContent: `▶ ${t(CONTENT.categories[work.category])}` }),
      el("strong", { textContent: t(work.title) }),
      el("span", { className: "role", textContent: t(work.role) }),
      ...awards(work).map((line) => el("span", { className: "note", textContent: line }))));
  hoverable(button, work, false);
  return button;
}

function jobEntry(job) {
  return el("div", { className: "entry" },
    el("span", { className: "date", textContent: job.date }),
    el("h3", { textContent: t(job.title) }),
    el("p", { className: "role", textContent: `${t(job.role)} · ${job.company}` }),
    job.points[lang].length > 0 && el("ul", {}, ...job.points[lang].map((p) => el("li", { textContent: p }))));
}

/* ───── intro and skills ───── */
function renderAbout() {
  $("#tabs").replaceChildren(...CONTENT.traits.map((label, i) =>
    el("button", {
      type: "button", role: "tab", textContent: t(label),
      onclick: () => showTrait(i, true),
    })));
  showTrait(trait);

  $("#facts").replaceChildren(...CONTENT.about.facts.map((f) =>
    el("div", {}, el("dt", { textContent: t(f.label) }), el("dd", { textContent: t(f.value) }))));

  $("#software").replaceChildren(...CONTENT.skills.software.map((tool) => {
    const flowers = el("span", { className: "flowers", role: "img", ariaLabel: `${tool.level} / 3` },
      ...[0, 1, 2].map((i) => {
        const flower = el("i", { textContent: i < tool.level ? "✿" : "❀", className: i < tool.level ? "full" : "" });
        flower.style.transitionDelay = `${i * 120}ms`;
        return flower;
      }));
    return el("li", {}, el("span", { textContent: tool.name }), flowers);
  }));

  $("#ai").replaceChildren(...CONTENT.skills.ai[lang].map((s) => el("li", { textContent: s })));

  $("#groups").replaceChildren(...CONTENT.skills.groups.map((group) =>
    el("div", {},
      el("h4", { textContent: t(group.label) }),
      el("ul", {}, ...group.items[lang].map((s, i) =>
        el("li", {}, pixelIcon(group.icons[i]), el("span", { textContent: s })))))));
}

function showTrait(index, animate) {
  trait = index;
  $$("#tabs button").forEach((b, i) => b.setAttribute("aria-selected", i === index));
  const text = $("#about-text");
  text.replaceChildren(...sentences(CONTENT.about.text[lang][index]));
  if (!animate) return;
  text.classList.remove("swap");
  void text.offsetWidth; // restart the animation
  text.classList.add("swap");
}

// depth: the photo and the grid behind it move by different amounts
if (!reduced) {
  const intro = $("#intro");
  intro.addEventListener("pointermove", (e) => {
    intro.style.setProperty("--mx", e.clientX / innerWidth - 0.5);
    intro.style.setProperty("--my", e.clientY / innerHeight - 0.5);
  });
  let queued = false;
  addEventListener("scroll", () => {
    document.documentElement.style.setProperty("--sy", Math.min(1, scrollY / innerHeight));
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scatter(); });
  }, { passive: true });
}

/* ───── pictures that assemble themselves from pixels ───── */
// gives back copies of a picture shrunk so that one pixel = one block of that size
function shrinker(source, w, h) {
  const copies = {};
  return (size) => {
    if (!copies[size]) {
      const copy = document.createElement("canvas");
      copy.width = Math.ceil(w / size);
      copy.height = Math.ceil(h / size);
      copy.getContext("2d").drawImage(source, 0, 0, w / size, h / size);
      copies[size] = copy;
    }
    return copies[size];
  };
}

// cuts an area into squares of mixed sizes (1, 2, 4 and 8 units)
function mosaic(w, h, unit) {
  const blocks = [];
  const split = (x, y, size) => {
    if (x >= w || y >= h) return;
    if (size > unit && Math.random() < { 8: 0.75, 4: 0.65, 2: 0.45 }[size / unit]) {
      const half = size / 2;
      split(x, y, half); split(x + half, y, half);
      split(x, y + half, half); split(x + half, y + half, half);
      return;
    }
    blocks.push({ x, y, size });
  };
  for (let y = 0; y < h; y += unit * 8) for (let x = 0; x < w; x += unit * 8) split(x, y, unit * 8);
  return blocks;
}

// blocks of mixed sizes tumble into place on the canvas, then sharpen
function assemble(source, canvas, unit) {
  const w = (canvas.width = source.naturalWidth || source.width);
  const h = (canvas.height = source.naturalHeight || source.height);
  const ctx = canvas.getContext("2d");
  const shrunk = shrinker(source, w, h);

  const blocks = mosaic(w, h, unit).map((block) => ({
    ...block,
    delay: Math.random() * 300 + (1 - block.y / h) * 300, // bottom lands first
    drop: (0.05 + Math.random() * 0.16) * h,
  }));

  const fall = 240;          // time one block takes to land
  const landed = 600 + fall; // when the last block is in place
  const sharpen = [0.8, 0.5, 0.3].map((n) => Math.max(1, Math.round(unit * n)));
  const step = 80;
  const start = performance.now();

  return new Promise((done) => {
    function draw(now) {
      const time = now - start;
      if (time > landed + sharpen.length * step) return done();
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      if (time < landed) {
        blocks.forEach(({ x, y, size, delay, drop }) => {
          const p = Math.min(1, (time - delay) / fall);
          if (p <= 0) return;
          const back = 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2; // slight bounce
          ctx.globalAlpha = Math.min(1, p * 2);
          ctx.drawImage(shrunk(size), x / size, y / size, 1, 1, x, y - drop * (1 - back), size, size);
        });
      } else {
        const size = sharpen[Math.floor((time - landed) / step)];
        const copy = shrunk(size);
        ctx.globalAlpha = 1;
        ctx.drawImage(copy, 0, 0, copy.width * size, copy.height * size);
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  });
}

/* the photo: builds up on arrival, breaks apart once you scroll a little */
const portrait = $("#portrait");
const photoImage = portrait.querySelector("img");
const photoCanvas = portrait.querySelector("canvas");
const shards = $("#shards"); // covers the whole intro so pieces can fly far
let pieces = null;           // set once the photo has finished building
let pieceColor = null;
if (!reduced) portrait.classList.add("building");

async function buildPhoto() {
  if (reduced) return;
  try { await photoImage.decode(); } catch { portrait.classList.remove("building"); return; }
  await assemble(photoImage, photoCanvas, 10);
  portrait.classList.remove("building");
  const w = photoImage.naturalWidth;
  const h = photoImage.naturalHeight;
  pieceColor = shrinker(photoImage, w, h);
  pieces = mosaic(w, h, 12).map((block) => ({
    ...block,
    // each piece flies away from the middle, in its own direction
    dx: ((block.x + block.size / 2) / w - 0.5) * w * 1.7 + (Math.random() - 0.5) * w,
    dy: (block.y / h - 0.6) * h * 0.7 - Math.random() * h * 0.45,
    early: Math.random(),
  }));
  scatter();
}

function scatter() {
  if (!pieces) return;
  // nothing happens for the first bit of scrolling
  const p = Math.max(0, Math.min(1, (scrollY - innerHeight * 0.22) / (innerHeight * 0.6)));
  portrait.classList.toggle("broken", p > 0);
  const intro = $("#intro");
  // taller than the intro, so the pieces can pour down into the SKILL page
  const reach = intro.offsetHeight + Math.round(innerHeight * 0.5);
  if (shards.width !== intro.offsetWidth || shards.height !== reach) {
    shards.width = intro.offsetWidth;
    shards.height = reach;
  }
  const ctx = shards.getContext("2d");
  ctx.clearRect(0, 0, shards.width, shards.height);
  if (!p) return;

  const photo = photoImage.getBoundingClientRect();
  const area = intro.getBoundingClientRect();
  const h = photoImage.naturalHeight;
  const k = photo.width / photoImage.naturalWidth;
  const spread = p ** 1.5;
  ctx.imageSmoothingEnabled = false;

  pieces.forEach(({ x, y, size, dx, dy, early }) => {
    const bottomFade = Math.max(0, Math.min(1, (0.99 - y / h) / 0.21));
    const alpha = bottomFade * Math.min(1, 1 - (p - 0.45 - early * 0.3) / 0.25);
    if (alpha <= 0) return;
    const left = photo.left - area.left + (x + dx * spread) * k;
    const top = photo.top - area.top + (y + dy * spread) * k + spread * innerHeight * (0.18 + early * 0.3);
    const side = size * k * (1 - spread * early * 0.35) + 0.6;
    ctx.globalAlpha = alpha;
    if (p > early * 0.25) { // turns into a flat colour square
      ctx.drawImage(pieceColor(size), x / size, y / size, 1, 1, left, top, side, side);
    } else {                // still shows the photo
      ctx.drawImage(photoImage, x, y, size, size, left, top, side, side);
    }
  });
}

/* the floating thumbnails build up each time you arrive */
let thumbsShown = false;
function playThumbs() {
  cards.forEach(async ({ node }, i) => {
    const img = node.querySelector("img");
    const canvas = node.querySelector("canvas");
    await new Promise((r) => setTimeout(r, i * 90));
    try { await img.decode(); } catch { node.classList.remove("building"); return; }
    // crop to the card's 16:10 shape
    const source = el("canvas", { width: 320, height: 200 });
    const cut = img.naturalHeight * 1.6;
    source.getContext("2d").drawImage(img, (img.naturalWidth - cut) / 2, 0, cut, img.naturalHeight, 0, 0, 320, 200);
    await assemble(source, canvas, 5);
    node.classList.remove("building");
  });
}
if (!reduced) {
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= 0.35 && !thumbsShown) {
      thumbsShown = true;
      playThumbs();
    } else if (!e.isIntersecting) {
      thumbsShown = false;
      cards.forEach(({ node }) => {
        node.classList.add("building");
        const canvas = node.querySelector("canvas");
        canvas.width = canvas.width; // wipe
      });
    }
  }, { threshold: [0, 0.35] }).observe($(".stage"));
}

// one <span> per letter of the greeting; letters of the name get their own font
function splitGreeting(greeting, name) {
  const text = greeting.textContent;
  const from = text.indexOf(name);
  let i = 0;
  let position = 0; // where we are in the original text
  const letter = (c) => {
    const inName = from >= 0 && position >= from && position < from + name.length;
    position += c.length;
    const span = el("span", { className: inName ? "ch name" : "ch", textContent: c });
    span.style.setProperty("--i", i++);
    return span;
  };
  greeting.ariaLabel = text;
  greeting.replaceChildren(...text.split(/(\s+)/).map((word) => {
    if (/^\s*$/.test(word)) {
      position += word.length;
      return document.createTextNode(word);
    }
    return el("span", { className: "word" }, ...[...word].map(letter));
  }));
}

/* ───── the question appears after 1 second on the SKILL page ───── */
let asking;
new IntersectionObserver(([e]) => {
  clearTimeout(asking);
  const link = $("#skills .next-link");
  if (e.isIntersecting) asking = setTimeout(() => link.classList.add("show"), 1000);
  else link.classList.remove("show");
}, { rootMargin: "-45% 0px -45% 0px" }).observe($("#skills"));

/* ───── between pages: the next colour fills in pixel by pixel ───── */
function drawMelt(zone, time) {
  const box = zone.getBoundingClientRect();
  if (box.top > innerHeight || box.bottom < 0) return;
  const canvas = zone.querySelector("canvas");
  if (canvas.width !== zone.offsetWidth || canvas.height !== zone.offsetHeight) {
    canvas.width = zone.offsetWidth;
    canvas.height = zone.offsetHeight;
  }
  const ctx = canvas.getContext("2d");
  const cell = innerWidth < 760 ? 30 : 52;
  const rows = Math.ceil(canvas.height / cell);
  const solid = getComputedStyle(zone).color;
  // 0 when the strip peeks in from below, 1 when it reaches the top of the screen
  const p = reduced ? 0.6 : Math.max(0, Math.min(1, (innerHeight - box.top) / (innerHeight + box.height * 0.4)));
  const front = p * 1.35;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < rows; y++) {
    const top = canvas.height - (rows - y) * cell;
    const height = (rows - 1 - y) / rows; // 0 at the bottom
    for (let x = 0; x * cell < canvas.width; x++) {
      const when = height * 0.75 + noise(x, y) * 0.4;        // when this square arrives
      const arrived = y === rows - 1 ? 1 : (front - when) / 0.18;
      if (arrived >= 0.82) { // nearly there: snap in, so no thin gaps are left
        ctx.fillStyle = solid;
        ctx.fillRect(x * cell, top, cell + 1, cell + 1);
      } else if (arrived > 0) {
        // jumping up from below and growing
        const side = cell * (0.35 + 0.65 * arrived);
        const jump = (1 - arrived) ** 2 * cell * 2.5;
        ctx.fillStyle = solid;
        ctx.fillRect(x * cell + (cell - side) / 2, top + (cell - side) / 2 + jump, side, side);
      } else if (arrived > -1.6 && noise(y, x) < 0.3) {
        // small squares floating just ahead of the edge
        const bob = reduced ? 0 : Math.sin(time / 260 + x * 1.7 + y) * cell * 0.35;
        const side = cell * (0.2 + noise(x + 7, y) * 0.25);
        ctx.fillStyle = solid;
        ctx.fillRect(x * cell + (cell - side) / 2, top + (cell - side) / 2 + bob, side, side);
      }
    }
  }
}
// keeps moving even while you are not scrolling
(function meltLoop(time = 0) {
  $$(".melt").forEach((zone) => drawMelt(zone, time));
  requestAnimationFrame(meltLoop);
})();

/* the work list slides in row by row */
new IntersectionObserver(([e]) => {
  if (e.intersectionRatio >= 0.2) e.target.classList.add("in");
  else if (!e.isIntersecting) e.target.classList.remove("in");
}, { threshold: [0, 0.2] }).observe($("#index"));

/* closing line: the passing colour is white, now and then a random letter goes red */
$("#contact h2").addEventListener("animationiteration", (e) => {
  e.target.style.setProperty("--glow", Math.random() < 0.18 ? "var(--red)" : "white");
});

/* ───── header colour follows the section underneath ───── */
function paintHeader() {
  const under = $$("main > section, main > .melt").find((s) => {
    const box = s.getBoundingClientRect();
    // a pixel strip counts as soon as it touches the menu bar
    return box.top <= (s.classList.contains("melt") ? 76 : 40) && box.bottom > 40;
  });
  $("header").dataset.on = under ? under.id : "intro";
}
addEventListener("scroll", paintHeader, { passive: true });
paintHeader();

/* ───── page ───── */
const reveal = new IntersectionObserver((entries) => {
  entries.forEach((e) => e.isIntersecting && e.target.classList.add("in"));
}, { threshold: 0.2 });
$$(".reveal, #software").forEach((n) => reveal.observe(n));
// the closing line plays again every time you reach it
new IntersectionObserver(([e]) => e.target.classList.toggle("in", e.isIntersecting), { threshold: 0.4 })
  .observe($("#contact h2"));

function render() {
  document.documentElement.lang = lang;
  document.title = `${t(CONTENT.name)} — Portfolio`;
  $$("[data-text]").forEach((n) => { n.textContent = t(lookup(n.dataset.text)); });
  splitGreeting($("#intro h1"), t(CONTENT.name));
  splitGreeting($("#contact h2"), "");
  splitGreeting($("#skills .next-link span"), "");
  splitGreeting($(".hint"), "");

  $("#lang").textContent = lang === "ko" ? "EN" : "한";
  $("#prev").textContent = `← ${t(CONTENT.ui.prev)}`;
  $("#next").textContent = `${t(CONTENT.ui.next)} →`;
  $("#close").textContent = `${t(CONTENT.labels.close)} ✕`;
  $("#email").textContent = CONTENT.email;
  $("#phone").textContent = CONTENT.phone;
  $("#phone").hidden = !CONTENT.phone;
  $("#credits").replaceChildren(...CONTENT.credits.map((c) => el("li", { textContent: c })));
  $("#marquee").textContent = `${CONTENT.marquee.join(" ✦ ")} ✦ `.repeat(4);

  buildSpace();
  renderFilters();
  renderList();
  renderStory();
  renderAbout();
}

$("#lang").onclick = () => {
  lang = lang === "ko" ? "en" : "ko";
  localStorage.setItem("lang", lang);
  render();
};

function tick() {
  $("#clock").textContent = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul", hour: "numeric", minute: "2-digit",
  }).format(new Date());
}
tick();
setInterval(tick, 15000);

render();
requestAnimationFrame(frame);

// loading screen: count to 100, then slide away
// Always start at the intro, even after a refresh or a link ending in #something.
history.scrollRestoration = "manual";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
scrollTo({ top: 0, behavior: "instant" });
const blocks = Array.from({ length: 28 }, () => el("i"));
$("#bar").append(...blocks);
// don't show the page until its fonts have arrived, or the letters change shape mid-animation
let fontsReady = false;
const sample = "안녕하세요 박예서입니다 SKILL WORKS";
Promise.race([
  Promise.allSettled(["DosStory", "Cafe24ProUp", "Recorder", "Kkakdugi", "SCoreDream"]
    .map((family) => document.fonts.load(`1em ${family}`, sample))),
  new Promise((r) => setTimeout(r, 8000)), // very slow connection: carry on anyway
]).then(() => { fontsReady = true; });

// the two names take turns: shared letters slide to their new places,
// the others scatter away while new ones fly in
function recombine(name) {
  const box = $(".wordmark");
  const current = [...box.children].filter((s) => !s.dataset.leaving);
  const before = new Map(current.map((s) => [s, s.getBoundingClientRect()]));
  const spare = [...current];
  const next = [...name].map((letter) => {
    const text = letter === " " ? "\u00a0" : letter;
    const found = spare.findIndex((s) => s.textContent === text);
    return found >= 0 ? spare.splice(found, 1)[0] : el("span", { textContent: text });
  });
  spare.forEach((s) => { s.dataset.leaving = "yes"; s.style.position = "absolute"; });
  box.replaceChildren(...next, ...spare);
  const frame = box.getBoundingClientRect();
  const away = (i) => `translate(${(noise(i, 3) - 0.5) * 90}px, ${(i % 2 ? 1 : -1) * (40 + noise(i, 5) * 40)}px) rotate(${(noise(i, 7) - 0.5) * 120}deg) scale(.4)`;

  spare.forEach((s, i) => {
    const from = before.get(s);
    s.style.left = `${from.left - frame.left}px`;
    s.style.top = `${from.top - frame.top}px`;
    s.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: away(i) }],
      { duration: 420, easing: "ease-in", fill: "forwards" }).onfinish = () => s.remove();
  });
  next.forEach((s, i) => {
    const from = before.get(s);
    if (from) { // a letter both names share: travels there in a little arc
      const dx = from.left - s.getBoundingClientRect().left;
      s.animate([
        { transform: `translate(${dx}px, 0)` },
        { transform: `translate(${dx / 2}px, ${i % 2 ? -30 : 30}px)` },
        { transform: "none" },
      ], { duration: 620, easing: "ease-in-out" });
    } else {
      s.animate([{ opacity: 0, transform: away(i + 11) }, { opacity: 1, transform: "none" }],
        { duration: 520, delay: 110 + i * 28, easing: "cubic-bezier(.2, 1.3, .4, 1)", fill: "backwards" });
    }
  });
}
const names = ["Yessi", "Yeseo Park"];
let turn = 0;
const swapping = setInterval(() => recombine(names[++turn % names.length]), 950);

const started = performance.now();
const loading = setInterval(() => {
  // the bar waits just before the end while fonts are still loading
  const p = Math.min(fontsReady ? 100 : 90, Math.round((performance.now() - started) / (reduced ? 1 : 29)));
  blocks.forEach((block, i) => block.classList.toggle("on", p >= ((i + 1) / blocks.length) * 100));
  if (p === 100) {
    clearInterval(loading);
    clearInterval(swapping);
    $("#loader").classList.add("done");
    setTimeout(buildPhoto, 300);
    setTimeout(() => document.documentElement.classList.add("ready"), 350);
    // unlock scrolling once the screen has finished sliding away
    setTimeout(() => document.documentElement.classList.remove("loading"), reduced ? 0 : 800);
  }
}, 30);
