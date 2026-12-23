# Build a private bundle

Set `SKILL` to the absolute directory containing this SKILL.md. Use Node 22+ and dependencies from the adjacent lockfile. The installer prepares these. If copied manually run `npm ci --ignore-scripts --no-audit --no-fund --prefix "$SKILL/scripts"` once. Use a private directory outside all repositories, for example `mktemp -d`, with no shared synchronisation. Keep only sanitised material there. The skill never needs the original transcript on disk.

Write a UTF-8 JSON plan with a meta object, honest aiNote and parts in reading order. A part can be Markdown prose or one of the five lesson objects. For example, this small draft uses **synthetic** data for a two-sided sheet in a simplified printing model.

```json
{
  "meta": {
    "id": "last-sheet",
    "slug": "last-sheet",
    "title": "When does one more page need a new sheet?",
    "description": "Count the two printable sides of a sheet to predict when a longer document needs more paper.",
    "tags": ["ideas"],
    "learningObjective": "Predict how many sheets a double-sided document needs.",
    "estimatedExplorationMinutes": 1
  },
  "aiNote": "AI drafted the explanation and generated this synthetic printing example.",
  "parts": [
    "## Try a double-sided printer\n\nEach sheet holds two pages. Start with four pages. Compare removing one page with adding one.",
    {
      "kind": "ParameterExplorer",
      "id": "paper",
      "title": "Change the page count",
      "data": {
        "schemaVersion": 1,
        "source": "synthetic",
        "inputLabel": "Document length",
        "inputUnit": "pages",
        "outputLabel": "Paper required",
        "outputUnit": "sheets",
        "initial": 4,
        "cases": [{"input":3,"output":2},{"input":4,"output":2},{"input":5,"output":3}]
      },
      "explain": "Three pages leave a blank side on sheet two. Four fill it. Page five starts sheet three."
    },
    "With seven pages, the fourth sheet still has space on the back. An eighth page uses it. A ninth needs fresh paper."
  ]
}
```

Do not reuse this lesson as article content. Design the plan from the conversation. Put sources in Markdown prose near the claim. Use quoted keys, no comments and no callbacks. Keep notes and explain plain text. No imports, exports, raw HTML, spreads, JavaScript expressions or arbitrary component names.

- ID up to 64 and slug up to 96 lowercase letters, digits or separating hyphens. Title 1–110 plain characters, description 20–220. Use only distinct approved tags from technology, design, ideas, or an empty array. No invented taxonomy. Objective 20–240 when interactive. Exploration time 1–30 whole minutes for tier 2. AI note 20–500.
- Every object needs kind, unique id, title (1–120), data, and explain (20–1600). All data objects have schemaVersion 1 and source containing “synthetic” or a real source with observation date YYYY-MM-DD. Respect the current site's data shape. The lookup adapter uses an ordered array of objects with input and output, as illustrated. Every case is displayed. Choose 2–50 strictly increasing numeric inputs and an initial member.
- KnowledgeCheck data adds question, options (2–5 objects containing key, label, rationale) and answer (the correct key). Make keys unique slug segments. Use distinct short labels without Markdown. Do not prefix any option with “Answer ”.
- CodeStepper data adds language, listing (LF string up to 200 lines), steps (2–20 objects with label, from, to, state). Use inclusive one-based ranges. Add a sibling notes array outside data with a short explanation for each step. No live code.
- ScrollStory data adds steps (2–8 objects with key, label, image, alt). Put an H2 before it. AnimatedDiagram data adds frames (2–12 objects with label, image, alt, durationMs between 500 and 5000, equal ratios). Supply matching notes outside data. Use original metadata-clean PNG stills in assets beside the plan, addressed as `./assets/<slug>.png`. Prefer the actual site media pipeline for conversion or sanitisation. Never use a secret screenshot or a placeholder as evidence.

```sh
node "$SKILL/scripts/lesson.mjs" "$PRIVATE/plan.json" "$PRIVATE/drafts"
node "$SKILL/scripts/check.mjs" "$PRIVATE/drafts/$ID"
```

The generator refuses to overwrite. Use a fresh private parent for revisions. It emits an undated draft with derived maximum tier, JSON and one direct StaticFallback per interaction. It supports prose-only articles too. Verify the file paths and read the generated result. Keep the final digest for comparison. The checker parses the MDX tree without evaluation. It checks a conservative subset of contract 1, a few common secret patterns and structural consistency. It cannot decide truth, rights, privacy, full image integrity, source credibility or educational equivalence. Never substitute it for the live repository's validators.
