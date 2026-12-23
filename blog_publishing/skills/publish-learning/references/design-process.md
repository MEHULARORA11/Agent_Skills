# From detailed draft to precise experiments

Use this process autonomously. Keep working materials in a private directory outside Git. Read [editorial method](editorial.md), [visual design](studio.md) and [component choices](interactions.md). The evidence that matters in the final article is evidence about its own subject. Do not add design research to an unrelated article.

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
- **Live shared state.** Use [article-specific views](native-views.md) for input shared across sections. Test a real change from A to B, direct entry, invalidation and reset. The base presentations are independent by default.

## 3. Plan the states and pictures

Run the map on the actual prose. Keep this file private.

```sh
node "$SKILL/scripts/design.mjs" map "$PRIVATE/manuscript.md" > "$PRIVATE/blocks.json"
```

The map contains the Markdown blocks in order, their section paths, and a content-derived anchor wherever a paragraph can introduce a view followed by an explanation. Fences, headings, lists and tables remain context. If a useful experiment belongs beside one of them, write a short paragraph introducing the action and an adjacent paragraph interpreting it. Map again after revisions.

For each passage, infer the local claim, likely misreading, evidence and the smallest reader intervention that distinguishes the two interpretations. Decide whether the passage needs prose alone, a static illustration, an existing interaction or a custom view. Keep the representation as specific as the claim. Do not insert a control in every available slot. An explanation can span several paragraphs. Multiple views can share one model.

Write a private **plan.json** containing `meta` and `aiNote` per [the bundle recipe](bundle.md), a `brief` object with reader, question, misconception, throughline and transfer, and an `experiments` array in reading order. Each experiment has these fields.

- **anchor** is the exact string from the chosen block. It binds the view to both the invitation and interpretation. A stale placement fails if either paragraph changes.
- **view** is `native` when you will build a custom presentation for this block, or `standard` when an existing presentation does exactly what this claim requires. For each native choice write a [browser case](native-views.md) under the same component ID. Collect all such cases in one private `proof.json`.
- **component** is one supported object from the bundle recipe. The generator emits only public content. Attribute names, paths, captions, data, answers and explanations are public. Use checked examples and local assets. For a custom visual interaction, this object describes the portable evidence. Implement the live view separately with the same lesson ID.
- **design** holds short private strings for the decisions below. Record decisions and expected observations, without transcripts or personal data.

| Field | What the author must decide |
| --- | --- |
| claim | Which proposition in the preceding block can the reader test? |
| mechanism | What chain of changes connects an intervention to the evidence? |
| alternative | What other representation did you consider and why is this one clearer for this specific claim? |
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

Set SKILL to this skill's directory, PRIVATE to a private working directory and ID to the article ID. Put sanitised PNGs under assets beside plan.json. Run the following with the prepared Node dependencies. LAB is the private view directory. Omit the final proof file argument only when every view is standard. The compiler checks exact agreement between planned native views and browser cases.

```sh
node "$SKILL/scripts/design.mjs" "$PRIVATE/manuscript.md" "$PRIVATE/plan.json" "$PRIVATE/drafts" "$LAB/proof.json"
node "$SKILL/scripts/check.mjs" "$PRIVATE/drafts/$ID"
```

The command checks placements in parsed paragraphs, order, fields, changed states and presence of a mechanism beyond quiz responses. It does not assess quality. If a change makes an anchor stale, revise the prose and plan together, then generate in a fresh private output parent. Keep the same ID. Never send a draft, outline, design plan, private builder, source art, captures or reference material to the blog repository.

Use the [article-only rehearsal](bundle.md#rehearse-privately-when-a-trusted-site-checkout-exists) for private testing. For an authorised publication follow [release](release.md). Confirm each prediction, state change, explanation, static equivalent and transfer answer against the intended model. Check at least one intervention that would refute a plausible wrong answer. Review full viewport captures for reading order and sticky navigation, then the component crops for detail. Recompute results independently. Fix and verify the final rendered files before writing remotely.
