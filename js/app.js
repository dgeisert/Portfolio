(function () {
  const D = window.PORTFOLIO || { projects: [], recognition: [] };
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ext = (u) => /^https?:/.test(u || "");
  const tgt = (u) => (ext(u) ? ' target="_blank" rel="noopener"' : "");
  const arrow = (u) => (ext(u) ? '<span aria-hidden="true">↗</span>' : "");
  const KIND = { game: "Game", pro: "Professional work", product: "AI product", film: "AI film" };
  const bySlug = (s) => D.projects.find((p) => p.slug === s);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- what the home page shows, in order (slugs from js/data.js) ----------
  const HOME = {
    products: ["story-machine-ai", "play-machine", "another-like-that"],
    meta: ["object-locking-ai", "orion-ar-glasses", "colocation-systems"],
    filmLead: "speakeasy-revenge",
    films: ["lost-connection", "live-again", "metaverse-dance"],
    games: ["kitty-kingdom", "london-overgrown", "starry-meows", "severed-heads-united-hearts", "hexagon-tactics", "cursor-party"],
  };
  // home-page blurbs for the evals section: what each game shows about bots, agents and testing.
  // The case-study pages keep the blurb from js/data.js.
  const NOTES = {
    "kitty-kingdom": "A roguelite tower defence balanced by a headless autoplayer. It plays all 18 lands, scores every night and nudges the waves towards a difficulty curve I set.",
    "london-overgrown": "An open-world RPG of real central London, built in 5 days. A story bot plays hundreds of random runs to prove every ending can be reached.",
    "starry-meows": "A painted 3D platformer where bots walk every course and camera tests report numbers: frames with the cat hidden fell from 5.5% to 0%.",
    "severed-heads-united-hearts": "LLM courtiers with memory, JSON actions and a forced-choice vote. The model does the talking; code decides the outcome.",
    "hexagon-tactics": "Live generation inside a tactics game: a chained text-to-image pipeline with provider fallback, caching and one wave generated ahead.",
  };
  // reading order for the previous / next links on case-study pages
  const ORDER = HOME.products.concat(HOME.games, HOME.meta, ["jamference", "flicksync", "ninja-legends"]);
  // the hero graph: branch labels, each wired to one or two sketches. x and y are % of the graph area.
  const HERO = [
    { label: "Agents", href: "#products", x: 24, y: 10, kids: [
      { slug: "story-machine-ai", title: "Story Machine AI", note: "a Director running a crew of agents", x: 47, y: 0 },
      { slug: "play-machine", title: "The Play Machine", note: "prompt to playable game, self-repairing", x: 75, y: 10 } ] },
    { label: "AI at Meta", href: "#meta", x: 28, y: 38, kids: [
      { slug: "object-locking-ai", title: "Object locking AI", note: "vision model to anchors to LLM", x: 47, y: 29 } ] },
    { label: "Recommender", href: "#products", x: 26, y: 58, kids: [
      { slug: "another-like-that", title: "Another Like That", note: "live in 3 weeks, evaluated offline", x: 75, y: 47 } ] },
    { label: "Evals", href: "#evals", x: 22, y: 82, kids: [
      { slug: "kitty-kingdom", title: "Kitty Kingdom", note: "a bot plays all 18 lands", x: 47, y: 66 },
      { slug: "london-overgrown", title: "London Overgrown", note: "bots prove every ending", x: 75, y: 75 } ] },
  ];

  // ---------- building blocks ----------
  function art(p, cls) {
    return `<div class="art ${cls || ""}" aria-hidden="true"><span>${esc(p.title)}</span></div>`;
  }
  const thumbSrc = (p) => (p.video ? `https://i.ytimg.com/vi/${p.video}/hqdefault.jpg` : p.image);
  function media(p, cls, sketch) {
    if (p.video && !sketch) return `<button class="yt ${cls || ""}" type="button" data-id="${p.video}" aria-label="Play video: ${esc(p.title)}"><img loading="lazy" src="${thumbSrc(p)}" alt=""><span class="play" aria-hidden="true">▶</span></button>`;
    if (!thumbSrc(p)) return art(p, cls);
    return `<div class="img ${sketch ? "sketch" : ""} ${cls || ""}"><img loading="lazy" src="${thumbSrc(p)}" ${p.fallback ? `data-fallback="${p.fallback}"` : ""} data-title="${esc(p.title)}" alt=""></div>`;
  }
  const tags = (p, n) => (p.tags || []).slice(0, n || 99).map((t) => `<li class="tag">${esc(t)}</li>`).join("");
  const href = (p) => (p.body ? `project.html?p=${p.slug}` : p.links && p.links[0] ? p.links[0].url : "");
  const pill = (p) => (p.status ? `<span class="status">${esc(p.status)}</span>` : p.award ? `<span class="award">${esc(p.award)}</span>` : "");
  const goLabel = (p, h) => (p.body ? "Read the case study" : p.kind === "game" ? "Play it" : "Visit") + " " + arrow(h);
  const facts = (p) => [["Year", p.year], ["Where", p.company], ["Role", p.role], ["Team", p.team], ["Timeline", p.timeline], ["Outcome", p.outcome]]
    .filter((r) => r[1]).map((r) => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join("");

  function card(p, withCo, note) {
    const h = href(p), blurb = note || p.blurb;
    const meta = `<span class="meta">${withCo && p.company ? esc(p.company) + ", " : ""}${esc(p.year)}</span>`;
    if (p.kind === "film") {
      return `<article class="card film node">${media(p)}<div class="body"><div class="badges">${meta}${pill(p)}</div><h3>${esc(p.title)}</h3><p>${esc(p.blurb)}</p></div></article>`;
    }
    const inner = `${media(p, "", true)}<div class="body">
      <div class="badges">${meta}${pill(p)}</div>
      <h3>${esc(p.title)}</h3><p>${esc(blurb)}</p>
      <ul class="tags" aria-label="Tags">${tags(p, 3)}</ul>
      ${h ? `<span class="go">${goLabel(p, h)}</span>` : ""}</div>`;
    return h ? `<a class="card node" href="${h}"${tgt(h)}>${inner}</a>` : `<article class="card node">${inner}</article>`;
  }
  const fill = (sel, slugs, fn) => { const el = $(sel); if (el) el.innerHTML = slugs.map(bySlug).filter(Boolean).map(fn).join(""); };

  // the filter that makes straight CSS borders look drawn by hand
  document.body.insertAdjacentHTML("afterbegin", '<svg class="defs" aria-hidden="true"><filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".014" numOctaves="1" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');

  // ---------- home ----------
  if ($("#protos")) {
    fill("#protos", HOME.products, (p) => card(p, true));
    fill("#meta-work", HOME.meta, (p) => card(p));
    fill("#film-lead", [HOME.filmLead], (p) => card(p));
    fill("#film", HOME.films, (p) => card(p));
    fill("#ai-games", HOME.games, (p) => card(p, false, NOTES[p.slug]));
    const rec = $("#recognition");
    if (rec) rec.innerHTML = D.recognition.map((r) => {
      const inner = `<b>${esc(r.title)}</b><span class="by">${esc(r.by)}</span><span class="note">${esc(r.note)}</span>`;
      return `<li>${r.link ? `<a href="${r.link}"${tgt(r.link)}>${inner}<span class="arr" aria-hidden="true">${ext(r.link) ? "↗" : "→"}</span></a>` : `<div>${inner}</div>`}</li>`;
    }).join("");
    const yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();
  }

  // ---------- hero graph markup ----------
  const hero = $("#hero-graph");
  if (hero) {
    let i = 0;
    let html = `<div class="gnode root" data-id="me" style="--x:0%;--y:38%;--i:${i++}"><img src="assets/img/profile.jpg" data-fallback="https://dgeisert-portfolio.lovable.app/assets/profile-DqMNnW2W.jpeg" alt="Portrait of David Geisert" width="108" height="108" draggable="false"><span>that’s me</span></div>`;
    HERO.forEach((b, bi) => {
      html += `<a class="gnode pill" data-id="b${bi}" data-from="me" href="${b.href}" style="--x:${b.x}%;--y:${b.y}%;--i:${i++}" draggable="false">${esc(b.label)}</a>`;
      b.kids.forEach((k) => {
        const p = bySlug(k.slug) || {};
        html += `<a class="gnode thumb node" data-id="${k.slug}" data-from="b${bi}" href="${k.href || href(p)}" style="--x:${k.x}%;--y:${k.y}%;--i:${i++}" draggable="false">${media(p, "", true)}<b>${esc(k.title)}</b><i>${esc(k.note)}</i></a>`;
      });
    });
    hero.innerHTML = html;
    $$("img", hero).forEach((im) => { im.loading = "eager"; im.draggable = false; });
  }

  // ---------- project page ----------
  if ($("#project")) {
    const slug = new URLSearchParams(location.search).get("p");
    const p = bySlug(slug);
    const el = $("#project");
    if (!p) {
      el.innerHTML = `<p class="eyebrow">Not found</p><h1>That project doesn’t exist.</h1><div class="cta"><a class="btn" href="./">Back to the portfolio</a></div>`;
    } else {
      document.title = `${p.title} · David Geisert`;
      const sec = p.kind === "game" ? ["evals", "environments and evals"] : p.slug === "jamference" ? ["jamference", "Jamference"] : p.kind === "film" ? ["video", "films"] : /^Meta/.test(p.company || "") ? ["meta", "Meta work"] : p.kind === "product" ? ["products", "products"] : ["about", "work"];
      const links = (p.links || []).map((l, i) => `<a class="btn ${i ? "ghost" : ""}" href="${l.url}"${tgt(l.url)}>${esc(l.label)} ${arrow(l.url)}</a>`).join("");
      const rank = (x) => { const i = ORDER.indexOf(x.slug); return i < 0 ? 100 + D.projects.indexOf(x) : i; };
      const order = D.projects.filter((x) => x.body).sort((a, b) => rank(a) - rank(b));
      const i = order.indexOf(p), prev = order[i - 1], next = order[i + 1];
      el.innerHTML = `
        <a class="back" href="./#${sec[0]}">← All ${sec[1]}</a>
        <header class="proj-head">
          <p class="eyebrow">${KIND[p.kind]}${p.company ? ", " + esc(p.company) : ""}, ${esc(p.year)}</p>
          <h1>${esc(p.title)}</h1>
          <p class="sub">${esc(p.blurb)}</p>
          ${p.status || p.award ? `<div class="badges">${pill(p)}</div>` : ""}
        </header>
        ${media(p, "hero-media")}
        <div class="proj-grid">
          <article class="prose">${p.body || ""}</article>
          <aside class="proj-facts node" aria-label="Project facts">
            <dl class="facts">${facts(p)}</dl>
            ${p.tags && p.tags.length ? `<ul class="tags" aria-label="Tags">${tags(p)}</ul>` : ""}
            ${links ? `<div class="cta stack">${links}</div>` : ""}
          </aside>
        </div>
        <nav class="pager" aria-label="More projects" data-graph data-wire="chain">
          ${prev ? `<a class="prev node" href="project.html?p=${prev.slug}"><small>← Previous</small><b>${esc(prev.title)}</b></a>` : "<span></span>"}
          ${next ? `<a class="next node" href="project.html?p=${next.slug}"><small>Next →</small><b>${esc(next.title)}</b></a>` : "<span></span>"}
        </nav>`;
    }
  }

  // ---------- images: try fallback, then a placeholder tile ----------
  function broken(img) {
    if (img.dataset.fallback && img.src !== img.dataset.fallback) { img.src = img.dataset.fallback; return; }
    const box = img.closest(".img, .yt");
    if (box && box.classList.contains("img")) box.outerHTML = art({ title: img.dataset.title || "" }, box.className.replace(/\b(img|sketch)\b/g, "").trim());
  }
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG") broken(e.target); }, true);
  $$("img").forEach((img) => { if (img.complete && !img.naturalWidth && img.src) broken(img); });

  // ---------- wires: hand-drawn connections between nodes ----------
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const noise = (seed, t) => Math.sin(seed * 12.9 + t * 5.1) * 0.6 + Math.sin(seed * 7.3 + t * 11.7) * 0.4; // smooth, repeatable wobble

  function makeGraph(scope, opts) {
    opts = opts || {};
    const svg = svgEl("svg", { class: "wires", "aria-hidden": "true" });
    scope.prepend(svg);
    let edges = [];
    const clear = () => { edges.forEach((e) => e.g.remove()); edges = []; };
    function add(from, to, stacked) {
      const g = svgEl("g", { class: "wire" }, svg);
      const e = { from, to, stacked, g, seed: edges.length + 1 + (opts.seed || 0), pts: [],
        a: svgEl("path", { pathLength: 1 }, g), b: svgEl("path", { pathLength: 1 }, g),
        c1: svgEl("circle", { r: 4 }, g), c2: svgEl("circle", { r: 4 }, g) };
      if (opts.pulse && !still) e.pulse = svgEl("circle", { r: 3.2, class: "pulse" }, g);
      edges.push(e);
      return e;
    }
    // pick the two facing sides, then a curved, slightly wobbly line between them
    function route(e, box) {
      const A = e.from.getBoundingClientRect(), B = e.to.getBoundingClientRect();
      const ax = A.left + A.width / 2 - box.left, ay = A.top + A.height / 2 - box.top;
      const bx = B.left + B.width / 2 - box.left, by = B.top + B.height / 2 - box.top;
      let p0, p3, c1, c2;
      if (!e.stacked && (B.left > A.right - 4 || B.right < A.left + 4)) { // side by side
        const dir = B.left > A.right - 4 ? 1 : -1;
        p0 = [ax + dir * A.width / 2, ay]; p3 = [bx - dir * B.width / 2, by];
        const k = Math.max(16, Math.abs(p3[0] - p0[0]) * 0.5) * dir;
        c1 = [p0[0] + k, p0[1]]; c2 = [p3[0] - k, p3[1]];
      } else { // stacked
        const dir = by > ay ? 1 : -1;
        p0 = [ax, ay + dir * A.height / 2]; p3 = [bx, by - dir * B.height / 2];
        const k = Math.max(14, Math.abs(p3[1] - p0[1]) * 0.5) * dir;
        c1 = [p0[0], p0[1] + k]; c2 = [p3[0], p3[1] - k];
      }
      const len = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]), n = Math.max(6, Math.min(28, Math.round(len / 14)));
      const amp = Math.min(3.2, len * 0.03);
      const line = (seed) => {
        const pts = [];
        for (let i = 0; i <= n; i++) {
          const t = i / n, u = 1 - t;
          let x = u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0];
          let y = u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1];
          const w = Math.sin(Math.PI * t) * amp;
          x += noise(seed, t) * w; y += noise(seed + 40, t) * w;
          pts.push([x, y]);
        }
        return pts;
      };
      const d = (pts) => { let s = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`; for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; s += `Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`; } const l = pts[pts.length - 1]; return s + `L${l[0].toFixed(1)} ${l[1].toFixed(1)}`; };
      e.pts = line(e.seed);
      e.a.setAttribute("d", d(e.pts)); e.b.setAttribute("d", d(line(e.seed + 17)));
      e.c1.setAttribute("cx", p0[0]); e.c1.setAttribute("cy", p0[1]); e.c2.setAttribute("cx", p3[0]); e.c2.setAttribute("cy", p3[1]);
    }
    function layout() { const box = scope.getBoundingClientRect(); edges.forEach((e) => route(e, box)); }
    function pulse(time) {
      edges.forEach((e, i) => {
        if (!e.pulse || !e.pts.length) return;
        const t = ((time / 3800 + i * 0.37) % 1) * (e.pts.length - 1), k = Math.floor(t), f = t - k, p = e.pts[k], q = e.pts[Math.min(k + 1, e.pts.length - 1)];
        e.pulse.setAttribute("cx", p[0] + (q[0] - p[0]) * f); e.pulse.setAttribute("cy", p[1] + (q[1] - p[1]) * f);
      });
    }
    const show = (e, delay) => setTimeout(() => e.g.classList.add("on"), delay || 0);
    return { add, clear, layout, pulse, show, get edges() { return edges; } };
  }

  // wires appear as the node they lead to scrolls into view
  const reveal = "IntersectionObserver" in window && !still ? new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) { en.target._seen = true; (en.target._wires || []).forEach((w) => w.g.classList.add("on")); reveal.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -12% 0px" }) : null;
  function watch(e) { if (!reveal || e.to._seen) { e.g.classList.add("on"); return; } (e.to._wires = e.to._wires || []).push(e); reveal.observe(e.to); }

  // rows of a wrapped grid, by vertical position
  const rowsOf = (nodes) => { const rows = []; nodes.forEach((n) => { const top = Math.round(n.getBoundingClientRect().top); const r = rows.find((x) => Math.abs(x.top - top) < 12); r ? r.items.push(n) : rows.push({ top, items: [n] }); }); return rows.map((r) => r.items); };

  const graphs = [];
  $$("[data-graph][data-wire]").forEach((scope, si) => {
    const g = makeGraph(scope, { seed: si * 9 });
    const build = () => {
      g.clear();
      const nodes = $$(".node", scope).filter((n) => n.offsetParent);
      nodes.forEach((n) => (n._wires = []));
      if (scope.dataset.wire === "chain") nodes.slice(1).forEach((n, i) => watch(g.add(nodes[i], n)));
      else { // grid: the section heading feeds the first card, the first row is chained, then each card feeds the one below
        const hub = $("[data-hub]", scope), rows = rowsOf(nodes);
        rows.forEach((row, r) => row.forEach((n, c) => {
          if (r) watch(g.add(rows[r - 1][Math.min(c, rows[r - 1].length - 1)], n, true));
          else if (c) watch(g.add(row[c - 1], n));
          else if (hub) watch(g.add(hub, n, true));
        }));
      }
      g.layout();
    };
    build();
    graphs.push({ g, build, scope });
  });

  // hero: a tree on wide screens that drifts and can be dragged; a simple stack on small ones
  if (hero) {
    const g = makeGraph(hero, { pulse: true, seed: 50 });
    const nodes = $$(".gnode", hero), byId = (id) => nodes.find((n) => n.dataset.id === id);
    const wide = window.matchMedia("(min-width: 981px)");
    const state = new Map(nodes.map((n, i) => [n, { dx: 0, dy: 0, ph: i * 1.7 }]));
    const build = () => {
      g.clear();
      if (wide.matches) nodes.forEach((n) => { if (n.dataset.from) g.add(byId(n.dataset.from), n); });
      else { const vis = nodes.filter((n) => n.offsetParent), rows = rowsOf(vis); rows.forEach((row, r) => row.forEach((n, c) => { if (r) g.add(rows[r - 1][Math.min(c, rows[r - 1].length - 1)], n); })); nodes.forEach((n) => (n.style.translate = "")); }
      g.layout();
      g.edges.forEach((e, i) => g.show(e, still ? 0 : 350 + i * 110));
    };
    build(); hero.classList.add("ready");
    wide.addEventListener("change", build);
    graphs.push({ g, build: () => g.layout(), scope: hero });

    // drag (a small move still counts as a click)
    let drag = null;
    hero.addEventListener("pointerdown", (ev) => {
      const n = ev.target.closest(".gnode"); if (!n || !wide.matches || ev.button) return;
      const s = state.get(n); drag = { n, s, x: ev.clientX - s.dx, y: ev.clientY - s.dy, moved: false };
    });
    window.addEventListener("pointermove", (ev) => {
      if (!drag) return;
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx - drag.s.dx, dy - drag.s.dy) < 5) return;
      drag.moved = true; drag.n.classList.add("dragging"); drag.s.dx = dx; drag.s.dy = dy;
      if (still) { drag.n.style.translate = `${dx}px ${dy}px`; g.layout(); }
    });
    window.addEventListener("pointerup", () => { if (!drag) return; const d = drag; drag = null; d.n.classList.remove("dragging"); if (d.moved) { d.n._dragged = true; setTimeout(() => (d.n._dragged = false), 0); } });
    hero.addEventListener("click", (ev) => { const n = ev.target.closest(".gnode"); if (n && n._dragged) ev.preventDefault(); });
    hero.addEventListener("dragstart", (ev) => ev.preventDefault());

    // gentle drift plus signal dots, only while the graph is on screen
    if (!still) {
      let visible = true;
      if ("IntersectionObserver" in window) new IntersectionObserver((en) => (visible = en[0].isIntersecting)).observe(hero);
      const tick = (time) => {
        if (visible && !document.hidden) {
          if (wide.matches) { state.forEach((s, n) => { const fx = n === (drag && drag.n) ? 0 : Math.sin(time / 2600 + s.ph) * 4, fy = n === (drag && drag.n) ? 0 : Math.cos(time / 3100 + s.ph * 1.3) * 5; n.style.translate = `${(s.dx + fx).toFixed(2)}px ${(s.dy + fy).toFixed(2)}px`; }); g.layout(); }
          g.pulse(time);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  // keep wires attached when the layout changes (resize, fonts and images arriving)
  let raf = 0;
  const relayout = (rebuild) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => graphs.forEach((x) => (rebuild ? x.build() : x.g.layout()))); };
  window.addEventListener("resize", () => relayout(true));
  window.addEventListener("load", () => relayout(true));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => relayout(true));
  if ("ResizeObserver" in window) { const ro = new ResizeObserver(() => relayout(false)); graphs.forEach((x) => ro.observe(x.scope)); }

  // ---------- image carousels in case-study bodies ----------
  $$(".carousel").forEach((c) => {
    const track = c.querySelector(".carousel-track"), slides = c.querySelectorAll(".slide");
    const prev = c.querySelector(".carousel-prev"), next = c.querySelector(".carousel-next"), count = c.querySelector(".carousel-count");
    const index = () => Math.round(track.scrollLeft / (slides[0].offsetWidth + 12));
    const go = (i) => track.scrollTo({ left: slides[Math.max(0, Math.min(slides.length - 1, i))].offsetLeft - slides[0].offsetLeft, behavior: "smooth" });
    const update = () => { const i = index(); count.textContent = `${i + 1} / ${slides.length}`; prev.disabled = i === 0; next.disabled = i === slides.length - 1; };
    prev.addEventListener("click", () => go(index() - 1));
    next.addEventListener("click", () => go(index() + 1));
    track.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { e.preventDefault(); go(index() - 1); } if (e.key === "ArrowRight") { e.preventDefault(); go(index() + 1); } });
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    update();
  });

  // ---------- lightweight YouTube embeds ----------
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".yt");
    if (!b) return;
    b.outerHTML = `<div class="yt-frame ${b.classList.contains("hero-media") ? "hero-media" : ""}"><iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1" title="${esc(b.getAttribute("aria-label"))}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  });

  // ---------- copy email ----------
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-copy]");
    if (!b || !navigator.clipboard) return;
    navigator.clipboard.writeText(b.dataset.copy).then(() => {
      const t = b.textContent; b.textContent = "Copied";
      setTimeout(() => (b.textContent = t), 1600);
    });
  });

  // ---------- nav: scrolled state, mobile menu, current section ----------
  const nav = $(".nav");
  const onScroll = () => nav && nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const mb = $(".menu-btn");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    if (mb) { mb.setAttribute("aria-expanded", open); mb.setAttribute("aria-label", open ? "Close menu" : "Open menu"); }
  };
  if (mb) mb.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); mb && mb.focus(); } });
  $$(".links a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  const navLinks = $$('.links a[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute("aria-current"));
        const a = map.get(en.target.id); if (a) a.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => io.observe(s));
  }
})();
