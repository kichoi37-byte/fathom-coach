# First Principles Coach

**Stop copying. Start reasoning.** An interactive coach that takes you from a stuck problem to a tested plan in about 12 minutes. Along the way it breaks your problem down to the few things you know are true, then helps you build a better answer up from there.

It's based on the guide *How to Use First Principles Thinking to Solve Any Problem*, plus widely used practices: Socratic questioning, Chesterton's fence, inversion and the Feynman test.

There are two ways to use it:

| | **Web app** | **Claude Skill** |
|---|---|---|
| Best for | Anyone. Share a link. | People who already use Claude |
| Setup | None. Open the page. | Upload once to Claude |
| Coaching | Guided tips, plus an optional live AI coach (your own Anthropic API key) | Fully conversational, using your Claude plan, no API key |
| Output | One-page blueprint: copy, download `.md`, or print to PDF | Blueprint in the chat |

---

## The journey (11 short steps)

| Phase | Steps | From the guide |
|---|---|---|
| **Understand** | 1. You: who you are and what's at stake, with an honest "is this worth it?" check · 2. The problem in one sentence, plus the 12-year-old test · 3. The real goal (the hole, not the drill) | §1, §6, §10, §12 |
| **Break down** | 4. Brain dump of beliefs · 5. Sort each one: fact, assumption or inherited rule · 6. Five whys · 7. Parts and minimum | §2–5, §7, §8, §16 |
| **Rebuild** | 8. Three options built from facts only · 9. Five questions against the load-bearing belief | §9, §17 |
| **Act** | 10. A small, cheap test with a pass line set in advance · 11. Your blueprint | §11, §15 |

Engaging details: live flags for jargon, built-in solutions and absolute words ("can't", "always"); a running count of "assumptions uncovered"; a cost-breakdown chart; worked examples (Mark, Sara, the ham, the rocket) at every step; autosave and resume; and a full walk-through of Mark's case you can load in one click.

---

## Run the web app

**Locally:** no build step and no dependencies.

```bash
git clone https://github.com/kichoi37-byte/first-principles-coach.git
cd first-principles-coach
python3 -m http.server 8000     # then open http://localhost:8000
```

You can also just double-click `index.html`.

**Publish free with GitHub Pages:** go to the repo's **Settings → Pages**, then under **Source** choose *Deploy from a branch*, pick branch `main` and folder `/ (root)`, and save. Your coach will be live at `https://kichoi37-byte.github.io/first-principles-coach/`.

### The optional live AI coach

Click **AI coach: off** in the top-right corner and paste an [Anthropic API key](https://platform.claude.com/settings/keys). At every step the coach then reads your answers and pushes back: it finds hidden beliefs, challenges "facts" you haven't checked, and proposes options built from your facts. Its suggestions come with one-click **Add** / **Use this** buttons.

- It uses the official [Anthropic JS SDK](https://github.com/anthropics/anthropic-sdk-typescript), loaded only when needed, and calls the API straight from your browser. There's no server, and your key goes nowhere but Anthropic.
- The key is kept in `sessionStorage`, and in `localStorage` only if you tick *Remember*.
- The model is configurable: Claude Opus 5.5 (default), Sonnet 5.5 or Haiku 5.5.
- Because each visitor brings their own key, a public GitHub Pages deployment costs you nothing.

Your answers are saved only in your browser's `localStorage`.

---

## Install the Claude Skill

The skill lives in [`skill/first-principles-coach/`](skill/first-principles-coach/). It teaches Claude to run the same flow as a conversation: one question at a time, about 10–15 minutes, ending with the blueprint.

- **claude.ai or the Claude desktop app:** download [`first-principles-coach-skill.zip`](first-principles-coach-skill.zip), then go to **Settings → Capabilities → Skills → Upload skill**. Start a chat with something like *"I'm stuck on a problem. Coach me through it from first principles."*
- **Claude Code:** copy the folder into your skills directory:
  ```bash
  cp -r skill/first-principles-coach ~/.claude/skills/
  ```
  Then ask Claude Code to coach you through a problem, or type `/first-principles-coach`.

---

## Project layout

```
index.html                 app shell
css/styles.css             editorial paper-and-ink design, print stylesheet
js/content.js              steps, rules, heuristics, worked example
js/coach.js                guided coach + live AI coach (Anthropic SDK)
js/app.js                  screens, state, autosave, blueprint export
skill/first-principles-coach/
  SKILL.md                 the conversational coach
  references/method.md     the full method, stories and five questions
first-principles-coach-skill.zip   ready to upload to Claude
```

## Credits and license

The method and stories are summarised from *How to Use First Principles Thinking to Solve Any Problem*, with background from [Farnam Street on first principles](https://fs.blog/first-principles/) and the wider literature on Socratic questioning and Chesterton's fence. Code is released under the MIT license (see `LICENSE`).

*A thinking tool, not professional medical, legal or financial advice.*
