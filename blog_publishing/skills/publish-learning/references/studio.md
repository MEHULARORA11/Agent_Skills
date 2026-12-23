# Designing an experiment that belongs to a paragraph

## Read the draft like a sceptic

Find the first place where two reasonable mental models disagree. Write down what each predicts for the **same input**. That difference is the drawing brief. Ask which relationship the reader needs to inspect. A change of colour on a tab and a new answer underneath often conceal the reason. Put the reason in the scene.

For every candidate, keep this private record together with the experiment's `design` fields in `plan.json`.

| Decision | Evidence to supply before implementation |
| --- | --- |
| Reader and claim | The learner's mistaken forecast, the corrective rule, one counterexample and the point where this simplified rule fails |
| Exact placement | Last sentence before the view, specific action, object to watch, and the next sentence explaining the consequence for a reader who skipped it |
| Two possibilities | A sketch of the initial and changed states of each option. Reject the one requiring more mental reconstruction or less truthful data |
| State and computation | Named source values, units, legal transitions, continuous vs enumerated inputs, derived quantities, independent expected values, and a boundary or failure |
| Visual correspondence | One persistent identity, its location, what moves, which quantity sets the distance, duration or width, and which marks must stay fixed |
| Navigation | First frame from a direct link, incoming shared facts, invalidation on edits, local versus shared reset, interrupted action, and a second visit |
| Verification | The accessible control name, first observable output, changed visual evidence, return path, smallest useful phone layout, and the same argument in static text |

Reject an idea if a different article could use it by swapping a title and three labels. Remove the diagram mentally. If nothing hard becomes harder, improve it or cut it. Remove the surrounding prose mentally. If the visual teaches the opposite of the claim, fix its encoding. If it takes a tooltip to identify the first action, move a specific prompt into view.

## Let the subject determine the visual form

Use the passage itself as design material. Make these decisions from scratch for every new claim.

1. **Find the object.** Underline the nouns that have to stay recognisable when something changes. Draw the fewest objects that distinguish the two predictions. Use their actual names from the text. Preserve identity across steps even when an object's position or appearance changes.
2. **Find the action.** Look for the verb in the passage that causes a change. Let the reader perform it on the object itself. Provide a keyboard and tap equivalent. If the verb is abstract, expose the smallest real decision that gives it observable consequences. Let the reader change the premise and discover the conclusion.
3. **Find the relationship.** Decide what the eye should compare first. Choose a visual property that expresses that relationship truthfully. Explain what a change in position, distance, order, direction, area or emphasis means. If there is no quantity, avoid invented magnitudes and let readers inspect the evidence supporting each interpretation.
4. **Find the missing step.** Locate the moment the plausible prediction diverges from the actual result. Show the cause and effect in the same field of view. Expose the intermediate state that would otherwise be invisible. Choose motion only when the path or ordering carries information. Leave the decisive state available for inspection.
5. **Try to disprove it.** Run both sketches against the same ordinary case, a close counterexample and an input outside the model. Reject a design that hides the decisive difference, implies unsupported precision or encourages the reader to infer a broader rule than the evidence supports.
6. **Build from the chosen sketch.** Write a local model of the real change. Derive the drawing, labels and explanation from that one state. Verify the computed result independently. When the evidence supports a finite set of observations, make the available choices explicit. Free text needs a real transformation for valid inputs and an honest recovery path for invalid ones. Identify synthetic substitutes beside the control.

Read the surrounding paragraphs again after implementation. A reader entering here should know what to try, be able to see why the result occurred and be ready for the next question. Rewrite either side and remap if those connections are missing.

## Compose for reading

- Start with the smallest scene that exhibits the surprise. Make the next experiment introduce one additional degree of freedom or show a different consequence. End with a transfer task whose answer the reader can verify. Keep a meaningful reading path for someone who skips every experiment.
- Open on a worked state with a visible object, a short instruction and the consequence close together. Use one high-emphasis action. Keep optional maths or long traces behind a labelled disclosure. A title, a short prompt and a legible drawing frequently suffice. Avoid repeated chrome, long legends, explanatory badges and nested cards.
- Choose the same signs, units and colours for the same objects across the article. Reserve the accent for focus or change. Distinguish selection, availability, weight and failure by shape, labels and placement too. Directly label the path or mark. Keep labels out of crossing lines. Use tabular numerals. A legend should earn its space.
- Animate a causal event in stages, such as source chosen, payload travels, accumulator updates. Keep the trail or result after a short transition. Use real path length, position or computed progress. Let a reader inspect, pause, repeat or reverse an important event. Never require catching a transient frame to understand a result. Cancel previous timelines on input and unmount. Avoid idle pulse loops. Open on the final readable state in reduced motion or use the site's worked example.
- At phone width redraw, stack, abbreviate redundant labels or use a vertical route. Keep the decisive action and effect close. Recheck a long value, negative sign, an empty result and the maximum input at actual size. Preserve reading order and place secondary facts after the result. Use native controls with usable touch targets and a visible keyboard focus ring.
- If the reader changes the first view, show the resulting input at the next view and recompute from it. A change of example may need to clear old derived results or a selected index. If a later calculation intentionally starts from new conditions, say so locally. Never imply that an authored example is a live inference.

## Review in two passes

**First, challenge the explanation.** Recalculate one ordinary and one surprising case without the view implementation. Test the wrong intervention first. Check the displayed intermediate, final result, units and boundary. Try a direct link to a later section. Change an earlier choice and return. Go back, replay, and reset. Check the prose against the actual labels and defaults. Keep a private log of what changed as a result of this review.

**Then, challenge the design.** Inspect full reading-width and narrow-screen frames at rest, in transition and after an action. Try both themes. Check for an oversized fallback behind the live view, repeated answers, focus obscured by sticky navigation, cropped marks, crossed labels, unstable scales, wrapping digits, jumps and isolated controls. Verify keyboard and touch paths, print, JS disabled and Calm. Rerun affected checks after revisions. An assertion can catch overflow but it can miss a disconnected arrow or a misleading shape. Fix those before release.

A good outcome is a reader who can make and check a new prediction. Treat this as a design aim. Proving it would require evidence from readers.
