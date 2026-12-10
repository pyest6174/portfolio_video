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
const meta = (work) => [t(CONTENT.categories[work.category]), work.year].filter(Boolean).join(" · ");
const visible = () => CONTENT.works.filter((w) => filter === "all" || w.category === filter);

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
      el("img", { src: thumb(work), alt: "", draggable: false }));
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
  const shown = cards.filter((c) => filter === "all" || c.work.category === filter);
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
  $("#list").replaceChildren(...visible().map((work) => {
    const button = el("button", { type: "button", onclick: () => open(work) },
      el("strong", { textContent: t(work.title) }),
      el("span", {},
        el("div", { textContent: meta(work) }),
        el("div", { textContent: work.badge ? `★ ${t(work.badge)}` : t(work.role) })));
    hoverable(button, work, true);
    return el("li", {}, button);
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
      work.badge && el("span", { className: "note", textContent: `★ ${t(work.badge)}` })));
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
      onclick: () => showTrait(i),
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
      el("ul", {}, ...group.items[lang].map((s) => el("li", { textContent: s }))))));
}

function showTrait(index) {
  trait = index;
  $$("#tabs button").forEach((b, i) => b.setAttribute("aria-selected", i === index));
  const text = $("#about-text");
  text.replaceChildren(...sentences(CONTENT.about.text[lang][index]));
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
  addEventListener("scroll", () => {
    intro.style.setProperty("--sy", Math.min(1, scrollY / innerHeight));
  }, { passive: true });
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

/* ───── header colour follows the section underneath ───── */
function paintHeader() {
  const under = $$("main > section").find((s) => {
    const box = s.getBoundingClientRect();
    return box.top <= 40 && box.bottom > 40;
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

function render() {
  document.documentElement.lang = lang;
  document.title = `${t(CONTENT.name)} — Portfolio`;
  $$("[data-text]").forEach((n) => { n.textContent = t(lookup(n.dataset.text)); });
  splitGreeting($("#intro h1"), t(CONTENT.name));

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
// Always start at the intro, even after a refresh.
history.scrollRestoration = "manual";
if (!location.hash) scrollTo({ top: 0, behavior: "instant" });
const started = performance.now();
const loading = setInterval(() => {
  const p = Math.min(100, Math.round((performance.now() - started) / (reduced ? 1 : 13)));
  $("#percent").textContent = p;
  if (p === 100) {
    clearInterval(loading);
    $("#loader").classList.add("done");
    // unlock scrolling once the screen has finished sliding away
    setTimeout(() => document.documentElement.classList.remove("loading"), reduced ? 0 : 800);
  }
}, 30);
