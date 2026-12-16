/* First Principles Coach — the coach.
 * Two engines:
 *  1. Guided coach (offline): deterministic feedback built from the guide's rules and simple text heuristics.
 *  2. Live AI coach (optional): Claude via the official Anthropic TypeScript/JS SDK, called straight from the browser
 *     with the user's own key, so no server is needed. */
(function () {
  "use strict";
  const FP = window.FP;

  /* ======================= Live AI coach ======================= */

  const SYSTEM_PROMPT = `You are the First Principles Coach: a warm, sharp, plain-spoken thinking partner who helps one person solve one real problem by reasoning from first principles instead of copying what others do.

## The method you coach (from "How to Use First Principles Thinking to Solve Any Problem")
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
12. When not to use it. Copy for small, everyday decisions. Dig when the person is stuck, when the decision is big and hard to undo, or when everyone does something without being able to say why.
13. It feels awkward to ask basic questions. That feeling usually means nobody has checked in a long time.
14. The five questions that break an assumption: How do I know this is true? Where did this belief come from? Who gains if I believe it? What would prove it wrong? What would I do if it were not true?

## Other good practice you may use
- Socratic questioning: clarify, probe assumptions, ask for evidence, look at other viewpoints, look at consequences.
- Chesterton's fence: before removing an inherited rule, find out why it was put there. Sometimes the reason still holds.
- Inversion: ask what would guarantee failure, then avoid it.
- Two-way vs one-way doors: move fast on decisions that are easy to undo, slow down on ones that are not.
- Don't throw away analogy completely. Once the answer is built, it is useful to compare it with what others do.

## How you talk
- Speak to the person directly, as "you". Use their name sparingly, if you have it.
- Fit your examples and language to who they are (role, area, stakes).
- Be brief: usually 60–140 words unless the task asks for a list. No preamble, no flattery, no summarising what they just said back to them.
- Use plain words. No jargon, no exclamation marks, no emojis.
- Be honest. If something they call a fact is an assumption, say so kindly and say why. If the method is overkill for their problem, say that too.
- Ground every point in what they actually wrote. Never invent facts about their life. If you need a fact, ask for it.
- Formatting: short paragraphs. Use "- " for bullets and **bold** for at most one or two key phrases. When the task asks for suggestions, put each on its own line starting with "+ " and nothing else on that line.
- End with at most one question, and only when it moves them forward.
- If the problem involves a risk to someone's safety or health, or a crisis, put care first: suggest talking to a qualified person or local emergency services, then keep helping where it is appropriate.`;

  const STAGE_TASKS = {
    you: "They have just told you who they are and what kind of problem this is. In 2–4 sentences: say honestly whether first principles thinking is worth the effort here (stuck? big and hard to undo? everyone does it without knowing why?), and name one trap people in their situation often fall into. End with one question to help them write the problem sharply in the next step.",
    problem: "Review their one-sentence problem and their plain-words version. Is it a single specific problem, in plain words, with no solution built in? Point out any jargon or vagueness, or any place where the plain version shows a gap in their understanding. Then give one sharper rewrite on a line that starts with \"Try: \". End with one probing question.",
    goal: "Check whether their real goal names a solution (the drill) rather than the outcome (the hole). Give 1–2 rewrites that remove any solution, each on its own line starting with \"+ \". Then, in one sentence, name a couple of very different routes to the goal that their first framing was hiding.",
    beliefs: "Look at their beliefs about the problem. Find 4–6 beliefs they probably hold but have not written down: hidden assumptions, inherited rules, unstated limits, fears. Phrase each in the first person, as they would say it, on its own line starting with \"+ \". Before the list, write one sentence on the pattern you see in what they did write.",
    sort: "They have sorted their beliefs into facts, assumptions and inherited rules. Challenge any \"fact\" that they probably have not checked themselves, and say which of the five questions shows it. Name the single assumption that looks most load-bearing, the one that, if false, changes everything. For any inherited rule, add a Chesterton's fence note: what might the original reason have been, and does it still apply?",
    why: "Look at their chain of whys. Has it reached something they can change directly? If not, suggest 2–3 candidate answers for the next \"why?\", each on its own line starting with \"+ \". If it has, confirm the root cause in one sentence and say what direct change it points to.",
    minimum: "Look at where the cost (time, money or effort) goes, and at their current version and minimum version. Point out where the cost piles up and whether it is need or habit. Propose an even smaller minimum that would still do the job, on a line that starts with \"Try: \".",
    rebuild: "Using ONLY their checked facts, their real goal and their root cause (not their assumptions), propose three distinct ways to solve the problem. Make them truly different, not three versions of one idea. Put each on its own line starting with \"+ \", in under 30 words each. Then say in one or two sentences which you would test first, and why.",
    stress: "Run their key belief through the five questions, using their answers. Give a clear verdict: a checked fact, or an assumption to test. Then name the cheapest, fastest way to find out, in under 25 words, on a line starting with \"Try: \".",
    test: "Tighten their small test. Can it be cheaper, faster or more honest? Does it have a clear pass or fail line set in advance? Suggest a better version only if there is one, on a line starting with \"Try: \". Name one way they might fool themselves when they read the result. Remind them that feeling awkward is normal.",
    blueprint: "Write the coach's final read of their whole session, using these four short headings in this order: ### What you discovered, ### The assumption that mattered most, ### Your next 48 hours, ### Watch out for. Use 1–3 sentences or bullets under each heading, specific to them. Keep the whole thing under 220 words.",
  };

  function summarize(s) {
    const L = [];
    const p = s.profile || {};
    L.push("## Who they are");
    L.push(`- Name: ${p.name || "(not given)"}`);
    L.push(`- Role: ${p.role || "?"}; problem area: ${p.area || "?"}`);
    L.push(`- Stakes: ${p.stakes || "?"}; how stuck: ${p.stuck || "?"}`);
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
    const opts = (s.options || []).filter(Boolean);
    if (opts.length) {
      L.push("\n## Options rebuilt from facts");
      (s.options || []).forEach((o, i) => o && L.push(`${i + 1}. ${o}${s.chosen === i ? "  <- favourite" : ""}`));
    }
    if (s.keyBelief) {
      L.push(`\n## Key (load-bearing) belief\n${s.keyBelief}`);
      const st = s.stress || {};
      for (const q of FP.FIVE_Q) if (st[q.k]) L.push(`- ${q.q} ${st[q.k]}`);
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
      case "rebuild": {
        const facts = (s.beliefs || []).filter((b) => b.kind === "fact");
        if (!facts.length) out.push("You don't have any checked facts yet. Go back to Sort, or add 2–3 things you know for sure (numbers, things you've seen, things you've tested).");
        else out.push(`Build only from the ${facts.length} fact${facts.length > 1 ? "s" : ""} on the left, plus your goal. **Don't look at how others do it yet.** That comes after.`);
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
        out.push(`${who}you surfaced **${a} assumption${a === 1 ? "" : "s"}**, found ${b.filter((x) => x.kind === "fact").length} checked facts, and built ${(s.options || []).filter(Boolean).length} options from them.`);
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
