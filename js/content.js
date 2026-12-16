/* Fathom — content, heuristics and the worked example.
 * Three lenses:
 *  1. First principles: "How to Use First Principles Thinking to Solve Any Problem", plus Socratic questioning,
 *     Chesterton's fence, inversion, the Feynman test and one-way / two-way doors.
 *  2. Systems thinking: the iceberg model, feedback loops, delays, system traps ("fixes that fail",
 *     "shifting the burden") and leverage points (Donella Meadows).
 *  3. Game theory: players and payoffs, incentives, equilibrium, repeated vs one-shot games, positive-sum
 *     thinking, walk-away options (BATNA) and changing the game (Brandenburger & Nalebuff's PARTS). */
(function () {
  "use strict";

  const PHASES = [
    { key: "understand", label: "Understand" },
    { key: "dig", label: "Dig down" },
    { key: "zoom", label: "Zoom out" },
    { key: "rebuild", label: "Rebuild" },
    { key: "act", label: "Act" },
  ];

  // The three lenses, shown on the welcome screen and used to recommend optional steps
  const LENSES = [
    { k: "fp", name: "First principles", verb: "Dig down",
      line: "Break the problem down to what you know is true. Question everything you copied from others." },
    { k: "systems", name: "Systems thinking", verb: "Zoom out",
      line: "Find the loops, delays and set-ups that keep producing the problem, and the small change that shifts them." },
    { k: "players", name: "Game theory", verb: "Read the game",
      line: "Map who else is involved, what they want, and how they'll respond when you move." },
  ];

  // Every step: key, phase, short label, title, the rule shown on screen. Kickers are numbered below.
  const STAGES = [
    { key: "you", phase: "understand", short: "You", title: "First, who's solving this?",
      rule: "Copy for small, everyday decisions. Save deep thinking for the problems where you are stuck or where a lot is at stake." },
    { key: "problem", phase: "understand", short: "The problem", title: "Your problem, in one sentence",
      rule: "If you cannot explain something in plain words, you probably have not broken it down far enough." },
    { key: "goal", phase: "understand", short: "The real goal", title: "What do you really want?",
      rule: "Before you look for solutions, write down what you are really trying to achieve, in a way that does not mention any solution." },
    { key: "beliefs", phase: "dig", short: "Beliefs", title: "Empty your head", lens: "fp",
      rule: "Write down everything you believe about the problem, one belief per line." },
    { key: "sort", phase: "dig", short: "Sort", title: "Fact or assumption?", lens: "fp",
      rule: "Only count something as a fact if you have checked it yourself." },
    { key: "why", phase: "dig", short: "Five whys", title: "Ask why until you hit the bottom", lens: "fp", optional: true,
      rule: "Ask why it happened, then ask why about your answer. Stop when you reach something you can change directly." },
    { key: "minimum", phase: "dig", short: "Parts & minimum", title: "Find the minimum", lens: "fp", optional: true,
      rule: "Split the problem into its parts. Work out the smallest version that would still do the job, then ask why you are doing more than that." },
    { key: "system", phase: "zoom", short: "The system", title: "Zoom out: see the system", lens: "systems", optional: true,
      rule: "A problem that keeps coming back is usually produced by the set-up, not by one bad moment. Change the structure and the events change with it." },
    { key: "players", phase: "zoom", short: "The players", title: "Who else is in the game?", lens: "players", optional: true,
      rule: "People respond to what they are rewarded for, not to what you intend. Before you predict what someone will do, look at what they gain from doing it." },
    { key: "rebuild", phase: "rebuild", short: "Rebuild", title: "Rebuild from the facts",
      rule: "Design your answer from the facts alone. Compare it with how others do it only after it is finished." },
    { key: "stress", phase: "rebuild", short: "Stress test", title: "Stress-test the plan",
      rule: "Before you make a big decision, run the belief it depends on most through all five questions. Then ask: and then what?" },
    { key: "test", phase: "act", short: "Small test", title: "Test before you trust it",
      rule: "Find the one belief your new plan depends on most, and test it in a small, cheap way before you commit." },
    { key: "blueprint", phase: "act", short: "Blueprint", title: "Your Fathom blueprint",
      rule: "Expect to feel awkward when you ask the basic questions. Ask them anyway." },
  ];
  STAGES.forEach((s, i) => { s.kicker = `Step ${i + 1} · ${s.short}`; });
  // Step order before the systems and players steps existed, used to migrate saved sessions
  const OLD_KEYS = ["you", "problem", "goal", "beliefs", "sort", "why", "minimum", "rebuild", "stress", "test", "blueprint"];

  const ROLES = ["Student", "Professional", "Founder / business owner", "Manager / leader", "Creative", "Parent / caregiver", "Something else"];
  const AREAS = ["Career", "Business / product", "Money", "Health & fitness", "Learning", "Relationships", "Time & habits", "Other"];
  const STAKES = [
    { v: "small", label: "Small", sub: "Easy to undo" },
    { v: "meaningful", label: "Meaningful", sub: "Matters, can adjust" },
    { v: "big", label: "Big", sub: "Hard to undo" },
  ];
  const STUCK = [
    { v: "fresh", label: "Just starting", sub: "Haven't tried much" },
    { v: "tried", label: "Tried a few things", sub: "Nothing has worked" },
    { v: "stuck", label: "Totally stuck", sub: "Going in circles" },
  ];
  // "What's this problem like?" Each answer points at a lens
  const SHAPES = [
    { v: "copied", label: "Everyone does it the same way", lens: "fp" },
    { v: "recurring", label: "It keeps coming back", lens: "systems" },
    { v: "backfire", label: "Fixes made it worse", lens: "systems" },
    { v: "people", label: "Other people's choices matter", lens: "players" },
    { v: "deal", label: "A negotiation, rivalry or deal", lens: "players" },
  ];
  function lensesFor(profile) {
    const shape = (profile && profile.shape) || [];
    const set = new Set(["fp"]);
    for (const s of SHAPES) if (shape.includes(s.v)) set.add(s.lens);
    return set;
  }

  const BELIEF_STARTERS = [
    "I can't … because …",
    "I need … before I can …",
    "It has to …",
    "It costs …",
    "People like me …",
    "Everyone says …",
    "The way it's done is …",
    "If I try, … will happen",
  ];

  const FIVE_Q = [
    { k: "how", q: "How do I know this is true?", hint: "If the answer is “everyone says so”, it is an assumption." },
    { k: "where", q: "Where did this belief come from?", hint: "Many beliefs started with one person or one event, a long time ago." },
    { k: "who", q: "Who gains if I believe it?", hint: "A belief that makes money for someone else deserves a closer look." },
    { k: "wrong", q: "What would prove it wrong?", hint: "If nothing would, you have not really checked it." },
    { k: "ifnot", q: "What would I do if it were not true?", hint: "The answer often shows the option you have been ignoring." },
  ];
  // The ripple check: one systems question and one game-theory question, asked of the favourite plan
  const RIPPLE_Q = [
    { k: "then", q: "And then what?", hint: "Picture a month after it works. What changes next? Many quick fixes make the problem worse later.", lens: "systems" },
    { k: "react", q: "How will the others respond?", hint: "From their side, not yours. Does their reaction help the plan or undo it?", lens: "players" },
  ];

  // The iceberg: the problem is the event at the top; these are the layers beneath it
  const ICEBERG = [
    { k: "pattern", label: "Pattern", q: "Has this happened before? How often, and when?", ph: "e.g. Every time work gets busy, it's the first thing to go" },
    { k: "structure", label: "Structure", q: "What set-up keeps producing it?", ph: "Rules, schedules, layout, defaults, incentives, who decides what", hint: "Describe the situation, not a person's character." },
    { k: "mindset", label: "Mindset", q: "What belief keeps that set-up in place?", ph: "e.g. It only counts if it's done properly" },
  ];

  /* ---------- Heuristics (used by the guided coach when no AI key is set) ---------- */
  const JARGON = ["synergy", "leverage", "optimi", "paradigm", "scalab", "holistic", "bandwidth", "alignment", "framework",
    "strategic", "ecosystem", "stakeholder", "deliverable", "robust", "kpi", "roi", "best practice", "streamline", "disrupt",
    "actionable", "value-add", "value add", "circle back", "move the needle", "low-hanging", "operationaliz", "north star",
    "unlock", "empower", "seamless", "cutting-edge", "game-changer", "growth mindset", "monetiz", "omnichannel"];

  const SOLUTION_WORDS = ["buy", "get a ", "get an ", "hire", "build", "join", "course", "degree", "certificat", "gym",
    "app", "software", "tool", "quit", "move to", "switch to", "sign up", "subscribe", "mba", "bootcamp", "coach",
    "by using", "by getting", "through a", "via ", "need a ", "need an ", "install", "promotion", "raise", "loan"];

  const ABSOLUTES = ["always", "never", "can't", "cannot", "can not", "everyone", "everybody", "nobody", "no one",
    "should", "must", "have to", "has to", "need to", "needs to", "impossible", "only way", "too old", "too late",
    "too young", "not good at", "bad at", "not a ", "i'm not", "i am not", "won't", "will never", "all of them", "none of"];

  const INHERITED = ["that's how", "that is how", "always been", "always done", "supposed to", "the rule", "policy",
    "tradition", "normal", "usually", "everyone does", "people like me", "the way it", "industry standard", "expected"];

  // Words that describe a person's character rather than a set-up (systems step)
  const BLAME = ["lazy", "stupid", "useless", "bad at", "they just", "he just", "she just", "my fault", "their fault",
    "his fault", "her fault", "don't care", "doesn't care", "incompetent", "disorgani", "no discipline", "not disciplined",
    "weak", "selfish", "can't be bothered"];
  // Words that suggest willpower rather than structure (leverage point)
  const WILLPOWER = ["try harder", "more discipline", "be better", "just do", "force myself", "motivat", "willpower", "push through", "commit more"];

  function findTerms(text, list) {
    const t = " " + String(text || "").toLowerCase() + " ";
    const hits = [];
    for (const w of list) if (t.includes(w) && !hits.includes(w.trim())) hits.push(w.trim());
    return hits;
  }

  /* ---------- Worked example: Priya, a product lead in a stand-off with sales ---------- */
  const DEMO = {
    profile: { name: "Priya", role: "Manager / leader", area: "Business / product", stakes: "big", stuck: "tried",
      shape: ["people", "recurring", "copied"],
      context: "Head of product at a 200-person software company. Quarter ends in six weeks. I report to the CEO, as does the head of sales." },
    problem: "Our head of sales keeps promising custom features to close big deals, so my team never gets to fix the reliability problems that are losing us customers.",
    simple: "The sales boss keeps saying yes to new customers for things my team has to build. So we never fix what's broken, and the customers we already have are leaving.",
    goal: "Keep the customers we have and keep winning new ones, without my team's plans being rewritten every time a deal is on the line.",
    beliefs: [
      { text: "Sales will never agree to slow down a deal", kind: "assumption" },
      { text: "I need the CEO to take my side", kind: "assumption" },
      { text: "Outages are costing us more than custom features earn", kind: "assumption" },
      { text: "If I push back, I'll look like I'm blocking revenue", kind: "assumption" },
      { text: "Roadmap decisions belong to product, not sales", kind: "inherited", why: "Standard product-management advice. Here the CEO gave sales a say on purpose, to stay close to customers, and that reason may still hold." },
      { text: "Three of our top 20 customers left last quarter and named outages as the reason", kind: "fact" },
      { text: "Custom deal features took about 40% of my team's time last quarter", kind: "fact" },
      { text: "The head of sales is paid mainly on new bookings", kind: "fact" },
    ],
    whys: [
      "Because 40% of my team's time goes on custom work promised in deals.",
      "Because sales commits to features in contracts before product sees them.",
      "Because closing the deal is what sales is rewarded for, and nobody counts what a promise costs.",
      "Because there's no shared number for what a promise costs or what a lost customer costs.",
    ],
    whyRoot: 3,
    unit: "% of team time",
    parts: [
      { name: "Custom features promised in deals", amount: 40 },
      { name: "Planned roadmap", amount: 35 },
      { name: "Reliability fixes", amount: 15 },
      { name: "Escalations and re-planning meetings", amount: 10 },
    ],
    current: "Any feature promised in a deal goes straight onto the roadmap after the contract is signed, whatever it displaces.",
    minimum: "Only promises over $100k need product sign-off before signing. Everything else joins a quarterly queue.",
    system: {
      pattern: "Every quarter-end, three or four 'must-have' requests arrive and the reliability work slips again. Four quarters in a row now.",
      structure: "Sales is paid on bookings, product is judged on delivery dates, and nobody owns churn. Promises go into contracts before product sees them.",
      mindset: "A signed new deal is always worth more than a customer we already have.",
      reinforcing: "The more custom work we take on, the less we fix, the more customers leave, and the more pressure sales feels to close new deals with promises.",
      balancing: "Whenever I block a request, sales escalates to the CEO, who usually overrules me to protect the quarter.",
      leverage: "Put churn next to bookings on the leadership dashboard, and require product sign-off for any promise over $100k.",
    },
    players: {
      list: [
        { name: "Head of sales (Dan)", wants: "Hit the bookings target and his bonus", move: "Escalates to the CEO if I say no near quarter-end" },
        { name: "CEO", wants: "Growth, and a leadership team that isn't fighting", move: "Backs whoever protects this quarter's number" },
        { name: "My engineers", wants: "Fewer fire drills and work they're proud of", move: "Burn out or leave if it carries on" },
        { name: "Existing customers", wants: "A product that works", move: "Leave quietly at renewal" },
      ],
      repeated: "repeated",
      sum: "grow",
      equilibrium: "Sales keeps promising, I keep complying under protest, and the CEO keeps breaking ties in favour of the quarter. Everyone is acting sensibly for themselves, and churn keeps rising.",
      batna: "Take the churn numbers to the CEO and ask for a clear decision on priorities.",
      change: "Bring in the head of customer success as a third voice. Offer Dan a fast lane: deals with product sign-off get a guaranteed delivery date. Propose that part of sales commission depends on 12-month retention.",
    },
    options: [
      "Put what churn cost last quarter next to what custom features earned, review it with Dan before the CEO, and agree a cap on custom work together.",
      "Offer sales a fast lane: promises approved by product within 48 hours get a guaranteed date. Unapproved promises don't.",
      "Propose tying part of sales commission to 12-month retention, so both teams win from the same customers.",
    ],
    chosen: 0,
    keyBelief: "Outages are costing us more than custom features earn.",
    stress: {
      how: "I don't, for sure. Customer success says so, but I've never seen the two numbers side by side.",
      where: "Three exit interviews last quarter, and my own frustration.",
      who: "My team gains if it's true, which is exactly why I should check it carefully.",
      wrong: "If the revenue lost to outage-driven churn is smaller than the revenue from deals that needed custom features.",
      ifnot: "I'd stop fighting the custom work and ask for a separate, protected reliability budget instead.",
      then: "If sales accepts a cap, they may start promising 'soon' instead of dates. The cap has to be written into the deal process, not just agreed in a meeting.",
      react: "Dan will see a threat to his number unless he sees what's in it for him. The CEO will back whichever case comes with numbers.",
    },
    verdict: "assumption",
    test: {
      what: "Outages are costing us more than custom features earn.",
      how: "Pull the last two quarters: revenue lost to churn where outages were the stated reason, against revenue from deals that needed custom features. Check it with the head of customer success before showing anyone else.",
      when: "",
      success: "Churn losses are at least as big as the custom-feature revenue.",
      fail: "Drop the cap and ask for a protected reliability budget instead, and still offer the fast lane.",
    },
  };

  /* Stories shown in the "see an example" pop-outs */
  const STORIES = {
    you: "<b>Priya</b> runs product at a software company. Her head of sales keeps promising custom features to win deals, and her team never gets to fix the outages that lose customers. She has tried pushing back, and the stakes are high. Other people's choices matter, and it keeps coming back: <b>all three lenses fit.</b>",
    problem: "Priya's first sentence blamed a person. Her plain-words version, <em>“we never fix what's broken, and the customers we already have are leaving”</em>, shows the real problem: <b>where the team's time goes</b>, not Dan.",
    goal: "People don't want a drill. They want <b>a hole in the wall</b>. Priya's first goal was <em>“get sales to stop making promises”</em>. That's one route. The real goal is <em>keeping customers and winning new ones without the plan being rewritten every quarter.</em> That opens routes Dan could say yes to.",
    beliefs: "Priya's list mixes fears (<em>“I'll look like I'm blocking revenue”</em>), inherited rules (<em>“roadmaps belong to product”</em>) and a few hard facts: <em>three top customers left over outages; custom work took 40% of the team's time.</em>",
    sort: "A person who was “bad at maths” traced the belief to <b>one failed test at age twelve</b> and a teacher who sighed. That's the fact. “Bad at maths” was an assumption built on top of it. Priya's “outages cost more than custom work earns” felt like a fact, but she had <b>never seen the numbers.</b>",
    why: "Late for work → leaves 10 minutes late → spends them looking for keys → keys get put down in a different place every evening. <b>Root cause: the keys have no fixed place.</b> Priya's chain ends the same way: not a difficult colleague, but <b>no shared number for what a promise costs.</b>",
    minimum: "Someone spends every Friday afternoon on a ten-page report. The manager uses <b>three numbers</b> from it. Priya's minimum: only promises over $100k need sign-off. That is a handful of deals a quarter, not a new approval process.",
    system: "Priya's loop: <em>more custom work → fewer fixes → more customers leave → more pressure to close deals with promises.</em> And a balancing loop: every time she blocks a request, it is escalated and overruled. <b>Pushing harder only triggers the pushback.</b> Changing what the leadership team sees each week might not.",
    players: "The story goes that a colonial government paid a bounty for dead cobras, so people began <b>breeding cobras</b> to collect it. <b>People respond to the reward, not the intention.</b> Dan isn't the villain. He's paid on bookings, so promises are rational. Change what he's paid for, or give him a faster yes, and his behaviour changes too.",
    rebuild: "Rocket materials cost about <b>2%</b> of a finished rocket's price, so SpaceX built rockets from the raw materials instead of buying them more cheaply. Priya built her options from her facts and the incentives, not from <em>“product owns the roadmap”</em>. One of them, a fast lane for sales, gives Dan <b>more</b> of what he wants.",
    stress: "Priya's plan rests on <em>“outages cost more than custom work earns”</em>. Who gains if she believes it? <b>Her own team</b>, so she checks it twice. The ripple check: Dan will resist anything that looks like a threat to his number, so the proposal has to show what he gains.",
    test: "Someone plans to sell cakes from home, and everything rests on one belief: <em>neighbours will pay $30 a cake.</em> They test it at a weekend market before quitting their job. Priya's version: <b>two quarters of numbers, checked with customer success, before any meeting with Dan or the CEO.</b>",
    blueprint: "A family cut both ends off the ham for three generations. Grandma's pan had simply been too small. <b>When someone says “that's just how it's done”, ask who first decided it, and why.</b>",
  };

  window.FP = { PHASES, LENSES, STAGES, OLD_KEYS, ROLES, AREAS, STAKES, STUCK, SHAPES, lensesFor, BELIEF_STARTERS, FIVE_Q, RIPPLE_Q, ICEBERG,
    JARGON, SOLUTION_WORDS, ABSOLUTES, INHERITED, BLAME, WILLPOWER, findTerms, DEMO, STORIES };
})();
