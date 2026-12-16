/* First Principles Coach — content, heuristics and the worked example.
 * Rules and stories follow "How to Use First Principles Thinking to Solve Any Problem",
 * plus widely used practices: Socratic questioning, Chesterton's fence, inversion,
 * the Feynman test and one-way / two-way door decisions. */
(function () {
  "use strict";

  const PHASES = [
    { key: "understand", label: "Understand" },
    { key: "breakdown", label: "Break down" },
    { key: "rebuild", label: "Rebuild" },
    { key: "act", label: "Act" },
  ];

  // Every step: key, phase, title, kicker, the rule shown on screen (quoted from the guide where possible)
  const STAGES = [
    { key: "you", phase: "understand", title: "First, who's solving this?", kicker: "Step 1 · You",
      rule: "Copy for small, everyday decisions. Save first principles thinking for the problems where you are stuck or where a lot is at stake." },
    { key: "problem", phase: "understand", title: "Your problem, in one sentence", kicker: "Step 2 · The problem",
      rule: "If you cannot explain something in plain words, you probably have not broken it down far enough." },
    { key: "goal", phase: "understand", title: "What do you really want?", kicker: "Step 3 · The real goal",
      rule: "Before you look for solutions, write down what you are really trying to achieve, in a way that does not mention any solution." },
    { key: "beliefs", phase: "breakdown", title: "Empty your head", kicker: "Step 4 · Beliefs",
      rule: "Write down everything you believe about the problem, one belief per line." },
    { key: "sort", phase: "breakdown", title: "Fact or assumption?", kicker: "Step 5 · Sort",
      rule: "Only count something as a fact if you have checked it yourself." },
    { key: "why", phase: "breakdown", title: "Ask why until you hit the bottom", kicker: "Step 6 · Five whys",
      rule: "Ask why it happened, then ask why about your answer. Stop when you reach something you can change directly.", optional: true },
    { key: "minimum", phase: "breakdown", title: "Find the minimum", kicker: "Step 7 · Parts & minimum",
      rule: "Split the problem into its parts. Work out the smallest version that would still do the job, then ask why you are doing more than that.", optional: true },
    { key: "rebuild", phase: "rebuild", title: "Rebuild from the facts", kicker: "Step 8 · Rebuild",
      rule: "Once you have the facts, design your answer from them alone. Compare it with how others do it only after it is finished." },
    { key: "stress", phase: "rebuild", title: "Stress-test the load-bearing belief", kicker: "Step 9 · Five questions",
      rule: "Before you make a big decision, run the belief it depends on most through all five questions." },
    { key: "test", phase: "act", title: "Test before you trust it", kicker: "Step 10 · Small test",
      rule: "Find the one belief your new plan depends on most, and test it in a small, cheap way before you commit." },
    { key: "blueprint", phase: "act", title: "Your first-principles blueprint", kicker: "Step 11 · Blueprint",
      rule: "Expect to feel awkward when you ask the basic questions. Ask them anyway." },
  ];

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

  function findTerms(text, list) {
    const t = " " + String(text || "").toLowerCase() + " ";
    const hits = [];
    for (const w of list) if (t.includes(w) && !hits.includes(w.trim())) hits.push(w.trim());
    return hits;
  }

  /* ---------- Worked example: Mark (from the guide, Section 13) ---------- */
  const DEMO = {
    profile: { name: "Mark", role: "Professional", area: "Health & fitness", stakes: "meaningful", stuck: "stuck" },
    problem: "I want to get fit, but I work long hours and have no time to exercise.",
    simple: "I want my body to be stronger and to have more energy, but my days already feel full.",
    goal: "Be stronger and fitter, in a way that fits into the week I actually have.",
    beliefs: [
      { text: "Getting fit means going to a gym", kind: "assumption" },
      { text: "Each session needs to be about an hour", kind: "assumption" },
      { text: "I need to train four times a week", kind: "assumption" },
      { text: "Serious people have a trainer and a program", kind: "inherited", why: "Gym culture and ads. A trainer is one way to get structure, not a requirement." },
      { text: "Muscles get stronger when they work against resistance that slowly gets harder", kind: "fact" },
      { text: "The heart gets fitter when it is made to work hard for a while", kind: "fact" },
      { text: "I have about 20 free minutes most evenings", kind: "fact" },
    ],
    whys: [
      "Because I do no exercise at all right now.",
      "Because I can't fit my gym plan into my week.",
      "Because the plan needs about six hours a week once you count the drive.",
      "Because I copied the plan from what gym regulars do, not from what my body needs.",
    ],
    whyRoot: 3,
    unit: "hours / week",
    parts: [
      { name: "Driving to and from the gym", amount: 2 },
      { name: "Changing and showering", amount: 1 },
      { name: "Actual training", amount: 3 },
    ],
    current: "Four one-hour gym sessions a week plus the drive: about 6 hours.",
    minimum: "Three 20-minute bodyweight sessions at home, each a little harder than the last: 1 hour.",
    options: [
      "20-minute bodyweight circuits at home, three evenings a week, adding reps each time.",
      "Cycle to work twice a week and do two 15-minute strength sessions.",
      "Lunchtime stair intervals and push-ups, 15 minutes, four days a week.",
    ],
    chosen: 0,
    keyBelief: "I will actually do 20 minutes at home without a gym to go to.",
    stress: {
      how: "I don't. I've never tried a home routine.",
      where: "From one bad January when I bought a mat and never used it.",
      who: "Gyms and fitness apps gain if I believe I need them to stay consistent.",
      wrong: "If I do 5 of 6 sessions in the next two weeks, it's wrong.",
      ifnot: "I'd stop waiting for a free hour and start tonight.",
    },
    verdict: "assumption",
    test: {
      what: "I will actually do 20 minutes at home without a gym to go to.",
      how: "Do 20-minute sessions on Mon, Wed and Fri evenings for two weeks, with a note on the fridge.",
      when: "",
      success: "I do at least 5 of 6 sessions and my reps go up.",
      fail: "Try option 2 (cycling) and look at what got in the way.",
    },
  };

  /* Stories from the guide, shown in the "see an example" pop-outs */
  const STORIES = {
    you: "<b>Mark</b> wants to get fit but works long hours. He has tried and failed several times, so he is <em>stuck</em>. That makes it a good problem to dig into. Boiling an egg is not.",
    problem: "Mark's first sentence: <em>“I want to get fit, but I work long hours and have no time.”</em> Explained to a 12-year-old: <em>“I want to be stronger, but my days feel full.”</em> The simple version already hints that “no time” might not be the real issue.",
    goal: "People don't want a drill. They want <b>a hole in the wall</b>. Mark doesn't want a gym membership. He wants <em>to be stronger and fitter, in a way that fits the week he actually has.</em>",
    beliefs: "Mark's list: <em>I need a gym. I need an hour. I need four sessions. Serious people have a trainer. Muscles grow against rising resistance. I have 20 free minutes most evenings.</em>",
    sort: "A person who was “bad at maths” traced the belief to <b>one failed test at age twelve</b> and a teacher who sighed. That's the fact. “Bad at maths” was an assumption built on top of it.",
    why: "Late for work → leaves 10 minutes late → spends them looking for keys → keys get put down in a different place every evening. <b>Root cause: the keys have no fixed place.</b> A bowl by the door fixes it.",
    minimum: "Someone spends every Friday afternoon on a ten-page report. The manager uses <b>three numbers</b> from it. The minimum version takes 20 minutes. The other three hours go into pages nobody reads.",
    rebuild: "Rocket materials cost about <b>2%</b> of a finished rocket's price. So SpaceX didn't try to buy rockets more cheaply. It built them from the raw materials. Sara skipped a $40,000 course and ran <b>one free marketing project</b> she could show in interviews.",
    stress: "Sara's key belief: <em>“I need a qualification to get hired.”</em> She tested it by reading 30 job listings and talking to two people who hire. What they actually want is <b>proof that a candidate can bring in customers.</b>",
    test: "Someone plans to sell cakes from home, and everything rests on one belief: <em>neighbours will pay $30 a cake.</em> Before quitting their job, they sell at a weekend market a few times. If nobody buys, they've lost a few weekends, not their income.",
    blueprint: "A family cut both ends off the ham for three generations. Grandma's pan had simply been too small. <b>When someone says “that's just how it's done”, ask who first decided it, and why.</b>",
  };

  window.FP = { PHASES, STAGES, ROLES, AREAS, STAKES, STUCK, BELIEF_STARTERS, FIVE_Q, JARGON, SOLUTION_WORDS, ABSOLUTES, INHERITED, findTerms, DEMO, STORIES };
})();
