<div align="center">

# Fathom

**See to the bottom of any problem.**

A 15-minute problem-solving coach that works through three lenses: **first principles**, **systems thinking** and **game theory**.

[**Try it live →**](https://kichoi37-byte.github.io/fathom-coach/) &nbsp;·&nbsp; [Install the Claude Skill](#use-it-as-a-claude-skill) &nbsp;·&nbsp; [How it works](#how-it-works)

![Fathom welcome screen](docs/welcome.jpg)

</div>

---

## Why Fathom

Most hard problems stay stuck for one of three reasons:

1. **We copy.** We solve the problem the way others did and inherit every hidden assumption along with their answer.
2. **We patch the symptom.** We fix this week's event and miss the set-up that keeps producing it.
3. **We forget the other players.** We make a plan that only works if nobody else reacts.

Fathom takes you through each of these in turn and ends with a one-page plan and a small, cheap test you can run this week. It's built for the decisions that matter: a strong disagreement with a stakeholder, a conflict of interest, a negotiation, a career move, or a problem that keeps coming back.

| Lens | Question it answers | Tools you'll use |
|---|---|---|
| **First principles** · *dig down* | What's actually true here? | Fact vs assumption sorting, Five Whys, the minimum version, the five questions that break an assumption, the Feynman test, Chesterton's fence |
| **Systems thinking** · *zoom out* | Why does this keep happening? | The iceberg (event → pattern → structure → mindset), reinforcing and balancing loops, delays, system traps, leverage points |
| **Game theory** · *read the game* | How will everyone else respond? | Players and incentives, equilibrium, one-off vs repeated games, fixed vs growing pie, walk-away option (BATNA), changing the game |

---

## How it works

Thirteen short steps in five phases. Four of them are optional, and Fathom recommends the systems and players steps when your answers on step 1 suggest they'll help.

| Phase | Steps |
|---|---|
| **1 · Understand** | **You:** your role, the stakes and what the problem is like, with an honest check of whether it's worth the effort · **The problem** in one sentence, plus the 12-year-old test · **The real goal** (the hole, not the drill) |
| **2 · Dig down** | **Beliefs:** write down everything you believe · **Sort:** fact, assumption or inherited rule · **Five whys** *(optional)* · **Parts & minimum** *(optional)* |
| **3 · Zoom out** | **The system** *(optional):* the iceberg, the loops and the leverage point · **The players** *(optional):* who wants what, the type of game, where it settles, and how to change it |
| **4 · Rebuild** | **Rebuild:** three options built from checked facts only · **Stress test:** five questions against the load-bearing belief, plus a ripple check (*and then what? how will the others respond?*) |
| **5 · Act** | **Small test:** a cheap experiment with a pass line set in advance · **Blueprint:** your one-page plan, ready to copy, download or print |

<table>
<tr>
<td width="50%"><img src="docs/systems.jpg" alt="The systems step: an iceberg, two feedback loops and a leverage point" /></td>
<td width="50%"><img src="docs/players.jpg" alt="The players step: a table of players, what they want and how they'll respond" /></td>
</tr>
<tr>
<td align="center"><sub><b>Zoom out:</b> the iceberg, the loops, the leverage point</sub></td>
<td align="center"><sub><b>Read the game:</b> players, incentives and where it settles</sub></td>
</tr>
</table>

### Things that make it feel alive

- **A coach at every step.** Instant guided tips react as you type. They flag jargon, a solution hidden in your goal, absolute words ("can't", "always"), blame on a person instead of a set-up, and leverage points that secretly rely on willpower.
- **An optional live AI coach.** Add your own Anthropic API key and Claude reads your answers, pushes back like a sharp mentor, and gives suggestions you can add in one click.
- **Worked example.** Load *Priya's case* in one click and click through a fully completed session. Priya is a head of product whose head of sales keeps promising custom features to close deals while outages drive customers away. It covers stakeholder influence, misaligned incentives and a strong disagreement with a peer.
- **Small touches:** a running count of assumptions uncovered, a cost-breakdown chart, real stories at every step, autosave and resume, keyboard shortcuts (<kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>Enter</kbd> to go to the next step), and a print stylesheet that prints just your blueprint.

---

## Two ways to use it

| | **Web app** | **Claude Skill** |
|---|---|---|
| Best for | Anyone. Share a link. | People who already use Claude |
| Setup | None. Open the page. | Upload once |
| Coaching | Guided tips, plus an optional live AI coach (your own key) | Fully conversational, using your Claude plan, no API key |
| Output | Blueprint: copy as text, download `.md`, or print to PDF | Blueprint in the chat |

### Use the web app

Open **[kichoi37-byte.github.io/fathom-coach](https://kichoi37-byte.github.io/fathom-coach/)**. That's it.

To run it locally, you don't need a build step or any dependencies:

```bash
git clone https://github.com/kichoi37-byte/fathom-coach.git
cd fathom-coach
python3 -m http.server 8000     # then open http://localhost:8000
```

You can also just double-click `index.html`.

### Use it as a Claude Skill

The skill in [`skill/fathom/`](skill/fathom/) teaches Claude to run the same flow as a conversation. It asks one question at a time, takes about 15 minutes, and ends with the same blueprint.

- **claude.ai or the Claude desktop app:** download [`fathom-skill.zip`](fathom-skill.zip), then go to **Settings → Capabilities → Skills → Upload skill**. Start a chat with something like *"I'm stuck on a disagreement with a colleague. Coach me through it."*
- **Claude Code:**
  ```bash
  cp -r skill/fathom ~/.claude/skills/
  ```
  Then ask Claude Code to coach you through a problem, or type `/fathom`.

---

## The live AI coach

Click **AI coach: off** in the top-right corner and paste an [Anthropic API key](https://platform.claude.com/settings/keys).

- It uses the official [Anthropic JS SDK](https://github.com/anthropics/anthropic-sdk-typescript), loaded only when needed, and calls the API straight from your browser. There's no server, and your key goes to Anthropic and nowhere else.
- Your key is kept in `sessionStorage`, or in `localStorage` only if you tick *Remember*.
- You can choose the model: Claude Opus 5.5 (default), Sonnet 5.5 or Haiku 5.5.
- Each visitor brings their own key, so hosting a public copy costs you nothing.

## Privacy

Your answers are saved only in your browser's `localStorage`. There are no accounts, no analytics and no backend.

## Ethics

Game theory is used here to **understand** people and find fair moves that both sides can live with. Neither the guided coach nor the AI coach will help anyone manipulate, deceive or coerce another person. Fathom is a thinking tool, not medical, legal or financial advice.

---

## Project layout

```
index.html                 app shell
css/styles.css             design: Geist / Geist Mono, cool neutrals, cobalt accent, print stylesheet
js/content.js              the three lenses, 13 steps, rules, heuristics, Priya's worked example
js/coach.js                guided coach + live AI coach (Anthropic SDK)
js/app.js                  screens, state, autosave, blueprint export
skill/fathom/
  SKILL.md                 the conversational coach
  references/method.md     the full method: all three lenses, stories and a worked example
fathom-skill.zip           ready to upload to Claude
docs/                      screenshots
SOURCES.md                 full citations and what's original
```

Everything is plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Contributing

Ideas, fixes and new worked examples are welcome. Open an issue or a pull request. If you add an example, keep it realistic and specific, and make sure it shows every lens it uses.

## The method and its sources

**The three-lens method is original to Fathom.** It sequences first principles, systems thinking and game theory (dig down, zoom out, read the game, then rebuild and test) so that each lens covers the blind spot of the one before. It recommends only the lenses that fit the problem. It turns the leverage point and the "change the game" moves into building blocks for the plan. And it extends the five-question stress test with a ripple check: *And then what?* and *How will the others respond?*

The tools inside each lens are well established, and credit belongs to their originators:

- **First principles:** the guide *How to Use First Principles Thinking to Solve Any Problem* is the primary source for the rules, the five questions and the stories. It builds on Aristotle, Toyota's Five Whys (Toyoda and Ohno), Chesterton's fence, the Feynman technique, Socratic questioning, inversion, Bezos's one-way and two-way doors, and [Farnam Street](https://fs.blog/first-principles/).
- **Systems thinking:** Donella Meadows (*Thinking in Systems*, "Leverage Points"), Jay Forrester (system dynamics), Peter Senge (*The Fifth Discipline*) and Daniel Kim (system archetypes), Garrett Hardin (the tragedy of the commons), and the iceberg model.
- **Game theory:** John Nash (equilibrium); Flood, Dresher and Tucker (the prisoner's dilemma); Robert Axelrod (*The Evolution of Cooperation*); Fisher, Ury and Patton (*Getting to Yes*, BATNA); Brandenburger and Nalebuff (*Co-opetition*, PARTS); Thomas Schelling (credible commitments); Goodhart's law; and Charlie Munger on incentives.

Full citations, including the source of every story, are in **[SOURCES.md](SOURCES.md)**. You can also see them in the app: **Sources & credits** in the footer. Priya's example is fictional and was written for Fathom.

## License

MIT. See [`LICENSE`](LICENSE).
