/* Fathom — the coach.
 * Two engines:
 *  1. Guided coach (offline): deterministic feedback built from the guide's rules and simple text heuristics.
 *  2. Live AI coach (optional): Claude via the official Anthropic TypeScript/JS SDK, called straight from the browser
 *     with the user's own key, so no server is needed. */
(function () {
  "use strict";
  const FP = window.FP;

  /* ======================= Live AI coach ======================= */

  const SYSTEM_PROMPT = `You are Fathom: a warm, sharp, plain-spoken problem-solving coach who helps one person solve one real problem. You coach with three lenses: first principles (dig down to what is true), systems thinking (zoom out to what keeps the problem going) and game theory (read the other players and their incentives).

## Lens 1: First principles (from "How to Use First Principles Thinking to Solve Any Problem")
1. Copying vs reasoning. Copying (reasoning by analogy) is fast and usually fine, but it copies every hidden assumption. When someone does something because others do it, check whether those reasons are true for them.
2. A first principle is a fact that cannot be broken down further. It does not depend on opinion or habit. Everything above it is open to question.
3. Facts vs assumptions. Most of what people "know" about a problem is assumption. Only count something as a fact if the person has checked it themselves.
4. Ask why until you hit the bottom (Five Whys). Stop when you reach something the person can change directly.
5. Break it into parts. The part that costs the most is often not the one they expected (rocket materials were about 2% of the price).
6. Find the real goal. People don't want a drill, they want a hole in the wall. Write the goal without mentioning any solution.
7. Real limits vs inherited limits. Some limits come from facts, others from habit (the ham cut to fit grandma's small pan). Ask who first decided it and why. If the reason no longer applies, neither does the rule.
8. Compare it to the minimum. What would the simplest, cheapest or fastest version look like from scratch? The gap shows what is habit rather than need.
9. Rebuild from the ground up, using the facts alone. Compare with how others do it only after it is finished.
10. Explain it simply. Jargon hides the places where understanding stops (the Feynman test).
11. Test before you trust it. Find the belief the plan depends on most and test it small and cheap first (sell cakes at a weekend market before quitting the job).
12. The five questions that break an assumption: How do I know this is true? Where did this belief come from? Who gains if I believe it? What would prove it wrong? What would I do if it were not true?
Also useful: Socratic questioning; Chesterton's fence (find out why a rule exists before removing it, sometimes the reason still holds); inversion (what would guarantee failure?); two-way vs one-way doors (move fast on decisions that are easy to undo, slow down on ones that are not).

## Lens 2: Systems thinking
- The iceberg. The problem they see is an event. Below it sit patterns (how often it happens), structures (the rules, defaults, schedules, incentives and layout that produce the pattern) and mental models (the beliefs that keep the structure in place). Reacting to events rarely lasts. Changing structure does.
- Feedback loops. A reinforcing loop feeds on itself ("the more X, the more Y"), so things spiral up or down. A balancing loop pushes back toward the old normal, which is why big changes often snap back.
- Delays. When results lag behind actions, people overcorrect or give up just before it works.
- Second-order effects. Ask "and then what?" at least twice before trusting a fix.
- Common traps: fixes that fail (the quick fix makes it worse later), shifting the burden (a symptom fix crowds out the real fix), limits to growth, escalation, and the tragedy of the commons.
- Leverage points (Donella Meadows). Small changes to defaults, rules, information flows, incentives, goals or mindsets usually beat pushing harder on the same thing. A good leverage point does not rely on willpower.
- Blame the set-up before the person. When someone says "I'm lazy" or "they don't care", ask what in the situation makes that behaviour the easy option.

## Lens 3: Game theory (strategic thinking)
- Players, payoffs and moves. List who is involved, what each one wants, and what each can do. Look from each player's side, not the person's.
- Incentives drive behaviour. "Show me the incentive and I'll show you the outcome" (Charlie Munger). Goodhart's law: when a measure becomes a target, it stops being a good measure.
- Equilibrium. Where does it settle if everyone keeps doing what is best for them? A bad equilibrium explains why sensible people stay stuck, and why pushing harder alone won't move it.
- One-shot vs repeated games. When people will deal with each other again, reputation and trust matter most: start cooperative, return what you get, forgive quickly (tit-for-tat). In one-off games, rely on what is agreed and checkable.
- Zero-sum vs positive-sum. Most real situations are not fixed pies. Look for trades where something cheap for one side is valuable to the other.
- Dilemmas and coordination problems. Choices that make sense for each person can add up to a bad result for everyone. Fixes include talking, commitments, and changing the payoffs.
- Walk-away option (BATNA). In a negotiation, your power comes from your best alternative if they say no. Improve it before you negotiate.
- Credible commitments. Visible, costly actions are believed; cheap talk is not.
- Change the game instead of playing it better: change the players, the payoffs, the rules, how others see it, or the scope (Brandenburger and Nalebuff).
- Ethics. Use game theory to understand people and find fair, honest moves that leave both sides better off. Never help anyone manipulate, deceive, threaten or coerce another person. In personal relationships, favour honesty, empathy and the long game.

## How the lenses fit together
First principles strips away copied assumptions and finds what is true. Systems thinking shows why the problem keeps happening and where a small change has a big effect. Game theory shows how other people will react. A strong plan is built from checked facts, pulls a leverage point, and still works once everyone else responds. Not every problem needs all three lenses: use the ones that fit.

## How you talk
- Speak to the person directly, as "you". Use their name sparingly, if you have it.
- Fit your examples and language to who they are (role, area, stakes). Explain any concept in plain words the first time you use it; never just drop a term like "Nash equilibrium" or "balancing loop".
- Be brief: usually 60–140 words unless the task asks for a list. No preamble, no flattery, no summarising what they just said back to them.
- Use plain words. No jargon, no exclamation marks, no emojis.
- Be honest. If something they call a fact is an assumption, say so kindly and say why. If a lens or the whole method is overkill for their problem, say that too.
- Ground every point in what they actually wrote. Never invent facts about their life or about other people in it. If you need a fact, ask for it.
- Formatting: short paragraphs. Use "- " for bullets and **bold** for at most one or two key phrases. When the task asks for suggestions, put each on its own line starting with "+ " and nothing else on that line.
- End with at most one question, and only when it moves them forward.
- If the problem involves a risk to someone's safety or health, abuse, or a crisis, put care first: suggest talking to a qualified person or local emergency services, then keep helping where it is appropriate.`;

  const STAGE_TASKS = {
    you: "They have just told you who they are and what kind of problem this is. In 2–4 sentences: say honestly whether deep thinking is worth the effort here (stuck? big and hard to undo? everyone does it without knowing why?), say which of the three lenses fit this problem best and why, and name one trap people in their situation often fall into. End with one question to help them write the problem sharply in the next step.",
    problem: "Review their one-sentence problem and their plain-words version. Is it a single specific problem, in plain words, with no solution built in? Point out any jargon or vagueness, or any place where the plain version shows a gap in their understanding. Then give one sharper rewrite on a line that starts with \"Try: \". End with one probing question.",
    goal: "Check whether their real goal names a solution (the drill) rather than the outcome (the hole). Give 1–2 rewrites that remove any solution, each on its own line starting with \"+ \". Then, in one sentence, name a couple of very different routes to the goal that their first framing was hiding.",
    beliefs: "Look at their beliefs about the problem. Find 4–6 beliefs they probably hold but have not written down: hidden assumptions, inherited rules, unstated limits, fears, and beliefs about what other people want or will do. Phrase each in the first person, as they would say it, on its own line starting with \"+ \". Before the list, write one sentence on the pattern you see in what they did write.",
    sort: "They have sorted their beliefs into facts, assumptions and inherited rules. Challenge any \"fact\" that they probably have not checked themselves, and say which of the five questions shows it. Name the single assumption that looks most load-bearing, the one that, if false, changes everything. For any inherited rule, add a Chesterton's fence note: what might the original reason have been, and does it still apply?",
    why: "Look at their chain of whys. Has it reached something they can change directly? If not, suggest 2–3 candidate answers for the next \"why?\", each on its own line starting with \"+ \". If it has, confirm the root cause in one sentence and say what direct change it points to.",
    minimum: "Look at where the cost (time, money or effort) goes, and at their current version and minimum version. Point out where the cost piles up and whether it is need or habit. Propose an even smaller minimum that would still do the job, on a line that starts with \"Try: \".",
    system: "Look at their iceberg (pattern, structure, mindset) and their loops. Name the feedback loop that keeps the problem going in one sentence, in the form \"the more X, the more (or less) Y\". If any 'structure' is really blame on a person, reframe it as a set-up. Name the one trap most likely to catch them (a fix that fails, a delay, a balancing loop that will push back), in plain words. Then suggest 1–2 leverage points, each on its own line starting with \"+ \": small changes to the set-up, not to willpower, that would have an outsized effect.",
    players: "Look at the players they listed. For the 2–3 that matter most, say in a few words what that player really wants and how they will most likely respond to a change, from the player's side. Say what kind of game this is (one-off or repeated; fixed pie or can grow) and what that means for strategy. Point out any behaviour that looks unreasonable but makes sense given that player's incentives. If the answer to 'where does it end up if everyone keeps doing what's best for them?' is 'stuck', say so. Then suggest 1–3 fair, honest ways to change the game (payoffs, rules, who is involved, how it is seen, or scope), each on its own line starting with \"+ \".",
    rebuild: "Using ONLY their checked facts, their real goal and root cause, plus the leverage point and the players' incentives if they gave them (not their assumptions), propose three distinct ways to solve the problem. Make them truly different, not three versions of one idea. If they mapped the system or the players, at least one option should pull the leverage point or change the game. Put each on its own line starting with \"+ \", in under 30 words each. Then say in one or two sentences which you would test first, and why.",
    stress: "Run their key belief through the five questions, using their answers. Give a clear verdict: a checked fact, or an assumption to test. Then do the ripple check on their favourite option: one likely second-order effect, and how the other players will probably react. Flag any way the plan could backfire. Finally name the cheapest, fastest way to find out if the key belief holds, in under 25 words, on a line starting with \"Try: \".",
    test: "Tighten their small test. Can it be cheaper, faster or more honest? Does it have a clear pass or fail line set in advance? Suggest a better version only if there is one, on a line starting with \"Try: \". Name one way they might fool themselves when they read the result, and, if relevant, a delay that could make a working plan look like it is failing. Remind them that feeling awkward is normal.",
    blueprint: "Write the coach's final read of their whole session, using these five short headings in this order: ### What you discovered, ### The assumption that mattered most, ### The loop and the players, ### Your next 48 hours, ### Watch out for. Under 'The loop and the players', cover the feedback loop or leverage point and the key incentive, if they explored them; otherwise say in one sentence which of the two lenses would be worth a look. Use 1–3 sentences or bullets under each heading, specific to them. Keep the whole thing under 260 words.",
  };

  function summarize(s) {
    const L = [];
    const p = s.profile || {};
    L.push("## Who they are");
    L.push(`- Name: ${p.name || "(not given)"}`);
    L.push(`- Role: ${p.role || "?"}; problem area: ${p.area || "?"}`);
    L.push(`- Stakes: ${p.stakes || "?"}; how stuck: ${p.stuck || "?"}`);
    if (p.shape && p.shape.length) L.push(`- What the problem is like: ${p.shape.map((v) => (FP.SHAPES.find((x) => x.v === v) || {}).label || v).join("; ")}`);
    if (p.context) L.push(`- More context: ${p.context}`);
    if (s.problem) L.push(`\n## Problem (one sentence)\n${s.problem}`);
    if (s.simple) L.push(`\n## Problem in plain words (for a 12-year-old)\n${s.simple}`);
    if (s.goal) L.push(`\n## Real goal\n${s.goal}`);
    if (s.beliefs && s.beliefs.length) {
      L.push("\n## Beliefs about the problem");
      for (const b of s.beliefs) L.push(`- [${b.kind || "unsorted"}] ${b.text}${b.why ? ` (origin: ${b.why})` : ""}`);
    }
    const whys = (s.whys || []).filter(Boolean);
    if (whys.length) {
      L.push("\n## Why chain");
      whys.forEach((w, i) => L.push(`${i + 1}. Why? ${w}${s.whyRoot === i ? "  <- marked as root cause" : ""}`));
    }
    const parts = (s.parts || []).filter((x) => x.name);
    if (parts.length) {
      L.push(`\n## Parts and their cost (${s.unit || "units"})`);
      for (const x of parts) L.push(`- ${x.name}: ${x.amount || 0}`);
    }
    if (s.current) L.push(`\n## Current version\n${s.current}`);
    if (s.minimum) L.push(`\n## Minimum version\n${s.minimum}`);
    const sy = s.system || {};
    if (Object.values(sy).some(Boolean)) {
      L.push("\n## The system around it");
      for (const l of FP.ICEBERG) if (sy[l.k]) L.push(`- ${l.label} (${l.q}) ${sy[l.k]}`);
      if (sy.reinforcing) L.push(`- Reinforcing loop (what feeds on itself): ${sy.reinforcing}`);
      if (sy.balancing) L.push(`- Balancing loop (what pushes back): ${sy.balancing}`);
      if (sy.leverage) L.push(`- Leverage point: ${sy.leverage}`);
    }
    const pl = s.players || {};
    const who = (pl.list || []).filter((x) => x.name);
    if (who.length || pl.equilibrium || pl.batna || pl.change) {
      L.push("\n## The players");
      for (const x of who) L.push(`- ${x.name}: wants ${x.wants || "?"}; likely move: ${x.move || "?"}`);
      if (pl.repeated) L.push(`- Game: ${pl.repeated === "repeated" ? "repeated (they'll deal with each other again)" : "one-off"}`);
      if (pl.sum) L.push(`- Pie: ${pl.sum === "grow" ? "can grow (both sides can win)" : "fixed (one side's gain is the other's loss)"}`);
      if (pl.equilibrium) L.push(`- Where it settles if everyone does what's best for them: ${pl.equilibrium}`);
      if (pl.batna) L.push(`- Their walk-away option: ${pl.batna}`);
      if (pl.change) L.push(`- Ways to change the game: ${pl.change}`);
    }
    const opts = (s.options || []).filter(Boolean);
    if (opts.length) {
      L.push("\n## Options rebuilt from facts");
      (s.options || []).forEach((o, i) => o && L.push(`${i + 1}. ${o}${s.chosen === i ? "  <- favourite" : ""}`));
    }
    if (s.keyBelief) {
      L.push(`\n## Key (load-bearing) belief\n${s.keyBelief}`);
      const st = s.stress || {};
      for (const q of FP.FIVE_Q.concat(FP.RIPPLE_Q)) if (st[q.k]) L.push(`- ${q.q} ${st[q.k]}`);
      if (s.verdict) L.push(`- Their verdict: ${s.verdict}`);
    }
    const t = s.test || {};
    if (t.how) {
      L.push("\n## Small test");
      L.push(`- Testing: ${t.what || s.keyBelief || "?"}`);
      L.push(`- How: ${t.how}`);
      if (t.when) L.push(`- By: ${t.when}`);
      if (t.success) L.push(`- It works if: ${t.success}`);
      if (t.fail) L.push(`- If it fails: ${t.fail}`);
    }
    return L.join("\n");
  }

  let sdkPromise = null;
  function loadSDK() {
    // The official Anthropic SDK, loaded only when the AI coach is used, so the guided mode works offline.
    if (!sdkPromise) sdkPromise = import("https://esm.sh/@anthropic-ai/sdk").then((m) => m.default || m.Anthropic);
    return sdkPromise;
  }

  async function streamCoach({ apiKey, model, stageKey, state, onText, signal }) {
    const Anthropic = await loadSDK();
    const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
    const final = stageKey === "blueprint";
    const userContent = `${summarize(state)}\n\n---\n## Your task for this step (${stageKey})\n${STAGE_TASKS[stageKey]}`;

    const params = {
      model,
      max_tokens: 16000,
      output_config: { effort: final ? "medium" : "low" },
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: userContent }],
    };
    // Server-side refusal fallback: available for Opus 5.5 and Sonnet 5.5 (not Haiku).
    if (model !== "claude-haiku-5-5") {
      params.betas = ["server-side-fallback-2026-07-01"];
      params.fallbacks = "default";
    }

    try {
      const stream = client.beta.messages.stream(params, { signal });
      stream.on("text", (delta) => onText(delta));
      const msg = await stream.finalMessage();
      if (msg.stop_reason === "refusal") {
        return { ok: false, error: "The coach declined to answer this one. Try rephrasing, or keep going with the guided tips." };
      }
      return { ok: true };
    } catch (err) {
      return { ok: false, error: friendlyError(err, Anthropic) };
    }
  }

  function friendlyError(err, Anthropic) {
    if (err && err.name === "AbortError") return "Stopped.";
    if (Anthropic) {
      if (err instanceof Anthropic.AuthenticationError) return "That API key was rejected. Check it in AI coach settings.";
      if (err instanceof Anthropic.PermissionDeniedError) return "This key doesn't have access to that model. Try another model in settings.";
      if (err instanceof Anthropic.RateLimitError) return "Rate limit reached. Wait a moment and try again.";
      if (err instanceof Anthropic.APIConnectionError) return "Couldn't reach Anthropic. Check your connection.";
      if (err instanceof Anthropic.APIError) {
        const m = (err.error && err.error.error && err.error.error.message) || err.message || "";
        if (/credit balance/i.test(m)) return "Your Anthropic account is out of credits. Add some under Billing in the Console.";
        if (err.status === 529 || err.status === 503) return "Claude is busy right now. Try again in a moment.";
        return `The coach hit an error (${err.status || "?"}): ${m}`.trim();
      }
    }
    return "Couldn't load the AI coach. Check your connection, or keep going with the guided tips.";
  }

  /* ======================= Guided coach (offline) ======================= */

  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const list = (arr) => arr.map((x) => `“${x}”`).join(", ");

  function guided(stageKey, s) {
    const p = s.profile || {};
    const who = p.name ? `${p.name}, ` : "";
    const out = [];
    switch (stageKey) {
      case "you": {
        const t = triage(p);
        if (!p.stakes || !p.stuck) {
          out.push("Pick the options that fit best. They change how hard the coach pushes and which examples it uses.");
          out.push("First principles thinking is **slow and tiring**, so it's worth checking up front that this problem deserves it.");
        } else {
          out.push(`${who}${t.text}`);
          if (p.role === "Founder / business owner") out.push("A common founder trap: copying a competitor's pricing, model or roadmap without knowing why it works for *them*.");
          else if (p.role === "Student") out.push("A common student trap: choosing a path because family or friends did. It feels safe, but nobody has checked if it fits *you*.");
          else if (p.role === "Manager / leader") out.push("A common leader trap: keeping processes that exist only because they existed last year. Ask what each one is for.");
          else if (p.area === "Career") out.push("A common career trap: assuming you need a credential, when the people who hire may really want proof you can do the job.");
          else if (p.area === "Health & fitness") out.push("A common trap here: thinking it's all or nothing, like a full gym plan or nothing, when the facts usually need far less.");
          else if (p.area === "Money") out.push("A common money trap: accepting a price or a rule of thumb without breaking it into what you are really paying for.");
          else out.push("Watch for things you're doing *because others do them*. Those are where hidden assumptions live.");
        }
        const L = FP.lensesFor(p);
        const extra = [];
        if (L.has("systems")) extra.push("**Systems thinking**, because it keeps coming back or fixes have backfired");
        if (L.has("players")) extra.push("**Game theory**, because other people's choices shape the outcome");
        if ((p.shape || []).length) out.push(`Lenses for this problem: **first principles** always${extra.length ? ", plus " + extra.join(", and ") : ". The systems and players steps are optional, so skip them if they don't fit"}.`);
        else out.push("Tick what this problem is like. It tells the coach which of the three lenses to lean on.");
        break;
      }
      case "problem": {
        if (!s.problem) { out.push("Write the problem as one plain sentence: what's happening, and why it's a problem for you."); break; }
        const words = s.problem.trim().split(/\s+/).length;
        if (words > 35) out.push(`That's ${words} words. Try to cut it to one sentence of under 25. **Squeezing it down forces you to choose what the problem really is.**`);
        else out.push("Good, it's one sentence. Now read it as if someone else wrote it. Is it a *problem*, or a solution in disguise (“I need to…”)?");
        const j = FP.findTerms(s.problem + " " + s.simple, FP.JARGON);
        if (j.length) out.push(`Jargon alert: ${list(j)}. Words like these often cover the exact spot where understanding stops. What do you mean, concretely?`);
        if (!s.simple) out.push("Now explain it to a curious 12-year-old. Where you get stuck, or reach for a fancy word, is something you don't fully understand yet.");
        else if (s.simple.length > s.problem.length * 1.6) out.push("The plain version came out much longer. That often means there are several problems tangled together. Which one matters most?");
        else out.push("Compare the two versions. Did the simple one say something the first one hid?");
        break;
      }
      case "goal": {
        if (!s.goal) { out.push("Describe the *result* you want, as if it's already happened. Don't name the method. Ask: “What would be true if this were solved?”"); break; }
        const hits = FP.findTerms(s.goal, FP.SOLUTION_WORDS);
        if (hits.length) out.push(`This might have a solution baked in (${list(hits)}). That's the drill, not the hole. What would that thing *give* you? Write that instead.`);
        else out.push("No obvious solution baked in. That's a good sign.");
        out.push("Test it: can you think of **three very different ways** to reach this goal? If every idea looks like your first one, the goal is still too narrow.");
        break;
      }
      case "beliefs": {
        const n = (s.beliefs || []).length;
        if (n < 3) out.push("Aim for **at least 6–10 beliefs**. Include the obvious ones. They're the ones nobody questions. Use the starters if you get stuck.");
        else if (n < 6) out.push(`${n} so far. Keep going. Write the uncomfortable ones too: fears (“if I try, people will think…”), costs, rules you were taught, and what “everyone knows”.`);
        else out.push(`${n} beliefs on the page. Nice. Before you move on, add one about **time**, one about **money**, and one about **what other people expect**. These hide most often.`);
        const abs = (s.beliefs || []).filter((b) => FP.findTerms(b.text, FP.ABSOLUTES).length).length;
        if (abs) out.push(`${abs} of them use absolute words (can't, need, always…). These are often assumptions dressed up as facts.`);
        break;
      }
      case "sort": {
        const b = s.beliefs || [];
        const facts = b.filter((x) => x.kind === "fact").length;
        const unsorted = b.filter((x) => !x.kind).length;
        if (unsorted) out.push(`${unsorted} left to sort. Be strict: **if you haven't checked it yourself, it's an assumption**. From the inside, assumptions feel exactly like facts.`);
        if (b.length && facts / b.length > 0.6) out.push("That's a lot of facts. Pick your two “facts” you're most sure of and ask: *how do I actually know?* If the answer is “everyone says so”, move it.");
        const inh = b.filter((x) => x.kind === "inherited");
        if (inh.length) out.push("For each inherited rule, ask who first decided it, and why. But remember **Chesterton's fence**: find the reason before you tear the rule down. Sometimes the reason still holds.");
        if (!unsorted && b.length) out.push("Facts are your building blocks. Everything else is open to change, even if it has been done the same way for a long time.");
        break;
      }
      case "why": {
        const w = (s.whys || []).filter(Boolean);
        if (!w.length) out.push("Start with your problem and ask: *why does this happen?* Write the honest answer. Then ask why about that answer.");
        else if (s.whyRoot == null) out.push(`${w.length} level${w.length > 1 ? "s" : ""} deep. Keep asking until you reach something **you can change directly**. About five rounds is usually enough.`);
        else out.push("You've found something you can change directly. Check it: if you fixed it tomorrow, would the problem at the top go away, or just shrink?");
        if (w.some((x) => /lazy|bad at|not disciplined|disorgani[sz]ed|just me|i'm not/i.test(x))) out.push("Careful: an answer like “I'm lazy” or “I'm disorganised” is a label, not a cause. Ask why once more. In the keys story, the cause wasn't being disorganised. **The keys had no fixed place.**");
        break;
      }
      case "minimum": {
        const parts = (s.parts || []).filter((x) => x.name && +x.amount > 0);
        if (parts.length >= 2) {
          const tot = parts.reduce((a, x) => a + +x.amount, 0);
          const top = parts.slice().sort((a, b) => b.amount - a.amount)[0];
          out.push(`**${top.name}** takes ${Math.round((top.amount / tot) * 100)}% of the total. Is that the part you expected? The biggest cost is often not the one people expect.`);
        } else out.push("List the parts, with a rough cost for each in time, money or effort. Rough numbers are fine. You're looking for where the weight sits.");
        if (s.current && s.minimum) out.push("Look at the gap between *now* and *minimum*. Each piece in that gap is either a real need or a habit. Say which, out loud, for each one.");
        else out.push("Then ask: if you started from nothing, what's the **smallest version that would still do the job**?");
        break;
      }
      case "system": {
        const sy = s.system || {};
        if (!sy.pattern) out.push("Start with the **pattern**. Has this happened before? A one-off is an event. A repeat means the set-up is producing it, and fixing this one instance won't stop the next.");
        const blame = FP.findTerms(sy.structure, FP.BLAME);
        if (blame.length) out.push(`${list(blame)} describes a person, not a set-up. Ask what about the situation makes that behaviour the easy or rewarded option. **Blame the system before the person.** You can change a system.`);
        else if (sy.pattern && !sy.structure) out.push("Now the **structure**: what keeps producing that pattern? Look at defaults, schedules, rules, who decides, what gets measured, and what people are rewarded for.");
        if (!sy.reinforcing) out.push("Look for the loop: **the more ___, the more ___**. Problems that spiral, up or down, almost always have one.");
        else if (!sy.balancing) out.push("Now the pushback. What pulls things back to the old normal when you try to change them? This is why big plans often snap back after a few weeks.");
        if (!sy.leverage) out.push("Then the **leverage point**: a small change to a default, a rule, a schedule or what people can see. These usually beat trying harder. Ask *and then what?* twice before you trust it.");
        else if (FP.findTerms(sy.leverage, FP.WILLPOWER).length) out.push("That leverage point leans on willpower. Willpower runs out and set-ups last. What could you change so the right thing becomes the default?");
        else out.push("Good. Check it: does it change the set-up, or does it depend on someone remembering to try harder? And watch for a **delay**: if results take weeks to show, decide now how long you'll wait before judging it.");
        break;
      }
      case "players": {
        const pl = s.players || {};
        const named = (pl.list || []).filter((x) => x.name.trim());
        if (named.length < 2) out.push("List everyone whose choices affect this, including people who aren't in the room: a boss, a peer, a partner, a customer, a competitor, even a company with something to sell you.");
        if (named.some((x) => !x.wants.trim())) out.push("For each player, write what *they* want, from their side. If you can't, that's the gap. Ask them, or look at what they're measured and paid on. **Show me the incentive and I'll show you the outcome.**");
        if (pl.repeated === "repeated") out.push("You'll deal with them again, so **trust and reputation are worth more than winning this round**. Start cooperative, return what you get, and forgive quickly.");
        if (pl.repeated === "once") out.push("In a one-off game, goodwill counts for less. Rely on what's agreed, written down and checkable.");
        if (pl.sum === "fixed") out.push("Is it really a fixed pie? Most disagreements have more than one thing on the table: timing, scope, credit, risk. Look for something cheap for you that's valuable to them.");
        if (pl.sum === "grow") out.push("If the pie can grow, lead with the shared win. People defend their position hardest when they think they're losing.");
        if (!pl.equilibrium) out.push("Ask: **if everyone keeps doing what's best for them, where does this end up?** If the answer is *right where you are*, you've found why it's stuck. Pushing harder won't move it. Changing the game might.");
        if (!pl.batna) out.push("Know your **walk-away option**. The better your fallback if they say no, the less you need any one person's yes, and the calmer you'll be in the room.");
        if (pl.equilibrium && !pl.change) out.push("Change the game, not just your move: change the **payoffs** (what people are rewarded for), the **rules**, **who's involved**, or **how it's seen**.");
        break;
      }
      case "rebuild": {
        const facts = (s.beliefs || []).filter((b) => b.kind === "fact");
        if (!facts.length) out.push("You don't have any checked facts yet. Go back to Sort, or add 2–3 things you know for sure (numbers, things you've seen, things you've tested).");
        else out.push(`Build only from the ${facts.length} fact${facts.length > 1 ? "s" : ""} on the left, plus your goal. **Don't look at how others do it yet.** That comes after.`);
        const lev = (s.system || {}).leverage, chg = (s.players || {}).change;
        if (lev || chg) out.push(`You also found ${lev && chg ? "a leverage point and a way to change the game" : lev ? "a leverage point" : "a way to change the game"}. **Make at least one option use it.** Plans that change the set-up or the incentives tend to outlast plans that rely on trying harder.`);
        const filled = (s.options || []).filter(Boolean).length;
        if (filled < 3) out.push("Make the three options *truly different*: one that changes **what** you do, one that changes **how**, and one that drops a step everyone assumes is needed.");
        else out.push("Three options. Now compare them with how people usually do it. Anything you still disagree with after comparing is probably a real insight.");
        break;
      }
      case "stress": {
        if (!s.keyBelief) out.push("Pick the belief your favourite option **depends on most**. If it turns out to be false, the plan falls apart.");
        const st = s.stress || {};
        const answered = FP.FIVE_Q.filter((q) => st[q.k]).length;
        if (s.keyBelief && answered < 5) out.push(`${answered}/5 questions answered. Don't skip “What would prove it wrong?”. If nothing could, you haven't really checked it.`);
        if (/everyone|they say|people say|common knowledge|obvious/i.test(st.how || "")) out.push("Your answer to “How do I know?” leans on what others say. That's a strong sign it's an **assumption**.");
        if (answered === 5) out.push("Now decide honestly: is it a fact you've checked, or an assumption to test?");
        if (s.keyBelief && !(st.then && st.react)) out.push("Finish with the **ripple check**. *And then what?* catches fixes that backfire later. *How will the others respond?* catches plans that only work if nobody reacts.");
        break;
      }
      case "test": {
        const t = s.test || {};
        if (!t.how) out.push("Design the **smallest, cheapest** way to find out if your key belief is true, before you commit. Think days, not months, and pocket money, not savings.");
        if (t.how && !t.success) out.push("Set your pass line *before* you start. Otherwise you'll grade the result however you want.");
        if (t.how && t.success) out.push("Good test. Ask yourself: if it fails, what will I have lost? If the answer is “a lot”, make it smaller.");
        out.push("Asking basic questions and running tiny tests can feel naive. **Expect to feel awkward. Do it anyway.**");
        break;
      }
      case "blueprint": {
        const b = s.beliefs || [];
        const a = b.filter((x) => x.kind && x.kind !== "fact").length;
        out.push(`${who}you surfaced **${a} assumption${a === 1 ? "" : "s"}**, found ${plural(b.filter((x) => x.kind === "fact").length, "checked fact")}, and built ${plural((s.options || []).filter(Boolean).length, "option")} from them.`);
        const sy = s.system || {}, pl = s.players || {};
        if (sy.leverage) out.push(`Your leverage point: **${sy.leverage}**`);
        if ((pl.list || []).filter((x) => x.name).length) out.push(`You mapped ${(pl.list || []).filter((x) => x.name).length} players. Before you act, re-read their side once more.`);
        out.push("Your next move is the small test. Put it in your calendar now, while it's fresh. Then come back and update your facts with what you learn.");
        break;
      }
    }
    return out.join("\n\n");
  }

  function triage(p) {
    const s = p.stakes, k = p.stuck;
    if (s === "small" && k === "fresh") return { worth: false, text: "honest take: this might not need first principles. For small, easy-to-undo decisions, copying what works is often the smart move. You can still dig if you're curious." };
    if (s === "big") return { worth: true, text: "this is a big decision that's hard to undo, exactly where digging to the facts pays back many times over." };
    if (k === "stuck" || k === "tried") return { worth: true, text: "the usual answers haven't worked, which is the clearest sign it's time to stop copying and start reasoning." };
    return { worth: true, text: "this is worth some careful thought. It'll take about 10 minutes and could save you months." };
  }

  window.Coach = { streamCoach, guided, triage, summarize, SYSTEM_PROMPT };
})();
