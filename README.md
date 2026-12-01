# Failing Forward Guides

Interactive "[Topic] for Fail-ers" guides. First up: **Biking for Fail-ers**, an explorable road bike.

Vite + React + TypeScript + Tailwind v4. Static site, no backend, deploys to Netlify.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + build + per-topic share pages → dist/
npm run preview    # serve the production build
npm run og         # regenerate social share images in public/og/
```

## Project layout

```
src/
  topics/
    types.ts            ← the schema (Part, TopicMeta, Pick…)
    registry.ts         ← every topic on the hub, live or "coming soon"
    bikes/
      topic.json        ← title, copy, systems (filters), viewBox, checklist
      parts.json        ← one entry per part: all the card copy + hotspot position
      quiz.json         ← the quiz question bank (optional; adds /bikes/quiz)
      BikeIllustration.tsx  ← the hand-drawn SVG, one <g> per part
      index.ts          ← glues the three together
  components/           ← generic: IllustrationStage (bike + hotspots), PartExplorer, DetailCard, BottomSheet…
  pages/                ← HubPage, TopicPage, QuizPage, NotFound
scripts/
  generate-og.mjs       ← builds public/og/og-home.png + og-<slug>.png
  postbuild.mjs         ← writes dist/<slug>/index.html with that topic's meta tags
```

## Writing copy

Everything on the site should sound like me talking to you. Read [docs/VOICE.md](docs/VOICE.md) before writing or editing any text.

## Add your failure notes

Open `src/topics/bikes/parts.json`, find the part, and fill in `myFailureNote`:

```json
{
  "id": "pedals",
  "name": "Pedals (Clipless)",
  ...
  "myFailureNote": "Tipped over at a red light in front of an entire café. Twice."
}
```

Leave it as `""` and the card shows a placeholder. Save, and the dev server updates instantly. Commit and push, and Netlify redeploys.

## Write quiz questions

The quiz lives at `/bikes/quiz` and reads `src/topics/bikes/quiz.json`. A quick round picks 10 random questions; answer order is shuffled every time. Four kinds:

```jsonc
// Find it: tap the part on the bike, then (optionally) a follow-up
{ "id": "find-stem", "kind": "locate", "prompt": "Find the stem.",
  "answer": ["stem"],                       // part ids that count as correct
  "explanation": "Shown after they answer.",
  "followUp": { "prompt": "Swapping to a shorter stem mainly changes…",
                "options": ["CORRECT ANSWER FIRST", "wrong", "wrong", "wrong"],
                "explanation": "…" } }

// Diagnose: a symptom; tap the culprit (several parts can be correct)
{ "id": "diag-creak", "kind": "diagnose", "prompt": "…", "answer": ["pedals", "crankset"], "explanation": "…" }

// Name it: a part lights up, pick its name
{ "id": "id-hub", "kind": "identify", "part": "hubs", "prompt": "What's the highlighted part?",
  "options": ["Hub", "Bottom bracket", "Disc rotor", "Cassette"], "explanation": "…" }

// Know it: concept question; `part` is highlighted for context and linked in "Learn more"
{ "id": "c-tubeless", "kind": "choice", "part": "tires", "prompt": "…", "options": ["CORRECT FIRST", "…"], "explanation": "…" }
```

Rules: **the correct option is always first** (it's shuffled on screen), ids must be unique, and part ids must exist in `parts.json`. Good distractors are things a beginner would genuinely mix up (cassette vs. chainring, headset vs. bottom bracket). That's what keeps it from being a gimme quiz.

## Add a new topic (e.g. Swimming)

1. **Copy the folder:** `src/topics/bikes` → `src/topics/swimming`.
2. **Edit `topic.json`:** `slug` (becomes the URL, `/swimming`), `title` ("Swimming for Fail-ers"), copy, `systems` (the filter chips), and `viewBox`. Remove `checklist` / `addonSystem` if you don't need them.
3. **Edit `parts.json`:** one object per part. `id` is the deep-link hash (`/swimming#goggles`), `system` must match a system id, and `hotspot` is an `{x, y}` inside your viewBox.
4. **Draw the illustration** (rename `BikeIllustration.tsx`). Wrap each part in `<g {...part('goggles', 'light')}>` and use `currentColor` for anything that should glow when highlighted. Tones: `light | mid | dark | tire`. Optional: `className="draw" pathLength={1}` on a stroke for the draw-on intro.
5. *(Optional)* add a `quiz.json` and import it in `index.ts` as `quiz`. That gives you `/swimming/quiz` for free.
6. **Register it** in `src/topics/registry.ts`: replace the `coming-soon` entry with
   `{ status: 'live', slug: 'swimming', topic: swimming, icon: 'swim' }`.
7. Run `npm run og` to generate its share image, then commit.

No component changes needed. The explorer, cards, filters, list, deep links and share-page meta all come from the data.

## Adding product picks later

The schema already supports it. Add a `picks` array to any part and a "My picks" block appears on its card:

```json
"picks": [
  { "name": "…", "why": "…", "priceRange": "$$", "tag": "Best value", "url": "https://…" }
]
```

## Deploy to Netlify

`netlify.toml` already sets the build command (`npm run build`), the publish folder (`dist`), Node 22 and the SPA redirect.

**Option A: GitHub + Netlify (recommended, auto-deploys on every push)**

1. Create an empty repo on GitHub (no README), then:
   ```bash
   git remote add origin https://github.com/<you>/failing-forward-guides.git
   git push -u origin main
   ```
2. In Netlify: **Add new site → Import an existing project → GitHub**, pick the repo. The settings are read from `netlify.toml`, so just hit **Deploy**.
3. **Site configuration → Change site name** to something like `failingforwardguides` (your URL becomes `failingforwardguides.netlify.app`).
4. Trigger one more deploy (**Deploys → Trigger deploy**) so share links use the final URL. Netlify passes the site URL to the build as `$URL`.

**Option B: Netlify CLI (manual deploys)**

```bash
npm install -g netlify-cli
netlify login          # opens your browser
netlify init           # create a new site (or `netlify link` to an existing one)
netlify deploy --build --prod
```

With the CLI, set the share-link URL yourself: `SITE_URL=https://<your-site>.netlify.app netlify deploy --build --prod`.

**Check your share cards** after deploying by pasting the link into https://www.opengraph.xyz.
