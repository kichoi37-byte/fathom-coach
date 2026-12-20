/* Fathom — app shell, step screens, state and export. No build step, no dependencies. */
(function () {
  "use strict";
  const FP = window.FP, Coach = window.Coach;
  const STORE = "fpcoach.v1";
  const $ = (sel, el = document) => el.querySelector(sel);
  const app = $("#app");

  /* ======================= State ======================= */
  const fresh = () => ({
    started: false, demo: false, stage: 0, visited: 0, id: Date.now(),
    profile: { name: "", role: "", area: "", stakes: "", stuck: "", shape: [], context: "" },
    problem: "", simple: "", goal: "",
    beliefs: [], whys: [""], whyRoot: null,
    unit: "hours / week", parts: [{ name: "", amount: "" }, { name: "", amount: "" }], current: "", minimum: "",
    system: { pattern: "", structure: "", mindset: "", reinforcing: "", balancing: "", leverage: "" },
    players: { list: [{ name: "", wants: "", move: "" }, { name: "", wants: "", move: "" }], repeated: "", sum: "", equilibrium: "", batna: "", change: "" },
    options: ["", "", ""], chosen: null,
    keyBelief: "", stress: {}, verdict: "",
    test: { what: "", how: "", when: "", success: "", fail: "" },
    coach: {}, ver: 2,
  });

  const MINE = STORE + ".mine"; // the user's own session, parked while they look at Priya's example
  let state = load() || fresh();
  function load(key = STORE) {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      if (!s || !s.profile) return null;
      const f = fresh();
      if (!s.ver) { // sessions saved before the systems and players steps were added
        const at = (i) => Math.max(0, FP.STAGES.findIndex((x) => x.key === FP.OLD_KEYS[i]));
        s.stage = at(s.stage || 0); s.visited = at(s.visited || 0); s.ver = 2;
      }
      for (const k of ["profile", "system", "players", "test", "stress"]) s[k] = Object.assign({}, f[k], s[k]);
      return Object.assign(f, s);
    } catch { return null; }
  }
  let saveT;
  function writeNow() {
    clearTimeout(saveT); saveT = null;
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch { return; }
    const f = $("#savedFlag");
    if (f) { f.classList.add("show"); clearTimeout(writeNow.t); writeNow.t = setTimeout(() => f.classList.remove("show"), 1400); }
  }
  function save() { clearTimeout(saveT); saveT = setTimeout(writeNow, 150); }
  // Never lose the last keystrokes when the tab closes
  window.addEventListener("pagehide", () => { if (saveT) writeNow(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && saveT) writeNow(); });
  const hasContent = (s) => !!(s && (s.problem || (s.beliefs && s.beliefs.length)));

  function getPath(obj, path) { return path.split(".").reduce((o, k) => (o == null ? o : o[k]), obj); }
  function setPath(obj, path, val) {
    const ks = path.split("."); let o = obj;
    for (let i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; }
    o[ks[ks.length - 1]] = val;
  }
  const uid = () => Math.random().toString(36).slice(2, 9);

  /* ======================= AI settings ======================= */
  const ai = {
    get key() { return localStorage.getItem("fpcoach.key") || sessionStorage.getItem("fpcoach.key") || ""; },
    get model() { return localStorage.getItem("fpcoach.model") || "claude-opus-5-5"; },
    get on() { return !!this.key; },
  };
  function updatePill() {
    $("#aiPill").classList.toggle("on", ai.on);
    $("#aiPillLabel").textContent = ai.on ? `AI coach: ${ai.model.replace("claude-", "").replace(/-(\d)-(\d)$/, " $1.$2").replace(/^./, (c) => c.toUpperCase())}` : "AI coach: off";
  }

  /* ======================= Utils ======================= */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2400);
  }
  function inlineMd(s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, "$1<em>$2</em>");
  }
  function md(text, opts = {}) {
    const out = []; let list = false; let para = [];
    const flushP = () => { if (para.length) { out.push(`<p>${inlineMd(para.join(" "))}</p>`); para = []; } };
    const closeL = () => { if (list) { out.push("</ul>"); list = false; } };
    for (const raw of String(text || "").split("\n")) {
      const line = raw.trim();
      let m;
      if (!line) { flushP(); closeL(); continue; }
      if ((m = line.match(/^\+\s+(.*)/)) || (m = line.match(/^try:\s*(.*)/i))) {
        flushP(); closeL();
        const isTry = /^try:/i.test(line);
        const btn = opts.actions ? `<button class="sugg-btn" data-action="use-sugg" data-type="${isTry ? "try" : "plus"}" data-text="${esc(m[1].replace(/\*\*/g, ""))}">${isTry ? "Use this" : "Add"}</button>` : "";
        out.push(`<div class="sugg ${isTry ? "try" : ""}">${isTry ? '<span class="sugg-tag">Try</span>' : ""}<span class="sugg-text">${inlineMd(m[1])}</span>${btn}</div>`);
        continue;
      }
      if ((m = line.match(/^#{2,4}\s+(.*)/))) { flushP(); closeL(); out.push(`<h4>${inlineMd(m[1])}</h4>`); continue; }
      if ((m = line.match(/^[-*•]\s+(.*)/)) || (m = line.match(/^\d+[.)]\s+(.*)/))) {
        flushP(); if (!list) { out.push("<ul>"); list = true; } out.push(`<li>${inlineMd(m[1])}</li>`); continue;
      }
      closeL(); para.push(line);
    }
    flushP(); closeL();
    return out.join("");
  }

  /* ======================= Top-level render ======================= */
  function render(enter = false) {
    updatePill();
    if (!state.started) { renderWelcome(); $("#rail").hidden = true; return; }
    $("#rail").hidden = false;
    renderRail();
    renderStage(enter);
  }

  function renderWelcome() {
    const saved = load();
    const mine = saved && saved.demo ? load(MINE) : saved;
    const hasSaved = hasContent(mine);
    const pct = hasSaved ? Math.round((mine.stage / (FP.STAGES.length - 1)) * 100) : 0;
    app.innerHTML = `
    <section class="hero enter">
      <div class="hero-copy">
        <p class="eyebrow">A 15-minute problem-solving coach</p>
        <h1>See to the bottom<br/><em>of any problem.</em></h1>
        <p class="lede">Stuck on something that matters? Fathom walks you through it one short question at a time: <b>dig down</b> to what's actually true, <b>zoom out</b> to what keeps it going, and <b>read the other players</b>. You finish with a one-page plan and a small test you can run this week.</p>
        ${hasSaved ? `
        <div class="resume-card">
          <div class="resume-info">
            <small>Pick up where you left off</small>
            <b>${esc(trunc(mine.problem || "Your problem", 70))}</b>
            <span class="resume-bar" aria-hidden="true"><span style="width:${Math.max(4, pct)}%"></span></span>
            <span class="resume-step">Step ${mine.stage + 1} of ${FP.STAGES.length} · ${esc(FP.STAGES[mine.stage].short)}</span>
          </div>
          <button class="btn primary lg" data-action="${saved.demo ? "exit-demo" : "resume"}">Continue →</button>
        </div>
        <div class="hero-cta">
          <button class="btn ghost" data-action="start-new">Start a new problem</button>
          <button class="btn link" data-action="${saved.demo ? "resume" : "demo"}">${saved.demo ? "or keep exploring Priya's example →" : "or see Priya's worked example →"}</button>
        </div>`
        : `<div class="hero-cta">
          <button class="btn primary lg" data-action="${saved && saved.demo ? "exit-demo" : "start-new"}">Start with my problem →</button>
          <button class="btn link" data-action="${saved && saved.demo ? "resume" : "demo"}">or see a worked example first</button>
        </div>`}
        <ul class="hero-meta">
          <li><b>~15</b> minutes</li><li>No sign-up</li><li>Saves as you go</li><li>Private: stays in your browser</li>
        </ul>
      </div>
      <figure class="hero-fig" aria-label="Copying goes straight from problem to answer; reasoning dips down to the facts first.">
        ${svgCopyVsReason()}
        <figcaption>Copying jumps straight to an answer. Reasoning goes down to the facts first.</figcaption>
      </figure>
    </section>
    <section class="lenses">
      <h2>Three lenses, one plan</h2>
      <div class="lens-grid">
        ${FP.LENSES.map((l) => `<div class="lens lens-${l.k}">${svgLens(l.k)}<span class="lens-verb">${esc(l.verb)}</span><h3>${esc(l.name)}</h3><p>${esc(l.line)}</p></div>`).join("")}
      </div>
      <p class="lens-foot">An original method that combines three well-established fields. <button class="foot-link" data-action="sources">See the sources it builds on →</button></p>
    </section>
    <section class="when">
      <h2>When it's worth it</h2>
      <div class="when-grid">
        <div><span class="num">01</span><h3>You're stuck</h3><p>The usual answers have stopped working, or the problem keeps coming back.</p></div>
        <div><span class="num">02</span><h3>It's big</h3><p>The decision is large, hard to undo, or other people's choices shape it.</p></div>
        <div><span class="num">03</span><h3>Nobody knows why</h3><p>Everyone does it the same way, but no one can say why.</p></div>
      </div>
      <p class="when-foot">For small everyday choices, copying is fine. There's no need to reason from the ground up about how to boil an egg.</p>
    </section>
    <section class="journey">
      ${FP.PHASES.map((ph, i) => `<div class="j-phase"><span class="j-i">${i + 1}</span><b>${ph.label}</b><small>${FP.STAGES.filter((s) => s.phase === ph.key).map((s) => s.short).join(" · ")}</small></div>`).join("")}
    </section>`;
  }

  function renderRail() {
    const rail = $("#rail");
    const b = state.beliefs || [];
    const found = b.filter((x) => x.kind === "assumption" || x.kind === "inherited").length;
    const st = FP.STAGES[state.stage];
    const left = minutesLeft();
    rail.innerHTML = `
      <div class="rail-inner">
        <div class="rail-where" aria-live="polite">
          <b>Step ${state.stage + 1}<span> of ${FP.STAGES.length}</span></b>
          <small>${left ? `~${left} min left` : "Last step"}</small>
        </div>
        <div class="rail-phases">
        ${FP.PHASES.map((ph) => `
          <div class="rail-phase ${st.phase === ph.key ? "active" : ""}">
            <span class="rail-label">${ph.label}</span>
            <div class="rail-steps">
              ${FP.STAGES.map((s, i) => s.phase !== ph.key ? "" : `<button class="rail-step ${i === state.stage ? "current" : ""} ${i <= state.visited ? "done" : ""}" data-action="goto" data-i="${i}" ${i > state.visited ? "disabled" : ""} title="${esc(s.kicker)}" aria-label="${esc(s.kicker)}" ${i === state.stage ? 'aria-current="step"' : ""}><span></span></button>`).join("")}
            </div>
          </div>`).join("")}
        </div>
        <div class="rail-score" title="Assumptions you've uncovered so far"><b>${found}</b> assumption${found === 1 ? "" : "s"} uncovered</div>
        <span class="saved-flag" id="savedFlag" aria-hidden="true">✓ Saved</span>
      </div>
      <div class="rail-bar"><span style="width:${(state.stage / (FP.STAGES.length - 1)) * 100}%"></span></div>`;
  }

  /* ======================= Stage screens ======================= */
  // Which optional steps does this person's problem call for?
  const recommended = (s) => !s.optional || (s.lens !== "fp" && FP.lensesFor(state.profile).has(s.lens));
  function minutesLeft() {
    const rest = FP.STAGES.slice(state.stage, -1).filter(recommended).length;
    return rest ? Math.max(1, Math.round(rest * 1.3)) : 0;
  }

  // Remember what had focus so a re-render (chip click, add, delete) doesn't throw keyboard users back to the top
  function focusSelector(el) {
    if (!el || el === app || !app.contains(el)) return null;
    const q = (v) => CSS.escape(String(v));
    if (el.dataset.bind) return `[data-bind="${q(el.dataset.bind)}"]`;
    if (el.id) return `#${q(el.id)}`;
    const d = el.dataset;
    if (d.chip) return `[data-chip="${q(d.chip)}"][data-value="${q(d.value)}"]`;
    if (d.multi) return `[data-multi="${q(d.multi)}"][data-value="${q(d.value)}"]`;
    if (d.action) { let s = `[data-action="${q(d.action)}"]`; for (const k of ["id", "i", "kind"]) if (d[k] != null) s += `[data-${k}="${q(d[k])}"]`; return s; }
    return null;
  }

  let moreOpen = null, newBeliefId = null;
  function renderStage(enter = false) {
    const st = FP.STAGES[state.stage];
    const isLast = state.stage === FP.STAGES.length - 1;
    const sel = enter ? null : focusSelector(document.activeElement);
    const caret = sel && document.activeElement.selectionStart != null ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
    const hadTriage = !!app.querySelector(".triage");
    const body = SCREENS[st.key]({ hadTriage, enter });
    const phase = FP.PHASES.find((p) => p.key === st.phase);
    const rec = st.optional && recommended(st);
    app.innerHTML = `
    <section class="stage ${enter ? "enter" : ""} ${st.key === "blueprint" ? "wide" : ""}" data-stage="${st.key}">
      <div class="stage-main">
        ${state.demo ? `<div class="demo-bar"><span><b>You're looking at Priya's example.</b> Click through any step, or start on your own problem.</span><button class="btn small primary" data-action="exit-demo">Start my own →</button></div>` : ""}
        <p class="kicker">${esc(phase.label)} · Step ${state.stage + 1} of ${FP.STAGES.length}${st.optional ? (rec ? ' <span class="rec">recommended for you</span>' : ' <span class="opt">optional</span>') : ""}</p>
        <h1 class="stage-title">${esc(st.title)}</h1>
        ${st.optional && !rec ? `<div class="skip-note"><span>Your answers in step 1 suggest this step may not be needed for this problem. Do it if it's useful.</span><button class="btn small ghost" data-action="next">Skip this step →</button></div>` : ""}
        <div class="stage-body">${body}</div>
        ${st.key !== "blueprint" ? `<aside class="rule"><span class="rule-label">Rule of thumb</span><p>${esc(st.rule)}</p></aside>` : ""}
        <nav class="stage-nav">
          <button class="btn ghost" data-action="back">${state.stage === 0 ? "← Home" : "← Back"}</button>
          <span class="spacer"></span>
          ${st.optional && !isLast ? `<button class="btn link" data-action="next">Skip</button>` : ""}
          ${isLast ? "" : `<button class="btn primary" data-action="next">${nextLabel()} <kbd class="kbd-hint" aria-hidden="true">${/Mac|iP/.test(navigator.platform) ? "⌘" : "Ctrl"}↵</kbd></button>`}
        </nav>
      </div>
      <aside class="coach" aria-label="Coach">
        <div class="coach-card">
          <div class="coach-head">
            <span class="coach-avatar" aria-hidden="true"></span>
            <div><b>Your coach</b><small>${ai.on ? "Live AI · reads your answers" : "Guided tips · instant"}</small></div>
          </div>
          <div class="coach-guided" id="guided">${md(Coach.guided(st.key, state))}</div>
          <div class="coach-ai ${state.coach[st.key] ? "" : "empty"}" id="aiOut">${state.coach[st.key] ? md(state.coach[st.key], { actions: true }) : ""}</div>
          <div class="coach-actions">
            ${ai.on
              ? `<button class="btn coach-btn" data-action="ask" id="askBtn">${state.coach[st.key] ? "Ask again" : askLabel(st.key)}</button>`
              : `<button class="btn link small" data-action="settings">Turn on the live AI coach for personal feedback →</button>`}
          </div>
        </div>
        ${FP.STORIES[st.key] ? `<details class="story"><summary>See an example</summary><p>${FP.STORIES[st.key]}</p></details>` : ""}
      </aside>
    </section>`;
    afterRender(st.key);
    if (sel) {
      const el = app.querySelector(sel);
      if (el) { el.focus({ preventScroll: true }); if (caret && el.setSelectionRange) try { el.setSelectionRange(caret[0], caret[1]); } catch {} }
    }
    if (enter && st.key === "blueprint") celebrate();
    newBeliefId = null;
  }

  function celebrate() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div"); box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    const colors = ["#2b4bf2", "#7b5cff", "#0e8a5f", "#e0a100", "#d9363e"];
    for (let i = 0; i < 36; i++) {
      const c = document.createElement("i");
      c.style.cssText = `left:${50 + (Math.random() - 0.5) * 60}%;background:${colors[i % 5]};--dx:${(Math.random() - 0.5) * 520}px;--dy:${-160 - Math.random() * 260}px;--r:${Math.random() * 720 - 360}deg;animation-delay:${Math.random() * 120}ms`;
      box.appendChild(c);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 1800);
  }

  function nextLabel() {
    const n = FP.STAGES[state.stage + 1];
    return n ? `Next: ${n.short} →` : "Finish";
  }
  function askLabel(k) {
    return ({ you: "Get the coach's read", problem: "Sharpen my problem", goal: "Check my goal", beliefs: "Find my hidden beliefs",
      sort: "Challenge my sorting", why: "Help me dig deeper", minimum: "Find a smaller minimum", system: "Find the loop and the lever",
      players: "Read the game with me", rebuild: "Suggest three options",
      stress: "Stress-test it with me", test: "Tighten my test", blueprint: "Get the coach's final read" })[k] || "Ask the coach";
  }

  const chips = (path, items) => items.map((it) => {
    const v = typeof it === "string" ? it : it.v, label = typeof it === "string" ? it : it.label;
    const sub = typeof it === "string" ? "" : `<small>${esc(it.sub)}</small>`;
    return `<button type="button" class="chip ${sub ? "card" : ""} ${getPath(state, path) === v ? "on" : ""}" data-chip="${path}" data-value="${esc(v)}" aria-pressed="${getPath(state, path) === v}">${esc(label)}${sub}</button>`;
  }).join("");

  const multiChips = (path, items) => {
    const cur = getPath(state, path) || [];
    return items.map((it) => `<button type="button" class="chip ${cur.includes(it.v) ? "on" : ""}" data-multi="${path}" data-value="${esc(it.v)}" aria-pressed="${cur.includes(it.v)}">${esc(it.label)}</button>`).join("");
  };

  const field = (label, path, { rows = 2, ph = "", hint = "", type = "textarea", opt = false } = {}) => `
    <label class="field">
      <span>${label}${opt ? ' <i class="opt">optional</i>' : ""}</span>
      ${type === "textarea"
        ? `<textarea data-bind="${path}" rows="${rows}" placeholder="${esc(ph)}">${esc(getPath(state, path) || "")}</textarea>`
        : `<input type="${type}" data-bind="${path}" value="${esc(getPath(state, path) || "")}" placeholder="${esc(ph)}" />`}
      ${hint ? `<small class="hint">${hint}</small>` : ""}
    </label>`;

  const SCREENS = {
    you({ hadTriage } = {}) {
      const p = state.profile;
      const t = p.stakes && p.stuck ? Coach.triage(p) : null;
      if (moreOpen == null) moreOpen = !!(p.name || p.role || p.context);
      const n = [p.area, p.stakes, p.stuck].filter(Boolean).length;
      return `
        <ol class="howto-phases" aria-label="The five phases">${FP.PHASES.map((ph, i) => `<li class="${i === 0 ? "on" : ""}"><span>${i + 1}</span>${esc(ph.label)}</li>`).join("")}</ol>
        <p class="intro">Three quick taps so the coaching fits your situation. No typing yet.</p>
        <div class="group ${p.area ? "answered" : ""}" id="g-area"><p class="q"><span class="q-num">1</span>This problem is mostly about…</p><div class="chips">${chips("profile.area", FP.AREAS)}</div></div>
        <div class="group ${p.stakes ? "answered" : ""}"><p class="q"><span class="q-num">2</span>What's at stake?</p><div class="chips cards">${chips("profile.stakes", FP.STAKES)}</div></div>
        <div class="group ${p.stuck ? "answered" : ""}"><p class="q"><span class="q-num">3</span>How stuck are you?</p><div class="chips cards">${chips("profile.stuck", FP.STUCK)}</div></div>
        ${t ? `<div class="triage ${t.worth ? "go" : "warn"} ${hadTriage ? "" : "pop"}"><b>${t.worth ? "Worth digging." : "Maybe just copy."}</b> ${esc(t.text.replace(/^honest take: /, ""))}</div>` : ""}
        <div class="group"><p class="q">What's this problem like? <i class="opt">optional, pick any. It decides which lenses we recommend</i></p><div class="chips">${multiChips("profile.shape", FP.SHAPES)}</div></div>
        <details class="more" id="moreDetails" ${moreOpen ? "open" : ""}>
          <summary>Personalise it <i class="opt">optional: your name, role, any context</i></summary>
          <div class="more-body">
            ${field("What should I call you?", "profile.name", { type: "text", ph: "First name" })}
            <div class="group"><p class="q">I am a…</p><div class="chips">${chips("profile.role", FP.ROLES)}</div></div>
            ${field("Anything else the coach should know?", "profile.context", { ph: "e.g. I have two kids, a $500 budget and a deadline in March" })}
          </div>
        </details>
        <p class="counter ${n === 3 ? "good" : ""}">${n === 3 ? "✓ All set. Next, you'll put the problem into words." : `${n} of 3 answered`}</p>`;
    },
    problem() {
      return `
        <p class="intro">Write the problem the way you'd say it to a friend. One sentence. Don't polish it.</p>
        ${field("The problem, in one sentence", "problem", { rows: 2, ph: placeholderFor(state.profile.area) })}
        <div class="live" data-live="wc"></div>
        ${field("Now explain it to a curious 12-year-old", "simple", { rows: 3, ph: "No jargon. Where you get stuck is where your understanding stops.", hint: "This is the Feynman test. If you can't explain it simply, you haven't broken it down far enough." })}
        <div class="live" data-live="jargon"></div>`;
    },
    goal() {
      return `
        <figure class="mini-fig">${svgDrill()}<figcaption>Nobody wants a drill. They want a hole in the wall.</figcaption></figure>
        <p class="intro">Your problem: <span class="quote">${esc(state.problem || "…")}</span></p>
        ${field("What are you <em>really</em> trying to achieve?", "goal", { rows: 3, ph: "Describe the result, not the method. What would be true if this were solved?", hint: "Leave out every solution: no tools, courses, purchases or plans. Just the outcome." })}
        <div class="live" data-live="solution"></div>`;
    },
    beliefs() {
      const b = state.beliefs;
      return `
        <p class="intro">Write <b>everything</b> you believe about this problem: what's true, what's in the way, what it costs, what people expect, what you're afraid of. One per line. Don't judge them yet.</p>
        <div class="adder">
          <input type="text" id="beliefInput" placeholder="e.g. I can't afford to take time off" maxlength="220" aria-label="Add a belief" />
          <button class="btn primary" data-action="add-belief">Add</button>
        </div>
        <div class="starters"><span>Stuck? Try:</span>${FP.BELIEF_STARTERS.map((s) => `<button class="chip tiny" data-action="starter" data-text="${esc(s)}">${esc(s)}</button>`).join("")}</div>
        <ol class="belief-list">
          ${b.map((x) => `<li class="belief ${x.id === newBeliefId ? "new" : ""}"><span>${esc(x.text)}</span>${FP.findTerms(x.text, FP.ABSOLUTES).length ? '<em class="flag" title="Absolute words often signal assumptions">sounds absolute</em>' : ""}<button class="x" data-action="del-belief" data-id="${x.id}" aria-label="Remove">×</button></li>`).join("")}
        </ol>
        <p class="counter ${b.length >= 6 ? "good" : ""}">${b.length} belief${b.length === 1 ? "" : "s"}${b.length < 6 ? " · aim for 6 or more" : " · great list"}</p>`;
    },
    sort() {
      const b = state.beliefs;
      if (!b.length) return `<p class="empty-note">You haven't written any beliefs yet. <button class="btn link" data-action="goto" data-i="3">Go back and add some →</button></p>`;
      const c = { fact: 0, assumption: 0, inherited: 0 };
      b.forEach((x) => x.kind && c[x.kind]++);
      return `
        <p class="intro">For each belief, decide honestly. <b>Fact</b> means you've checked it yourself. <b>Assumption</b> means you believe it but haven't checked. <b>Inherited</b> means it's a rule or habit someone else set up.</p>
        <div class="tally">
          <span class="t-fact"><b>${c.fact}</b> facts</span><span class="t-ass"><b>${c.assumption}</b> assumptions</span><span class="t-inh"><b>${c.inherited}</b> inherited</span>
          <span class="t-left">${b.length - c.fact - c.assumption - c.inherited} to sort</span>
        </div>
        <ul class="sort-list">
          ${b.map((x, i) => `
            <li class="sort-item k-${x.kind || "none"}">
              <p class="sort-text">${esc(x.text)}</p>
              <div class="seg" role="group" aria-label="Classify">
                ${[["fact", "Fact"], ["assumption", "Assumption"], ["inherited", "Inherited"]].map(([k, l]) => `<button class="seg-btn ${x.kind === k ? "on" : ""}" aria-pressed="${x.kind === k}" data-action="kind" data-id="${x.id}" data-kind="${k}">${l}</button>`).join("")}
              </div>
              ${x.kind === "inherited" ? `<input class="why-input" type="text" data-bind="beliefs.${i}.why" value="${esc(x.why || "")}" placeholder="Who first decided this, and why? Does that reason still apply to you?" />` : ""}
            </li>`).join("")}
        </ul>`;
    },
    why() {
      if (!state.whys.length) state.whys = [""];
      return `
        <p class="intro">Start at the top and keep asking <b>why?</b> Mark the first answer that's something you can change directly.</p>
        <div class="ladder">
          <div class="rung top"><span class="rung-tag">Problem</span><p>${esc(state.problem || "Your problem")}</p></div>
          ${state.whys.map((w, i) => `
            <div class="arrow" aria-hidden="true">why?</div>
            <div class="rung ${state.whyRoot === i ? "root" : ""}">
              <textarea data-bind="whys.${i}" rows="1" placeholder="${i === 0 ? "Because…" : "And why is that? Because…"}">${esc(w)}</textarea>
              <button class="root-btn ${state.whyRoot === i ? "on" : ""}" data-action="root" data-i="${i}" title="Mark as root cause">${state.whyRoot === i ? "✓ Root cause" : "I can change this"}</button>
            </div>`).join("")}
        </div>
        ${state.whys.length < 7 ? `<button class="btn ghost" data-action="add-why">+ Ask why again</button>` : ""}`;
    },
    minimum() {
      return `
        <p class="intro">Break the problem, or your current plan, into its parts. Give each a rough cost. Where does the weight really sit?</p>
        <div class="unit-row"><span>Measure cost in</span>
          <select data-bind="unit">${["hours / week", "hours", "$", "$ / month", "% of team time", "effort (1–10)"].map((u) => `<option ${state.unit === u ? "selected" : ""}>${u}</option>`).join("")}</select>
        </div>
        <div class="parts">
          ${state.parts.map((p, i) => `
            <div class="part-row">
              <input type="text" data-bind="parts.${i}.name" value="${esc(p.name)}" placeholder="Part ${i + 1}, e.g. ${["commute", "preparation", "materials", "approvals"][i % 4]}" />
              <input type="number" min="0" step="any" data-bind="parts.${i}.amount" value="${esc(p.amount)}" placeholder="0" aria-label="Cost" />
              <button class="x" data-action="del-part" data-i="${i}" aria-label="Remove part">×</button>
            </div>`).join("")}
          <button class="btn ghost small" data-action="add-part">+ Add part</button>
        </div>
        <div class="bars" data-live="bars"></div>
        <div class="two">
          ${field("How you do it now (or planned to)", "current", { rows: 3, ph: "e.g. 10-page report every Friday: 3 hours" })}
          ${field("The smallest version that still does the job", "minimum", { rows: 3, ph: "e.g. the 3 numbers my manager uses: 20 minutes" })}
        </div>`;
    },
    system() {
      const sy = state.system;
      return `
        <p class="intro">Your problem is the tip of an iceberg. Look underneath it, then find the loop that keeps it going and the small change that would break it.</p>
        <div class="iceberg">
          <div class="ice-layer event"><span class="ice-tag">Event</span><p>${esc(state.problem || "Your problem")}</p></div>
          ${FP.ICEBERG.map((l, i) => `
            <label class="ice-layer d${i + 1}">
              <span class="ice-tag">${esc(l.label)}</span>
              <span class="ice-q">${esc(l.q)}${l.hint ? ` <small>${esc(l.hint)}</small>` : ""}</span>
              <textarea data-bind="system.${l.k}" rows="1" placeholder="${esc(l.ph)}">${esc(sy[l.k])}</textarea>
            </label>`).join("")}
        </div>
        <div class="live" data-live="blame"></div>
        <div class="loops">
          <label class="loop r"><span class="loop-icon" aria-hidden="true">↻</span><b>What feeds on itself?</b><small>The more ___, the more ___. A reinforcing loop.</small>
            <textarea data-bind="system.reinforcing" rows="2" placeholder="e.g. The more we patch, the less we fix, the more breaks">${esc(sy.reinforcing)}</textarea></label>
          <label class="loop b"><span class="loop-icon" aria-hidden="true">⇄</span><b>What pushes back?</b><small>What pulls it back to the old normal when you try to change it? A balancing loop.</small>
            <textarea data-bind="system.balancing" rows="2" placeholder="e.g. Every time I say no, it gets escalated and overruled">${esc(sy.balancing)}</textarea></label>
        </div>
        ${field("The leverage point: a small change to the set-up with a big effect", "system.leverage", { rows: 2, ph: "Change a default, a rule, a schedule, what gets measured or who sees what", hint: "If it relies on willpower or trying harder, it's not a leverage point yet." })}`;
    },
    players() {
      const pl = state.players;
      return `
        <p class="intro">List the people (or organisations) whose choices shape this. For each one, write what <b>they</b> want, from their side, and what they'll probably do when you move.</p>
        <div class="players">
          <div class="pl-head" aria-hidden="true"><span>Player</span><span>What they want</span><span>What they'll likely do</span><span></span></div>
          ${pl.list.map((x, i) => `
            <div class="pl-row">
              <input type="text" data-bind="players.list.${i}.name" value="${esc(x.name)}" placeholder="${["e.g. My manager", "e.g. A colleague who disagrees", "e.g. The client", "Someone not in the room"][i % 4]}" aria-label="Player" />
              <textarea data-bind="players.list.${i}.wants" rows="1" placeholder="What they're rewarded for" aria-label="What they want">${esc(x.wants)}</textarea>
              <textarea data-bind="players.list.${i}.move" rows="1" placeholder="If I go ahead, they'll…" aria-label="Likely move">${esc(x.move)}</textarea>
              <button class="x" data-action="del-player" data-i="${i}" aria-label="Remove player">×</button>
            </div>`).join("")}
          ${pl.list.length < 6 ? `<button class="btn ghost small" data-action="add-player">+ Add player</button>` : ""}
        </div>
        <div class="two">
          <div class="group"><p class="q">Will you deal with them again?</p><div class="chips cards">${chips("players.repeated", [{ v: "once", label: "Just this once", sub: "A one-off deal" }, { v: "repeated", label: "Again and again", sub: "Reputation matters" }])}</div></div>
          <div class="group"><p class="q">Is it a fixed pie?</p><div class="chips cards">${chips("players.sum", [{ v: "fixed", label: "Fixed pie", sub: "My gain is their loss" }, { v: "grow", label: "Can grow", sub: "We can both win" }])}</div></div>
        </div>
        ${field("If everyone keeps doing what's best for them, where does this end up?", "players.equilibrium", { rows: 2, ph: "If the answer is “right where I am”, that's why it's stuck", hint: "This is the equilibrium: the point where nobody gains by changing their move alone." })}
        ${field("Your walk-away option if they say no", "players.batna", { rows: 2, ph: "Your best alternative. The better it is, the less you need their yes.", opt: true })}
        ${field("How could you change the game?", "players.change", { rows: 2, ph: "Change what people are rewarded for, the rules, who's involved, or how it's seen", hint: "Fair and honest moves only. The goal is a deal both sides can live with." })}`;
    },
    rebuild() {
      const facts = state.beliefs.filter((b) => b.kind === "fact");
      const root = state.whyRoot != null ? state.whys[state.whyRoot] : "";
      return `
        <div class="rebuild">
          <div class="blocks">
            <p class="blocks-label">Your building blocks</p>
            ${state.goal ? `<div class="block goal"><small>Real goal</small>${esc(state.goal)}</div>` : ""}
            ${root ? `<div class="block root"><small>Root cause</small>${esc(root)}</div>` : ""}
            ${state.minimum ? `<div class="block"><small>Minimum</small>${esc(state.minimum)}</div>` : ""}
            ${state.system.leverage ? `<div class="block lever"><small>Leverage point</small>${esc(state.system.leverage)}</div>` : ""}
            ${state.players.change ? `<div class="block game"><small>Change the game</small>${esc(state.players.change)}</div>` : ""}
            ${facts.length ? facts.map((f) => `<div class="block fact">${esc(f.text)}</div>`).join("") : `<p class="empty-note">No checked facts yet. That's OK, but say so. It means your first move is to go and check something.</p>`}
            <p class="blocks-note">Assumptions are left out on purpose.</p>
          </div>
          <div class="options">
            <p class="intro">Using <b>only</b> these blocks, write three different ways to solve the problem. Then star the one you'd try first.</p>
            ${[0, 1, 2].map((i) => `
              <div class="option ${state.chosen === i ? "chosen" : ""}">
                <span class="opt-n">${i + 1}</span>
                <textarea data-bind="options.${i}" rows="2" placeholder="${["What could you do differently?", "What if you skipped the step everyone assumes is needed?", state.system.leverage || state.players.change ? "What if you pulled the leverage point, or changed the game for the others?" : "How else could you get the same result?"][i]}">${esc(state.options[i])}</textarea>
                <button class="star ${state.chosen === i ? "on" : ""}" data-action="choose" data-i="${i}" aria-label="Choose as favourite" title="Choose as favourite">★</button>
              </div>`).join("")}
          </div>
        </div>`;
    },
    stress() {
      const cands = state.beliefs.filter((b) => b.kind !== "fact").slice(0, 8);
      const fav = state.chosen != null ? state.options[state.chosen] : "";
      return `
        ${fav ? `<p class="intro">Your favourite option: <span class="quote">${esc(fav)}</span></p>` : ""}
        ${field("Which belief does this plan depend on most?", "keyBelief", { rows: 2, ph: "If this turned out to be false, the plan would fall apart…" })}
        ${cands.length ? `<div class="starters"><span>Or pick one:</span>${cands.map((b) => `<button class="chip tiny" data-action="pick-key" data-text="${esc(b.text)}">${esc(trunc(b.text, 60))}</button>`).join("")}</div>` : ""}
        <div class="fiveq">
          ${FP.FIVE_Q.map((q, i) => `
            <label class="q-card">
              <span class="q-n">${i + 1}</span>
              <span class="q-text"><b>${esc(q.q)}</b><small>${esc(q.hint)}</small></span>
              <textarea data-bind="stress.${q.k}" rows="2">${esc(state.stress[q.k] || "")}</textarea>
            </label>`).join("")}
        </div>
        <p class="sub-h">The ripple check</p>
        <div class="fiveq ripple">
          ${FP.RIPPLE_Q.map((q) => `
            <label class="q-card">
              <span class="q-n">${q.k === "then" ? "↻" : "⇄"}</span>
              <span class="q-text"><b>${esc(q.q)}</b><small>${esc(q.hint)}</small></span>
              <textarea data-bind="stress.${q.k}" rows="2">${esc(state.stress[q.k] || "")}</textarea>
            </label>`).join("")}
        </div>
        <div class="group"><p class="q">Verdict</p><div class="chips cards">${chips("verdict", [{ v: "fact", label: "It holds up", sub: "I've checked it. It's a fact" }, { v: "assumption", label: "It's an assumption", sub: "I need to test it" }])}</div></div>`;
    },
    test() {
      if (!state.test.what && state.keyBelief) state.test.what = state.keyBelief;
      return `
        <p class="intro">Design a test that costs a few days or a few dollars, not your savings or your job.</p>
        ${field("The belief I'm testing", "test.what", { rows: 2 })}
        ${field("My small, cheap test", "test.how", { rows: 3, ph: "e.g. sell at the weekend market twice; read 30 job listings and talk to 2 hiring managers" })}
        <div class="two">
          ${field("By when", "test.when", { type: "date" })}
          ${field("It works if…", "test.success", { rows: 2, ph: "Set the pass line before you start" })}
        </div>
        ${field("If it fails, I'll…", "test.fail", { rows: 2, ph: "e.g. try option 2; go back and re-check my facts" })}
        <div class="pledge" data-live="pledge"></div>`;
    },
    blueprint() {
      const d = blueprintData();
      const caught = d.assumptions.length + d.inherited.length;
      const players = state.players.list.filter((x) => x.name).length;
      const when = state.test.when ? new Date(state.test.when + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "";
      const stats = [[caught, `assumption${caught === 1 ? "" : "s"} caught`], [d.facts.length, `fact${d.facts.length === 1 ? "" : "s"} checked`], [d.options.length, `option${d.options.length === 1 ? "" : "s"} built`]];
      if (players) stats.push([players, `player${players === 1 ? "" : "s"} mapped`]);
      return `
        <div class="done-card">
          <div class="done-top">
            <span class="done-badge" aria-hidden="true">✓</span>
            <div>
              <h2>${d.name && !state.demo ? `Nice work, ${esc(d.name)}.` : "You saw to the bottom of it."}</h2>
              <p>${state.test.how ? `Your next move: <b>run your small test${when ? ` by ${esc(when)}` : ""}</b>. Then come back and update your facts.` : "Your one-page plan is below. Add a small test to make it real."}</p>
            </div>
          </div>
          <dl class="done-stats">${stats.map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`).join("")}</dl>
          ${state.test.how && state.test.when ? `<button class="btn primary" data-action="ics">📅 Add the test to my calendar</button>` : ""}
        </div>
        <div class="doc-actions">
          <button class="btn ${state.test.how && state.test.when ? "ghost" : "primary"}" data-action="copy-md">Copy as text</button>
          <button class="btn ghost" data-action="download">Download .md</button>
          <button class="btn ghost" data-action="print">Print / PDF</button>
          <span class="spacer"></span>
          <button class="btn link" data-action="start-new" id="newBtn">Start a new problem</button>
        </div>
        <article class="doc">${blueprintHtml()}</article>`;
    },
  };

  function placeholderFor(area) {
    return ({
      Career: "e.g. I want to move into marketing, but I think I need a $40,000 degree first",
      "Business / product": "e.g. Customers sign up but most stop using the product within a week",
      Money: "e.g. I can't seem to save anything even though I earn a decent salary",
      "Health & fitness": "e.g. I want to get fit, but I work long hours and have no time",
      Learning: "e.g. I've started learning Spanish three times and always quit after a month",
      Relationships: "e.g. My partner and I argue about chores every single week",
      "Time & habits": "e.g. I'm late for work almost every morning",
    })[area] || "e.g. I'm late for work almost every morning";
  }
  function trunc(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; }

  /* ======================= Live bits (update without re-render) ======================= */
  function live(stageKey) {
    const L = (k) => app.querySelector(`[data-live="${k}"]`);
    if (stageKey === "problem") {
      const n = state.problem.trim() ? state.problem.trim().split(/\s+/).length : 0;
      const el = L("wc"); if (el) el.innerHTML = n ? `<span class="${n > 30 ? "warn" : "ok"}">${n} words${n > 30 ? " · try to get under 25" : ""}</span>` : "";
      const j = FP.findTerms(state.problem + " " + state.simple, FP.JARGON);
      const jl = L("jargon"); if (jl) jl.innerHTML = j.length ? `<span class="warn">Fancy words to unpack: ${j.map((x) => `<code>${esc(x)}</code>`).join(" ")}</span>` : "";
    }
    if (stageKey === "goal") {
      const h = FP.findTerms(state.goal, FP.SOLUTION_WORDS);
      const el = L("solution");
      if (el) el.innerHTML = !state.goal ? "" : h.length
        ? `<span class="warn">This might be a drill, not the hole: ${h.map((x) => `<code>${esc(x)}</code>`).join(" ")}. What would that thing give you?</span>`
        : `<span class="ok">No solution baked in. That leaves more ways to get there.</span>`;
    }
    if (stageKey === "system") {
      const el = L("blame"); if (el) { const h = FP.findTerms(state.system.structure, FP.BLAME); el.innerHTML = h.length ? `<span class="warn">That sounds like a person, not a set-up: ${h.map((x) => `<code>${esc(x)}</code>`).join(" ")}. What makes that behaviour the easy option?</span>` : ""; }
    }
    if (stageKey === "minimum") {
      const parts = state.parts.filter((p) => p.name && +p.amount > 0);
      const el = L("bars"); if (!el) return;
      if (!parts.length) { el.innerHTML = ""; return; }
      const tot = parts.reduce((a, p) => a + +p.amount, 0);
      const max = Math.max(...parts.map((p) => +p.amount));
      el.innerHTML = `<p class="bars-title">Where the cost goes · total ${fmt(tot)} ${esc(state.unit)}</p>` + parts.map((p) => `
        <div class="bar-row ${+p.amount === max ? "max" : ""}"><span class="bar-name">${esc(p.name)}</span>
        <span class="bar-track"><span style="width:${(+p.amount / max) * 100}%"></span></span>
        <span class="bar-val">${Math.round((+p.amount / tot) * 100)}%</span></div>`).join("");
    }
    if (stageKey === "test") {
      const t = state.test; const el = L("pledge"); if (!el) return;
      const d = t.when ? new Date(t.when + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) : "a set date";
      el.innerHTML = t.how ? `<p class="pledge-label">Your commitment</p><p>I'll test <b>${esc(t.what || "my key belief")}</b> by ${esc(lc(t.how))}, by <b>${esc(d)}</b>.${t.success ? ` It works if ${esc(lc(t.success))}.` : ""}${t.fail ? ` If not, I'll ${esc(lc(t.fail))}.` : ""}</p>` : "";
    }
  }
  const lc = (s) => String(s).replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase()).replace(/[.\s]+$/, "");
  const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString();

  function afterRender(stageKey) {
    live(stageKey);
    autosize();
    const bi = $("#beliefInput");
    if (bi) bi.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addBelief(); } });
  }
  function autosize() { app.querySelectorAll("textarea").forEach(fit); }
  function fit(t) { t.style.height = "auto"; t.style.height = Math.max(t.scrollHeight + 2, 44) + "px"; }

  let guidedT;
  function refreshGuided() {
    clearTimeout(guidedT);
    guidedT = setTimeout(() => { const g = $("#guided"); if (g) g.innerHTML = md(Coach.guided(FP.STAGES[state.stage].key, state)); }, 350);
  }

  /* ======================= Actions ======================= */
  const PHASE_CHEER = {
    dig: "Problem framed. Now let's dig down to what's actually true.",
    zoom: "Good digging. Now zoom out and look at the bigger picture.",
    rebuild: "You've seen the whole picture. Time to rebuild a plan.",
    act: "Nearly there. Let's turn the plan into one small test.",
  };
  function go(i) {
    i = Math.max(0, Math.min(FP.STAGES.length - 1, i));
    const from = FP.STAGES[state.stage].phase, to = FP.STAGES[i].phase;
    const firstTime = i > state.visited;
    state.stage = i; state.visited = Math.max(state.visited, i);
    save(); render(true);
    if (firstTime && from !== to && PHASE_CHEER[to] && !state.demo) toast(PHASE_CHEER[to]);
    window.scrollTo({ top: 0, behavior: "smooth" });
    app.focus({ preventScroll: true });
  }
  function next() {
    const k = FP.STAGES[state.stage].key;
    if (k === "problem" && !state.problem.trim()) { nudge($('[data-bind="problem"]').closest(".field"), "Write your problem in one sentence first. Rough is fine."); $('[data-bind="problem"]').focus(); return; }
    if (k === "you" && !state.profile.area) { nudge($("#g-area"), "Pick what the problem is mostly about. One tap."); return; }
    go(state.stage + 1);
  }
  function nudge(el, msg) {
    toast(msg);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.remove("need"); void el.offsetWidth; el.classList.add("need");
  }
  function addBelief(text) {
    const inp = $("#beliefInput");
    const v = (text ?? (inp ? inp.value : "")).trim();
    if (!v) return;
    if (state.beliefs.some((b) => b.text.toLowerCase() === v.toLowerCase())) { toast("Already on your list."); return; }
    const id = uid(); newBeliefId = id;
    state.beliefs.push({ id, text: v, kind: null });
    save(); renderStage(); renderRail();
    const n = $("#beliefInput"); if (n && text == null) { n.value = ""; n.focus(); }
  }

  let aborter = null;
  async function askCoach() {
    const st = FP.STAGES[state.stage];
    if (aborter) { aborter.abort(); return; }
    const out = $("#aiOut"), btn = $("#askBtn");
    out.classList.remove("empty"); out.classList.add("streaming");
    out.innerHTML = `<p class="thinking"><span></span><span></span><span></span> thinking about your answers</p>`;
    btn.textContent = "Stop";
    aborter = new AbortController();
    let text = "", raf = 0;
    const paint = () => { raf = 0; out.innerHTML = md(text) + '<span class="caret"></span>'; };
    const res = await Coach.streamCoach({
      apiKey: ai.key, model: ai.model, stageKey: st.key, state, signal: aborter.signal,
      onText: (d) => { text += d; if (!raf) raf = requestAnimationFrame(paint); },
    });
    aborter = null;
    if (raf) cancelAnimationFrame(raf);
    if (FP.STAGES[state.stage].key !== st.key) { if (res.ok) { state.coach[st.key] = text; save(); } return; } // user navigated away
    out.classList.remove("streaming");
    if (res.ok && text.trim()) { state.coach[st.key] = text; save(); out.innerHTML = md(text, { actions: true }); }
    else { out.innerHTML = (text ? md(text, { actions: true }) : "") + `<p class="err">${esc(res.error || "No response.")}</p>`; }
    const b = $("#askBtn"); if (b) b.textContent = "Ask again";
  }

  function useSuggestion(type, text) {
    const k = FP.STAGES[state.stage].key;
    let done = "Added";
    if (type === "plus") {
      if (k === "beliefs") { addBelief(text); toast("Added to your beliefs"); return; }
      else if (k === "goal") state.goal = text;
      else if (k === "why") { const i = state.whys.findIndex((w) => !w.trim()); if (i >= 0) state.whys[i] = text; else state.whys.push(text); }
      else if (k === "system") state.system.leverage = text;
      else if (k === "players") state.players.change = state.players.change ? `${state.players.change.replace(/\s+$/, "")}\n${text}` : text;
      else if (k === "rebuild") { const i = state.options.findIndex((o) => !o.trim()); state.options[i >= 0 ? i : 2] = text; }
      else { copy(text); return; }
    } else {
      if (k === "problem") state.problem = text;
      else if (k === "minimum") state.minimum = text;
      else if (k === "stress" || k === "test") state.test.how = text;
      else { copy(text); return; }
      done = k === "stress" ? "Saved as your test idea" : "Updated";
    }
    save(); renderStage(); toast(done);
  }
  function copy(text) { navigator.clipboard.writeText(text).then(() => toast("Copied")); }

  app.addEventListener("input", (e) => {
    const t = e.target, path = t.dataset.bind;
    if (!path) return;
    let v = t.value;
    setPath(state, path, v);
    if (t.tagName === "TEXTAREA") fit(t);
    save(); live(FP.STAGES[state.stage].key); refreshGuided();
  });
  app.addEventListener("toggle", (e) => { if (e.target.id === "moreDetails") moreOpen = e.target.open; }, true);
  app.addEventListener("change", (e) => { if (e.target.tagName === "SELECT" && e.target.dataset.bind) { setPath(state, e.target.dataset.bind, e.target.value); save(); live(FP.STAGES[state.stage].key); } });

  document.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-chip]");
    if (chip && app.contains(chip)) {
      const p = chip.dataset.chip, v = chip.dataset.value;
      setPath(state, p, getPath(state, p) === v ? "" : v);
      save(); renderStage(); return;
    }
    const mc = e.target.closest("[data-multi]");
    if (mc && app.contains(mc)) {
      const p = mc.dataset.multi, v = mc.dataset.value, cur = (getPath(state, p) || []).slice();
      const i = cur.indexOf(v); i >= 0 ? cur.splice(i, 1) : cur.push(v);
      setPath(state, p, cur); save(); renderStage(); return;
    }
    const a = e.target.closest("[data-action]");
    if (!a) return;
    const act = a.dataset.action, d = a.dataset;
    switch (act) {
      case "home": state.started = false; writeNow(); render(); window.scrollTo({ top: 0 }); break;
      case "start-new": {
        const mine = state.demo ? load(MINE) : state;
        if (hasContent(mine) && a.dataset.armed !== "1") {
          const label = a.textContent;
          a.dataset.armed = "1"; a.classList.add("armed"); a.textContent = "Click again to erase it and start fresh";
          setTimeout(() => { if (a.isConnected) { a.dataset.armed = ""; a.classList.remove("armed"); a.textContent = label; } }, 4000); break;
        }
        localStorage.removeItem(MINE);
        state = fresh(); state.started = true; moreOpen = null; writeNow(); render(true); window.scrollTo({ top: 0 }); break;
      }
      case "resume": state = load() || fresh(); state.started = true; moreOpen = null; render(true); window.scrollTo({ top: 0 }); break;
      case "demo": {
        // Park the user's own session so the example never overwrites it
        if (!state.demo && hasContent(state)) localStorage.setItem(MINE, JSON.stringify(Object.assign({}, state, { started: false })));
        const D = JSON.parse(JSON.stringify(FP.DEMO));
        state = Object.assign(fresh(), D, { started: true, demo: true, stage: 0, visited: FP.STAGES.length - 1 });
        state.beliefs = D.beliefs.map((b) => ({ id: uid(), ...b }));
        const dt = new Date(Date.now() + 14 * 864e5); state.test.when = dt.toISOString().slice(0, 10);
        moreOpen = null; writeNow(); render(true); window.scrollTo({ top: 0 });
        toast("This is Priya's example. Your own work is kept safe.");
        break;
      }
      case "exit-demo": {
        const mine = load(MINE);
        localStorage.removeItem(MINE);
        state = mine || fresh(); state.started = true; state.demo = false; moreOpen = null;
        writeNow(); render(true); window.scrollTo({ top: 0 });
        toast(mine ? "Back to your own problem." : "Your turn. Start with three quick taps.");
        break;
      }
      case "ics": downloadIcs(); break;
      case "back": state.stage === 0 ? (state.started = false, save(), render()) : go(state.stage - 1); break;
      case "next": next(); break;
      case "goto": go(+d.i); break;
      case "settings": openSettings(); break;
      case "sources": $("#sources").showModal(); break;
      case "ask": askCoach(); break;
      case "use-sugg": useSuggestion(d.type, d.text); break;
      case "add-belief": addBelief(); break;
      case "starter": { const i = $("#beliefInput"); i.value = d.text.replace(/…/g, "").replace(/\s+/g, " ").trim() + " "; i.focus(); break; }
      case "del-belief": state.beliefs = state.beliefs.filter((b) => b.id !== d.id); save(); renderStage(); renderRail(); break;
      case "kind": {
        const b = state.beliefs.find((x) => x.id === d.id); if (!b) break;
        const before = state.beliefs.filter((x) => x.kind && x.kind !== "fact").length;
        b.kind = b.kind === d.kind ? null : d.kind;
        const after = state.beliefs.filter((x) => x.kind && x.kind !== "fact").length;
        if (before === 0 && after === 1) toast("First assumption caught. That's where better answers come from.");
        save(); renderStage(); renderRail(); break;
      }
      case "root": state.whyRoot = state.whyRoot === +d.i ? null : +d.i; save(); renderStage(); break;
      case "add-why": state.whys.push(""); save(); renderStage(); { const ts = app.querySelectorAll(".ladder textarea"); ts[ts.length - 1].focus(); } break;
      case "add-player": state.players.list.push({ name: "", wants: "", move: "" }); save(); renderStage(); break;
      case "del-player": state.players.list.splice(+d.i, 1); if (!state.players.list.length) state.players.list.push({ name: "", wants: "", move: "" }); save(); renderStage(); break;
      case "add-part": state.parts.push({ name: "", amount: "" }); save(); renderStage(); break;
      case "del-part": state.parts.splice(+d.i, 1); if (!state.parts.length) state.parts.push({ name: "", amount: "" }); save(); renderStage(); break;
      case "choose": state.chosen = state.chosen === +d.i ? null : +d.i; save(); renderStage(); break;
      case "pick-key": state.keyBelief = d.text; save(); renderStage(); break;
      case "copy-md": copy(blueprintMd()); break;
      case "download": {
        const blob = new Blob([blueprintMd()], { type: "text/markdown" });
        const url = URL.createObjectURL(blob), link = document.createElement("a");
        link.href = url; link.download = "fathom-blueprint.md"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        break;
      }
      case "print": window.print(); break;
    }
  });

  /* ======================= Settings dialog ======================= */
  const dlg = $("#settings");
  function openSettings() {
    $("#apiKey").value = ai.key; $("#model").value = ai.model;
    $("#rememberKey").checked = !!localStorage.getItem("fpcoach.key");
    dlg.showModal(); setTimeout(() => $("#apiKey").focus(), 50);
  }
  $("#settingsForm").addEventListener("submit", () => {
    const k = $("#apiKey").value.trim();
    localStorage.removeItem("fpcoach.key"); sessionStorage.removeItem("fpcoach.key");
    if (k) ($("#rememberKey").checked ? localStorage : sessionStorage).setItem("fpcoach.key", k);
    localStorage.setItem("fpcoach.model", $("#model").value);
    toast(k ? "Live AI coach is on" : "AI coach is off. Guided tips only.");
    render();
  });
  $("#cancelSettings").addEventListener("click", () => dlg.close());
  $("#clearKey").addEventListener("click", () => { localStorage.removeItem("fpcoach.key"); sessionStorage.removeItem("fpcoach.key"); $("#apiKey").value = ""; dlg.close(); toast("Key removed"); render(); });
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  const src = $("#sources");
  $("#closeSources").addEventListener("click", () => src.close());
  src.addEventListener("click", (e) => { if (e.target === src) src.close(); });

  /* ======================= Blueprint ======================= */
  function blueprintData() {
    const s = state, b = s.beliefs;
    return {
      name: s.profile.name, date: new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }),
      facts: b.filter((x) => x.kind === "fact"), assumptions: b.filter((x) => x.kind === "assumption"),
      inherited: b.filter((x) => x.kind === "inherited"), unsorted: b.filter((x) => !x.kind),
      root: s.whyRoot != null ? s.whys[s.whyRoot] : "", whys: s.whys.filter(Boolean),
      options: s.options.map((o, i) => ({ o, i })).filter((x) => x.o), fav: s.chosen != null ? s.options[s.chosen] : "",
    };
  }
  function blueprintHtml() {
    const s = state, d = blueprintData();
    const sec = (title, inner, cls = "") => inner ? `<section class="doc-sec ${cls}"><h3>${title}</h3>${inner}</section>` : "";
    const ul = (arr, f = (x) => esc(x.text)) => arr.length ? `<ul>${arr.map((x) => `<li>${f(x)}</li>`).join("")}</ul>` : "";
    return `
      <header class="doc-head">
        <p class="doc-kicker">Fathom blueprint${d.name ? ` · ${esc(d.name)}` : ""} · ${esc(d.date)}</p>
        <h2>${esc(s.problem || "Untitled problem")}</h2>
        ${s.simple ? `<p class="doc-simple">In plain words: ${esc(s.simple)}</p>` : ""}
      </header>
      ${sec("What I really want", s.goal ? `<p class="big">${esc(s.goal)}</p>` : "")}
      <div class="doc-cols">
        ${sec("Facts I've checked", ul(d.facts) || "<p class='muted'>None yet. Go and check something.</p>", "facts")}
        ${sec("Assumptions I caught", ul([...d.assumptions, ...d.inherited], (x) => `${esc(x.text)}${x.kind === "inherited" ? ' <span class="tag">inherited</span>' : ""}${x.why ? `<small>${esc(x.why)}</small>` : ""}`), "assumptions")}
      </div>
      ${sec("Root cause", d.whys.length ? `<ol class="whys">${d.whys.map((w, i) => `<li class="${s.whyRoot === i ? "root" : ""}">${esc(w)}</li>`).join("")}</ol>` : "")}
      ${sec("Now vs. minimum", s.current || s.minimum ? `<div class="vs"><div><small>Now</small>${esc(s.current || "-")}</div><div><small>Minimum</small>${esc(s.minimum || "-")}</div></div>` : "")}
      ${sec("The system around it", sysHtml())}
      ${sec("The players", playersHtml())}
      ${sec("Options rebuilt from facts", d.options.length ? `<ol class="opts">${d.options.map((x) => `<li class="${s.chosen === x.i ? "fav" : ""}">${esc(x.o)}${s.chosen === x.i ? ' <span class="tag gold">first to try</span>' : ""}</li>`).join("")}</ol>` : "")}
      ${sec("The belief everything rests on", s.keyBelief ? `<p class="big">${esc(s.keyBelief)}</p>${FP.FIVE_Q.filter((q) => s.stress[q.k]).map((q) => `<p class="qa"><b>${esc(q.q)}</b> ${esc(s.stress[q.k])}</p>`).join("")}${FP.RIPPLE_Q.filter((q) => s.stress[q.k]).map((q) => `<p class="qa ripple"><b>${esc(q.q)}</b> ${esc(s.stress[q.k])}</p>`).join("")}${s.verdict ? `<p class="verdict ${s.verdict}">${s.verdict === "fact" ? "Verdict: it holds up." : "Verdict: an assumption to test."}</p>` : ""}` : "")}
      ${sec("My small test", s.test.how ? `<div class="test-box"><p>${esc(s.test.how)}</p><dl>${s.test.when ? `<dt>By</dt><dd>${esc(new Date(s.test.when + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }))}</dd>` : ""}${s.test.success ? `<dt>Works if</dt><dd>${esc(s.test.success)}</dd>` : ""}${s.test.fail ? `<dt>If not</dt><dd>${esc(s.test.fail)}</dd>` : ""}</dl></div>` : "", "test")}
      <footer class="doc-foot">Dig down to what's true. Zoom out to what keeps it going. Read the other players before you move. And when someone says “that's just how it's done”, ask who first decided it, and why.</footer>`;
  }
  function sysHtml() {
    const sy = state.system;
    if (!Object.values(sy).some(Boolean)) return "";
    const layers = FP.ICEBERG.filter((l) => sy[l.k]).map((l) => `<div><small>${esc(l.label)}</small>${esc(sy[l.k])}</div>`).join("");
    return `${layers ? `<div class="ice-doc">${layers}</div>` : ""}
      ${sy.reinforcing ? `<p class="qa"><b>Feeds on itself:</b> ${esc(sy.reinforcing)}</p>` : ""}
      ${sy.balancing ? `<p class="qa"><b>Pushes back:</b> ${esc(sy.balancing)}</p>` : ""}
      ${sy.leverage ? `<p class="lever-doc"><span class="tag lever">leverage point</span> ${esc(sy.leverage)}</p>` : ""}`;
  }
  function playersHtml() {
    const pl = state.players, who = pl.list.filter((x) => x.name);
    if (!who.length && !pl.equilibrium && !pl.change && !pl.batna) return "";
    const game = [pl.repeated && (pl.repeated === "repeated" ? "Repeated game" : "One-off game"), pl.sum && (pl.sum === "grow" ? "the pie can grow" : "a fixed pie")].filter(Boolean).join(", ");
    return `${who.length ? `<table class="pl-doc"><thead><tr><th>Player</th><th>Wants</th><th>Likely move</th></tr></thead><tbody>${who.map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.wants)}</td><td>${esc(x.move)}</td></tr>`).join("")}</tbody></table>` : ""}
      ${game ? `<p class="qa"><b>The game:</b> ${esc(game)}.</p>` : ""}
      ${pl.equilibrium ? `<p class="qa"><b>Where it settles:</b> ${esc(pl.equilibrium)}</p>` : ""}
      ${pl.batna ? `<p class="qa"><b>Walk-away option:</b> ${esc(pl.batna)}</p>` : ""}
      ${pl.change ? `<p class="lever-doc"><span class="tag game">change the game</span> ${esc(pl.change)}</p>` : ""}`;
  }
  function downloadIcs() {
    const t = state.test; if (!t.when) return;
    const icsEsc = (v) => String(v || "").replace(/\\/g, "\\\\").replace(/([,;])/g, "\\$1").replace(/\r?\n/g, "\\n");
    const day = t.when.replace(/-/g, "");
    const next = new Date(t.when + "T12:00"); next.setDate(next.getDate() + 1);
    const end = next.toISOString().slice(0, 10).replace(/-/g, "");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
    const desc = [`Testing: ${t.what || state.keyBelief}`, `How: ${t.how}`, t.success && `It works if: ${t.success}`, t.fail && `If not: ${t.fail}`].filter(Boolean).join("\n");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fathom//Problem-solving coach//EN", "BEGIN:VEVENT",
      `UID:fathom-${state.id}@fathom`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${icsEsc("Fathom test: " + trunc(state.problem || t.how, 60))}`, `DESCRIPTION:${icsEsc(desc)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), link = document.createElement("a");
    link.href = url; link.download = "fathom-test.ics"; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Calendar file downloaded. Open it to add the test.");
  }
  function blueprintMd() {
    const s = state, d = blueprintData(), L = [];
    L.push(`# Fathom blueprint${d.name ? ` (${d.name})` : ""}`, `_${d.date}_`, "", `## The problem`, s.problem || "-");
    if (s.simple) L.push("", `In plain words: ${s.simple}`);
    if (s.goal) L.push("", "## What I really want", s.goal);
    L.push("", "## Facts I've checked", ...(d.facts.length ? d.facts.map((x) => `- ${x.text}`) : ["- (none yet)"]));
    if (d.assumptions.length || d.inherited.length) L.push("", "## Assumptions I caught", ...[...d.assumptions, ...d.inherited].map((x) => `- ~~${x.text}~~${x.kind === "inherited" ? " _(inherited)_" : ""}${x.why ? ` (${x.why})` : ""}`));
    if (d.whys.length) L.push("", "## Asking why", ...d.whys.map((w, i) => `${i + 1}. ${w}${s.whyRoot === i ? " **← root cause**" : ""}`));
    if (s.current || s.minimum) L.push("", "## Now vs. minimum", `- Now: ${s.current || "-"}`, `- Minimum: ${s.minimum || "-"}`);
    const sy = s.system;
    if (Object.values(sy).some(Boolean)) {
      L.push("", "## The system around it");
      FP.ICEBERG.forEach((l) => sy[l.k] && L.push(`- **${l.label}:** ${sy[l.k]}`));
      if (sy.reinforcing) L.push(`- **Feeds on itself:** ${sy.reinforcing}`);
      if (sy.balancing) L.push(`- **Pushes back:** ${sy.balancing}`);
      if (sy.leverage) L.push(`- **Leverage point:** ${sy.leverage}`);
    }
    const pl = s.players, who = pl.list.filter((x) => x.name);
    if (who.length || pl.equilibrium || pl.change || pl.batna) {
      L.push("", "## The players");
      if (who.length) L.push("| Player | Wants | Likely move |", "|---|---|---|", ...who.map((x) => `| ${[x.name, x.wants, x.move].map((v) => String(v || "").replace(/\|/g, "/")).join(" | ")} |`));
      if (pl.repeated || pl.sum) L.push("", `- **The game:** ${[pl.repeated && (pl.repeated === "repeated" ? "repeated" : "one-off"), pl.sum && (pl.sum === "grow" ? "the pie can grow" : "fixed pie")].filter(Boolean).join(", ")}`);
      if (pl.equilibrium) L.push(`- **Where it settles:** ${pl.equilibrium}`);
      if (pl.batna) L.push(`- **Walk-away option:** ${pl.batna}`);
      if (pl.change) L.push(`- **Change the game:** ${pl.change}`);
    }
    if (d.options.length) L.push("", "## Options rebuilt from facts", ...d.options.map((x, n) => `${n + 1}. ${x.o}${s.chosen === x.i ? " ★ first to try" : ""}`));
    if (s.keyBelief) {
      L.push("", "## The belief everything rests on", s.keyBelief);
      FP.FIVE_Q.concat(FP.RIPPLE_Q).forEach((q) => s.stress[q.k] && L.push(`- **${q.q}** ${s.stress[q.k]}`));
      if (s.verdict) L.push(`- **Verdict:** ${s.verdict === "fact" ? "it holds up" : "an assumption to test"}`);
    }
    if (s.test.how) L.push("", "## My small test", s.test.how, ...(s.test.when ? [`- By: ${s.test.when}`] : []), ...(s.test.success ? [`- Works if: ${s.test.success}`] : []), ...(s.test.fail ? [`- If not: ${s.test.fail}`] : []));
    if (s.coach.blueprint) L.push("", "## Coach's read", s.coach.blueprint);
    L.push("", "---", "_Made with Fathom_");
    return L.join("\n");
  }

  /* ======================= Illustrations (match the guide's line style) ======================= */
  function svgCopyVsReason() {
    return `<svg viewBox="0 0 360 230" class="fig" role="img">
      <rect x="20" y="180" width="320" height="34" rx="6" class="f-fill"/>
      <text x="180" y="202" class="f-t" text-anchor="middle">Facts</text>
      <circle cx="40" cy="40" r="7" class="f-dot"/><circle cx="320" cy="40" r="7" class="f-dot"/>
      <text x="40" y="20" class="f-t" text-anchor="middle">Problem</text><text x="320" y="20" class="f-t" text-anchor="middle">Answer</text>
      <line x1="52" y1="40" x2="304" y2="40" class="f-dash"/><text x="180" y="32" class="f-t s" text-anchor="middle">Copying</text>
      <path d="M44 52 C 50 190, 120 165, 180 165 C 240 165, 306 190, 316 56" class="f-curve"/>
      <path d="M309 64 L316 52 L322 66" class="f-curve"/>
      <text x="180" y="155" class="f-t s accent" text-anchor="middle">Reasoning</text>
    </svg>`;
  }
  function svgLens(k) {
    const g = {
      fp: `<rect x="14" y="40" width="52" height="9" rx="2" class="f-fill"/><rect x="22" y="27" width="36" height="9" rx="2" class="f-fill o"/><rect x="30" y="14" width="20" height="9" rx="2" class="f-fill o2"/>`,
      systems: `<path d="M40 14 a20 20 0 1 1 -19 26" class="f-loop"/><path d="M16 34 l5 7 l6 -6" class="f-loop"/><circle cx="40" cy="34" r="4" class="f-dot"/>`,
      players: `<circle cx="22" cy="32" r="9" class="f-fill"/><circle cx="58" cy="32" r="9" class="f-fill"/><path d="M33 27 L47 27 M47 37 L33 37" class="f-line"/><path d="M43 23 l4 4 l-4 4 M37 33 l-4 4 l4 4" class="f-loop thin"/>`,
    }[k];
    return `<svg viewBox="0 0 80 56" class="lens-fig" aria-hidden="true">${g}</svg>`;
  }
  function svgDrill() {
    return `<svg viewBox="0 0 300 120" class="fig small" role="img" aria-label="A drill, a hook and a neighbour all lead to the hole">
      <rect x="215" y="8" width="44" height="104" rx="6" class="f-fill"/>
      <circle cx="237" cy="60" r="10" class="f-hole"/>
      ${[["A drill", 22], ["A hook", 60], ["A neighbour", 98]].map(([t, y]) => `<text x="10" y="${y + 4}" class="f-t s">${t}</text><line x1="92" y1="${y}" x2="222" y2="60" class="f-line"/>`).join("")}
      <text x="237" y="128" class="f-t s accent" text-anchor="middle"></text>
    </svg>`;
  }

  // Keyboard: Cmd/Ctrl+Enter moves forward
  document.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && state.started && !dlg.open && !src.open) { e.preventDefault(); next(); } });

  render();
})();
