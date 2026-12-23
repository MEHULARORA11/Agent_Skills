# Build a private bundle

This recipe produces the portable content. [Native views](native-views.md) add custom behaviour and scoped styling outside the article directory. Use [release](release.md) for the complete transaction.

Set `SKILL` to the absolute directory containing this SKILL.md. Use Node 22+ and dependencies from the adjacent lockfile. The installer prepares these. If copied manually run `npm ci --ignore-scripts --no-audit --no-fund --prefix "$SKILL/scripts"` once. Use a private directory outside all repositories, for example `mktemp -d`, with no shared synchronisation. Keep only sanitised material there. The skill never needs the original transcript on disk.

For a new interactive blog use [the manuscript workflow](design-process.md). Supply meta and aiNote once, then put each object below in an experiment’s component field. `scripts/design.mjs` assembles the manuscript and these objects into the lower-level parts format. The legacy `lesson.mjs` interface still accepts a UTF-8 JSON plan with meta, aiNote and parts in reading order. A part can be Markdown prose or one of the seven lesson objects.

The `meta` object contains `id`, `slug`, `title`, `description`, `tags`, `learningObjective` and `estimatedExplorationMinutes`. Add a truthful top-level `aiNote`. The compiler derives the tier, status, disclosures and contract version. Supply the public `component` fields from the live contract. Use the current subject's vocabulary and independently verified values. For exact keys and bounds inspect [contract.mjs](../scripts/contract.mjs) and the site registry.

Design the plan from the conversation. Put sources in Markdown prose near the claim. Use quoted keys, no comments and no callbacks. Keep notes and explain plain text. No imports, exports, raw HTML, spreads, JavaScript expressions or arbitrary component names.

- ID up to 64 and slug up to 96 lowercase letters, digits or separating hyphens. Title 1–110 plain characters, description 20–220. Use only distinct approved tags from technology, design, ideas, or an empty array. No invented taxonomy. Objective 20–240 when interactive. Exploration time 1–30 whole minutes for tier 2. AI note 20–500.
- Every object needs kind, unique id, title (1–120) and explain (20–1600). Supply data for every object except Compare. All data objects have schemaVersion 1 and source containing “synthetic” or a real source with observation date YYYY-MM-DD. Respect the current site's data shape. ParameterExplorer uses inputLabel, inputUnit, outputLabel, outputUnit, initial and cases. Each case contains input and output. Every case is displayed. Choose 2–50 strictly increasing numeric inputs and an initial member.
- Set the part's `"presentation": "inline"` for ParameterExplorer, KnowledgeCheck, CodeStepper and AnimatedDiagram on compatible sites. Omit for older registries. ScrollStory needs its static heading anchors and cannot use inline. ScenarioLab always uses inline, automatically supplied by the generator. It requires a compatible renderer. Check this before publication.
- ScenarioLab is tier 2. The data fields after schemaVersion and source are view (`"bars"` for categories or `"line"` for evenly spaced points), condition (the selectable variable, up to 65 characters), measure (quantity and units, up to 55), labels (2–8 distinct short points up to 32 characters) and scenarios (2–5). Each scenario has a distinct label up to 38 characters, values (one finite number from 0 through 1000000 per label), and note (12–320 characters describing why the result occurs). At least two series must differ. Use short direct labels, few significant digits and units that fit phone screens. The first scenario and last point are initially active. The reader can switch cases while keeping a point selected. The generator writes the measure, source, one exact comparison table and every case explanation. Check the chart, caption, units and independent calculation at the same point. Include the general rule in explain.
- Compare is tier 1. Provide two sibling objects `before` and `after`, each containing a short distinct label (up to 60 characters), image (`./assets/<slug>.png`), alt (up to 300) and caption (up to 420). The two PNG files must differ, have the same aspect ratio and show the same reference geometry. Use distinct alternatives. Keep the built-in “Side by side” label free. Do not supply presentation or data. Readers open Explore and switch either way or see both. The generator supplies both figures, dimensions and captions, and uses explain as the exact static and combined-view conclusion.
- KnowledgeCheck data adds question, options (2–5 objects containing key, label, rationale) and answer (the correct key). Make keys unique slug segments. Use distinct short labels without Markdown. Do not prefix any option with “Answer ”.
- CodeStepper data adds language, listing (LF string up to 200 lines), steps (2–20 objects with label, from, to, state). Use inclusive one-based ranges. Add a sibling notes array outside data with a short explanation for each step. No live code.
- ScrollStory data adds steps (2–8 objects with key, label, image, alt). Put an H2 before it. AnimatedDiagram data adds frames (2–12 objects with label, image, alt, durationMs between 500 and 5000, equal ratios). Supply matching notes outside data. Use original metadata-clean PNG stills in assets beside the plan, addressed as `./assets/<slug>.png`. Prefer the actual site media pipeline for conversion or sanitisation. Never use a secret screenshot or a placeholder as evidence.

```sh
node "$SKILL/scripts/lesson.mjs" "$PRIVATE/plan.json" "$PRIVATE/drafts"
node "$SKILL/scripts/check.mjs" "$PRIVATE/drafts/$ID"
```

The generator refuses to overwrite. Use a fresh private parent for revisions. It emits an undated draft with derived maximum tier, JSON and one direct StaticFallback per interaction. The lower-level helper also supports existing prose-only fixtures. New interactive blogs use the manuscript workflow. Verify the file paths and read the generated result. Keep the final digest for comparison. The checker parses the MDX tree without evaluation. It checks a conservative subset of contract 1, a few common secret patterns and structural consistency. It cannot decide truth, rights, privacy, full image integrity, source credibility or educational equivalence. Never substitute it for the live repository's validators.


## Rehearse privately when a trusted site checkout exists

For a draft-only request or a documentation-only remote, keep the original draft outside Git. Copy the trusted local renderer to a private temporary directory excluding Git history, environment files, credentials, dependencies and build outputs. Check its scripts and lockfile, then install the locked site dependencies. Never use the working tree or the publishing checkout for this local experiment. Set ROOT to that disposable copy and BUNDLE to the absolute generated draft path. This only stages a publish-shaped copy in the simulation so the static build can include its feeds.

```sh
export SKILL ROOT BUNDLE
node --input-type=module <<'JS'
const {overlay} = await import(process.env.SKILL + '/scripts/release.mjs')
console.log(overlay(process.env.ROOT, process.env.BUNDLE))
JS
```

Use the returned ID and digest. For custom views, keep the disposable ROOT in its own temporary parent. Inspect and review the view source as in [native views](native-views.md). Obtain VIEW using `lab.mjs`, then stage the reviewed view in that copy only.

```sh
export ID LAB VIEW
node --input-type=module <<'JS'
const {attach} = await import(process.env.SKILL + '/scripts/lab.mjs')
const {ROOT, ID, LAB, VIEW} = process.env
attach(ROOT, ID, LAB, VIEW)
JS
```

In ROOT run `npm run validate` and `PORT=3271 npm run build`, serve with `PORT=3271 npm start` on a free port separate from the owner’s preview, then use [the browser check](release.md) in a separate shell. Use that same port for the browser check. Private rehearsals never run prepare, send, send-local or refresh. Do not confuse the simulated status in the copy with a public post. Keep the original private bundle, close the server and discard the disposable copy after review.
