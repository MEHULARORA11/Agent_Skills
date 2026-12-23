# Build the experiment the paragraph actually needs

Decrypted has two layers. A registered lesson in MDX supplies public, validated data and a complete worked example for the article, feeds, Markdown, print and Calm. A small article-specific React module can teach the same concept with direct manipulation. Use this path for a visual mechanism the stock presentation cannot show. The default task includes implementing and testing it. Keep the article readable if the module never loads.

## Start with the evidence

1. Write the manuscript, the interaction plan and the primary-source ledger. Write a prediction, a falsifying action, an observable intermediate result and a recovery for each hard passage. Use the [studio guide](studio.md).
2. For each selected anchor, express the claim as a change the reader performs, the object affected, the intermediate state they can inspect and the result they can verify. Draw the initial and decisive states before choosing a rendering technique. Choose the portable representation that preserves the full reasoning when the view is unavailable.
3. Make one private `LAB` directory for this article containing `Lab.tsx`, `Lab.module.css` and `proof.json`. Specify the proof cases for the selected lesson IDs first. Generate the MDX and adjacent data with [design.mjs](../scripts/design.mjs). Implement fresh presentation code for each native view from its own block, separate from `content/`. Share state only where the manuscript requires continuity. A new topic must work without any prior article or external design reference.

## Implement the view

- Export a default React component accepting `{unit}: {unit: Widget}`, importing the type from `../../model` and scoped styles from `./Lab.module.css`. The adapter registers exactly the lesson IDs in `proof.json` under the current article. Route within the module using the suffix of `unit.id` after `--`. The script checks that each ID exists in the parsed MDX. Throw on an invalid state so the site's error boundary restores the worked example.
- Derive geometry, explanatory feedback and labels from one model. Prefer `unit.data` for published values. Independently calculate any added model and compare against all portable rows. Use a pure function or reducer. Distinguish pending actions, preview and committed history. Reset must restore actual state and labels. Keep replay separate from applying an update.
- For linked views, hold the smallest shared input in the article's lazy module. Use React subscriptions with cleanup, a stable snapshot and explicit initial state. Test visiting a later section first, changing an earlier input, toggling Calm, clearing a stale selection and resetting. Never share unrelated state across article IDs. Supply a visible explanation of which choices carry forward.
- Use real HTML controls, accessible names and SVG or HTML marks. Supply a meaningful text equivalent for SVG. Reflow with container queries. Use the site's `--ink`, `--surface`, `--tint`, `--accent`, `--muted`, `--rule` and `--teal` tokens. Inspect actual contrast, including diagram labels, disabled controls and focus rings. Add purposeful, interruptible motion under `prefers-reduced-motion: no-preference`. Test an interruption while motion is running.
- Keep **one** `data-scene` container around the changing visual and **one** `data-evidence` element around its visible outcome in each enhanced lesson. Put the visual change in actual rendered child markup. Do not add hidden test strings or dummy animation. Put a named prompt or invitation adjacent to the drawing. Leave the site's heading, fallback, disclosure and retry behaviour intact.
- Use only React, lucide-react, the type import and the local CSS module. No network, persistence, tracking, environment access, runtime source evaluation, external assets, global CSS, new packages or untrusted code. Read and review every line as site source **before** attaching or building it. Inspect imports, resource bounds, arithmetic, accessibility, cleanup and all side effects. The helper catches some mistakes. It cannot certify arbitrary code as safe. Honour the target's engineering review requirements. Never run a downloaded component, code from a transcript or source supplied by an article.

## Write the browser cases before polishing

The private JSON maps each enhanced **lesson ID** to ordered actions. Each value is an array of actions. Use the exact property names below.

| Field | Value |
| --- | --- |
| `button`, `slider` or `textbox` | Exactly one field containing the visible control’s accessible name |
| `value` | A supported key for a slider or the actual text to fill for a textbox |
| `before` and `after` | Different observable text fragments from the visible result |
| `observe` | Optional other lesson ID for a linked state change |

Use one exact accessible name per action. `button` uses tap or Enter, `slider` uses ArrowLeft, ArrowRight, Home or End, and `textbox` fills a string. Expected values are literal visible text fragments. For a cross-section action, put `"observe":"other-lesson-id"` in the action and assert that the other scene changes. Also test a local change and return to the initial evidence for every view. Use independently derived expected answers. A checklist of clicks is insufficient.

Each case requires the visible evidence and both a drawing markup change and a different rendered screenshot. Review screenshots at rest and after intervention. Manually operate remaining controls, review the actual geometry and test unsupported gestures directly in a private browser test. If a required gesture cannot be accessed with a tap and keyboard, add equivalent controls.

## Integrate and check

Follow [the exact commands](release.md). The `enhance` step generates a lazy import in `components/Enhance.tsx` and creates only `components/experiments/<article-id>/Lab.tsx` and `Lab.module.css`. It preserves the current registered lesson and all other readers. Code review binds a digest to the exact view source, styles, article ID and private cases. The public site receives no test JSON or authoring plan. A changed file requires a fresh digest, preparation, build and proof run. Inspect the generated diff as well.

The [browser runner](../scripts/browser.mjs) tests the registered custom views plus the remaining base lessons. The publish command tests custom cases in the disposable preview and again in the refreshed working checkout. Inspect the published branch, content list and live page. The loader is intentionally tied to the checked site structure. If that structure changes, reconcile with the current site, keep controls and exports working, and repeat verification. Never upload just the MDX as a workaround for a missing renderer.
