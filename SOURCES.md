# Sources and credits

Fathom stands on the shoulders of a lot of people. This page credits the ideas, frameworks and stories it uses, and is clear about what is original.

## What's original

The individual tools in Fathom are well established. **The method that combines them is original to this project:**

- **Three lenses in one sequence.** You dig down (first principles), then zoom out (systems thinking), then read the game (game theory), then rebuild and test. Each lens covers the blind spot of the one before. First principles can miss the set-up that keeps producing a problem. Systems thinking can miss that other people will respond. Game theory can take everyone's stated beliefs at face value.
- **Lens triage.** Step 1 asks what the problem is like ("keeps coming back", "other people's choices matter" and so on) and recommends only the lenses that fit, so a simple problem stays quick.
- **Lenses that feed the plan.** The leverage point and the "change the game" moves become building blocks for the rebuild step, so they shape the options themselves instead of being analysed and then forgotten.
- **The ripple check.** The five questions from the first-principles guide test the load-bearing belief. Fathom adds a second-order question from systems thinking ("And then what?") and a strategic one from game theory ("How will the others respond?").
- **The guided heuristics.** The live flags for jargon, solutions hidden in a goal, absolute words, blaming a person instead of a set-up, and leverage points that rely on willpower.
- **The blueprint format**, and the worked example of **Priya** (product vs sales), which is fictional and written for Fathom.

---

## Lens 1: First principles

**Primary source.** *How to Use First Principles Thinking to Solve Any Problem* (illustrated guide, PDF; no author listed). Fathom's first-principles steps, rules, the five questions that break an assumption, the one-page breakdown, the "copying vs reasoning" diagram on the home page (adapted), and these stories come from it: Mark and the gym, Sara and the $40,000 course, the "bad at maths" belief, the lost keys, the ten-page report, the cake business, and the ham cut to fit grandma's pan.

Ideas the guide draws on, and that Fathom also uses:

| Idea | Source |
|---|---|
| First principles as "the first basis from which a thing is known" | Aristotle, *Metaphysics* and *Posterior Analytics* |
| Five Whys | Sakichi Toyoda; Taiichi Ohno, *Toyota Production System: Beyond Large-Scale Production* (1978; English edition 1988) |
| Rocket materials as a small share of a rocket's price | Elon Musk's widely quoted account of SpaceX's early cost analysis (interviews, c. 2012) |
| "Explain it simply" (the Feynman technique) | Named after the physicist Richard Feynman. The technique as usually taught is a later popularisation of his approach. |
| Chesterton's fence | G. K. Chesterton, *The Thing* (1929) |
| Socratic questioning | Socrates via Plato's dialogues; Richard Paul & Linda Elder, *The Thinker's Guide to the Art of Socratic Questioning* (2006) |
| Inversion ("invert, always invert") | Carl Jacobi; popularised by Charlie Munger |
| One-way and two-way door decisions | Jeff Bezos, Amazon letter to shareholders (2015) |
| First principles as a practical habit | Farnam Street, ["First Principles: The Building Blocks of True Knowledge"](https://fs.blog/first-principles/) |

## Lens 2: Systems thinking

| Idea used in Fathom | Source |
|---|---|
| Stocks, flows, feedback loops, delays; systems thinking as a whole | Donella H. Meadows, *Thinking in Systems: A Primer* (2008) |
| Leverage points | Donella H. Meadows, ["Leverage Points: Places to Intervene in a System"](https://donellameadows.org/archives/leverage-points-places-to-intervene-in-a-system/) (1999) |
| Feedback-loop modelling (system dynamics) | Jay W. Forrester, *Industrial Dynamics* (1961) |
| Reinforcing and balancing loops; system archetypes ("fixes that fail", "shifting the burden", "limits to growth", "escalation") | Peter M. Senge, *The Fifth Discipline* (1990); Daniel H. Kim, *Systems Archetypes I* (Pegasus Communications, 1992) |
| Tragedy of the commons | Garrett Hardin, "The Tragedy of the Commons", *Science* (1968) |
| The iceberg model (events, patterns, structures, mental models) | A widely used teaching tool in the systems-thinking community, often credited to Michael Goodman and Innovation Associates. Its exact origin is unclear. |
| Story: new road lanes fill up again (induced demand) | Gilles Duranton & Matthew A. Turner, "The Fundamental Law of Road Congestion", *American Economic Review* (2011) |

## Lens 3: Game theory and strategic thinking

| Idea used in Fathom | Source |
|---|---|
| Equilibrium (no one gains by changing their move alone) | John F. Nash, "Equilibrium Points in n-Person Games", *PNAS* (1950) |
| The prisoner's dilemma | Merrill Flood & Melvin Dresher (RAND, 1950); named and framed by Albert W. Tucker |
| Repeated games, tit-for-tat, "start cooperative, reciprocate, forgive" | Robert Axelrod, *The Evolution of Cooperation* (1984); tit-for-tat strategy by Anatol Rapoport |
| Walk-away option (BATNA); separate the people from the problem; interests, not positions | Roger Fisher, William Ury & Bruce Patton, *Getting to Yes* (1981) |
| Changing the game (PARTS: players, added values, rules, tactics, scope); positive-sum thinking | Adam M. Brandenburger & Barry J. Nalebuff, *Co-opetition* (1996) and "The Right Game", *Harvard Business Review* (1995) |
| Credible commitments and signals | Thomas C. Schelling, *The Strategy of Conflict* (1960) |
| "Show me the incentive and I'll show you the outcome" | Charlie Munger, often quoted; see "The Psychology of Human Misjudgment" (1995 talk), in *Poor Charlie's Almanack* (2005) |
| "When a measure becomes a target, it ceases to be a good measure" | Charles Goodhart (1975); this wording is Marilyn Strathern's (1997) |
| Story: the cobra bounty ("the cobra effect") | Popularised by economist Horst Siebert, *Der Kobra-Effekt* (2001). The historical event is unverified, so Fathom tells it as "the story goes". |

## The live AI coach

The optional AI coach uses [Claude](https://www.anthropic.com/claude) through the official [Anthropic JavaScript SDK](https://github.com/anthropics/anthropic-sdk-typescript). It is prompted with the method above.

## Design and code

- Typefaces: [Geist and Geist Mono](https://vercel.com/font) by Vercel, served by Google Fonts (SIL Open Font License).
- Code: MIT license. See [`LICENSE`](LICENSE).

---

*Spotted a missing or wrong credit? Please open an issue. Getting attribution right matters.*
