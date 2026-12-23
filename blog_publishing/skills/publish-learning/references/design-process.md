# From detailed draft to precise experiments

Use this process autonomously. Keep working materials in a private directory outside Git. Read [the reference study](llm-study.md), [other examples](interactive-studies.md), [editorial method](editorial.md) and [component choices](interactions.md). The evidence that matters in the final article is evidence about its own subject. Do not add design research to an unrelated article.

## 1. Outline and write before building

Map the reader, prerequisite knowledge, initial prediction and the question they should be able to answer independently. Choose one concrete object or dataset that can recur as its meaning changes. Outline the mechanism in dependency order, the first surprising counterexample, the boundary and a new application. Research the material and verify the worked result. Keep an evidence ledger privately.

Write a complete **manuscript.md** first. The prose must stand alone without a diagram, scripts, invented anecdotes or the original conversation. Include a recognisable opening, the causal steps, a fully worked example with intermediate states, an exception, a second case with an answer, assumptions and relevant sources. Supply enough detail to reproduce the result. Let subject matter set the length. A list of headings, empty spaces for widgets or a string of captions fails this pass.

Read it as a learner. Mark the precise sentences where the reader must imagine a transition, compare alternatives, distinguish two causes, predict a threshold or understand hidden state. These are candidates for experiments. Keep the outline and first draft private. Only after that pass choose controls.

## 2. Design the interactive reading path

For each difficult idea sketch two different ways to reveal it. Compare them on explanatory power, legibility at phone width, controllability, the time it takes to see the result, and feasibility in the current renderer. Select the stronger one. Pick one defining experiment whose removal would make the main idea harder to understand. Make it reachable early. Across a detailed article distribute distinct experiments where the questions change. Let the reader see the mechanism, break a plausible rule, then apply the corrected model. Prefer a sentence over an extra control when it communicates the full idea more directly.

Do not repeat a component with new labels to pad coverage. A prediction by itself leaves the mechanism invisible. A gallery of moving panels without a reader decision does too. Reject a widget if its labels could be swapped for an unrelated topic and its content would make just as much sense. Use the lesson's nouns, variables, quantities and visual objects.

Classify each connection before claiming it.

- **Persistent within one component.** A ScenarioLab keeps the selected observation while changing conditions. A CodeStepper preserves the listing. Confirm behaviour before writing about it.
- **Shared case across independent controls.** Restate the exact input or default at each entry and carry its symbols and units forward. An anchor or a request to set the next value explicitly is honest. Every section must work from a deep link. A reader may skip, reset or reverse the earlier experiment.
- **Live shared state.** Only promise this when the pinned site exposes the exact contract and a test proves that changing A updates B, handles obsolete selections, and resets both correctly. The seven adapters in this skill do not share mutable state between blocks. Keep linked outputs in a single supported component, or use related fixed cases. If a new simulator is essential, draft its required inputs, transformations, failure states and static proof privately for a separate site change. Do not publish a disguised mockup.

## 3. Plan the states and pictures

Use the [worked plan](../assets/collision/plan.json) as a structural example. Write a private **plan.json** with the meta and aiNote described in [the bundle recipe](bundle.md). Add a brief with reader, question, misconception, throughline and transfer. Add experiments in reading order. Each experiment contains three fields.

- **afterParagraph** is one complete, unique paragraph copied exactly from the manuscript, including Markdown. It should pose the local question and tell the reader what to watch. The following paragraph must interpret the result, even for someone who did nothing. Edit both paragraphs deliberately after selecting the experiment.
- **component** is one supported object from the bundle recipe. The generator emits only public content. Attribute names, paths, captions, data, answers and explanations are public. Use checked examples and local assets.
- **design** holds short private strings for the decisions below. Record decisions and expected observations, without transcripts or personal data.

| Field | What the author must decide |
| --- | --- |
| prediction | What does a plausible wrong mental model predict? |
| action | Which verb and object lead to the revealing change? |
| fixed | Which inputs, labels, scale and landmarks stay still? |
| before, after | What two concrete visible states will the reader compare? Include quantities or exact positions where meaningful. |
| encoding | Which objects, spatial relation, value, mark and text communicate the change without relying on colour? |
| reason | What caused the difference, and what tempting implication is unsupported? |
| continuity | What comes from the previous step, what is independent, and what can a reader joining here rely on? |
| recovery | How does the reader reverse, pause, retry or reset? What happens at an invalid input or boundary? |
| mobile | Which details stay adjacent, which stack and what is the keyboard or tap alternative? |
| check | Give one independently verifiable action and expected result. Also test boundaries, repeated actions and the fallback. |

For each visual, draw the initial, decisive and final states first. Keep a fixed coordinate system where comparison matters. Make the changed object unmistakable with geometry and a nearby label. Use consistent identifiers across the article. Keep units on numbers. Separate the reader's action from the derived consequence. Preserve the result until another action. Use the existing purple palette and native controls. Restrict motion to explaining order, direction or causality. Provide meaningful alternatives, captions and visible static evidence for intermediate states. Verify every image in each theme at its actual rendered size.

## 4. Assemble and verify

Set SKILL to this skill's directory, PRIVATE to a private working directory and ID to the article ID. Put sanitised PNGs under assets beside plan.json. Run the following with the prepared Node dependencies.

```sh
node "$SKILL/scripts/design.mjs" "$PRIVATE/manuscript.md" "$PRIVATE/plan.json" "$PRIVATE/drafts"
node "$SKILL/scripts/check.mjs" "$PRIVATE/drafts/$ID"
```

The command checks placements in parsed paragraphs, order, fields, changed states and presence of a mechanism beyond quiz responses. It does not assess quality. If a change makes an anchor stale, revise the prose and plan together, then generate in a fresh private output parent. Keep the same ID. Never send a draft, outline, design plan, working code, source art, captures or reference material to the blog repository.

Use the [article-only rehearsal](bundle.md#rehearse-privately-when-a-trusted-site-checkout-exists) for private testing. For an authorised publication follow [release](release.md). Confirm each prediction, state change, explanation, static equivalent and transfer answer against the intended model. Check at least one intervention that would refute a plausible wrong answer. Review full viewport captures for reading order and sticky navigation, then the component crops for detail. Recompute results independently. Fix and verify the final rendered files before writing remotely.

### Practice outside the site

The installed [sample manuscript](../assets/collision/manuscript.md) and [plan](../assets/collision/plan.json) include original prepared PNGs. Generate a practice draft with the command below. Never publish this fixture. The optional [art source](../assets/collision/draw.mjs) uses the trusted site's Sharp package to reproduce the drawings. It accepts a site root and a fresh private output directory.

```sh
node "$SKILL/scripts/design.mjs" "$SKILL/assets/collision/manuscript.md" "$SKILL/assets/collision/plan.json" "$PRIVATE/practice"
```
