# How an article becomes one investigation

Read this before planning a substantial explainer. The [LLM article by Rachit Taneja](https://blogs.rachittaneja.in/blog/inside-an-llm-how-a-question-becomes-an-answer) was read through all eight sections, its expandable calculations, synthesis and reading list on 23 December 2026. This study records observed behaviour. It supplies design reasoning for new subjects. Do not reproduce its artwork, prompts, wording, layouts, code or example sequence.

## How the sections work together

| Passage | What the reader can establish | Decision for a fresh article |
| --- | --- | --- |
| Opening overview | Selecting a stage changes the local explanation. Jump links lead into the relevant experiment. | First show the whole object and what the reader will eventually be able to predict. When the system is complex, provide a compact map using native headings or an original sequence. Skip redundant navigation. |
| 1. Training and inference | A plausible mistake and its alternative both receive explanations. The reader can reconsider immediately. | Ask which variable would have to change for each hypothesis to hold. A choice should diagnose a misconception. |
| 2. Text representation | Running a changed prompt produces real vocabulary pieces and identifiers. Editing the input also changes the next selector's options. The page discloses its tokenizer and partial character caveat. | Preserve the identity of an object across representations. Show provenance, an ordinary case and a boundary where an intuitive split fails. |
| 3. Embeddings and order | The selected identity stays visible while a simplified numerical representation can change. Reordering words provides an independent contrast. | Mark the exact seam between real and illustrative data. Show the invariant beside the changing quantity. Never imply a synthetic number came from the reader's input. |
| 4. Decoder structure | An inspectable computation sits in a larger diagram. Parallel bypasses explain which information survives each operation. | First draw the routes and their junctions. Use a focused view to answer which route contributed. Keep a location marker when zooming in. |
| 5. Attention and availability | Presets coordinate intermediate values, path widths and an output. A position control removes a possible contribution. A separate grid explains permission. Optional fields, scores and calculations deepen the same question. | Separate what is allowed from how much it contributes. Show the changed cause, intermediate effect and final result together. Give a revealing preset before exposing advanced parameters. |
| 6. Further transformations | The prose asks the reader to revisit a previous block with a better question. | Reuse a visual when a second inspection reveals something new. Link back and name exactly what to inspect. |
| 7. Generation | A temperature change reshapes candidate probabilities. A sampled choice becomes part of a history that a later view can extend. The simulator explains what is preset. | Distinguish a distribution from a single observation. For an accumulating process, make the history and stop condition visible. Reset must have a clear scope. |
| 8. Limits and closing synthesis | Final questions revisit earlier distinctions and limitations. The closing paragraph reconstructs the path and links to further study. | End with a different case and worked answer. State what the reader still cannot infer. Link evidence beside consequential claims as well as supplying optional depth. |

## States actually exercised

- Changing the input to a different short sentence changed both the displayed pieces and the token choices offered downstream. This is evidence of a linked interaction. It reveals nothing about the underlying state library.
- Balancing the two paths split their weight equally. Favouring the second moved it to about 80 percent. Making that position unavailable then drove its contribution to zero. The remaining path carried the full output. The numerical inspection table provided another way to check it.
- Moving the current position changed the highlighted permission row. A cell that may participate and a path that dominates are distinct facts. Use different visual encodings when two quantities answer different questions.
- Changing the sampling control affected the later display. Sampling once and continuing grew the same history from one to two entries. Choices about what carries forward matter as much as animation timing.
- The overview, early wrong and right predictions, detailed numerical derivation and a final explanation were also inspected. No account, credential or external model call is needed for these reader actions.

## Evidence that changed the method

1. [Distill's review](https://distill.pub/2020/communicating-with-interactive-articles/) and [Nicky Case's design notes](https://blog.ncase.me/explorable-explanations/) motivated the sequence of complete prose, selected experiments and integrated revision. Reserve action for claims a reader can learn by manipulating. Include the insight in text for a quick read.
2. [Kim, Reinecke and Hullman](https://idl.uw.edu/papers/explaining-the-gap) studied eliciting predictions and explanations with feedback on visual data. Ask for a checkable forecast when an outcome is surprising, then explain the gap. Their experiments do not establish universal benefits for quizzes.
3. [Podolefsky, Moore and Perkins](https://arxiv.org/abs/1306.6544) discuss implicit scaffolding in simulations. Use bounded choices, visible cues and feedback so the first experiment makes sense with little instruction. Give later readers more control as they gain context.
4. [Georgia Tech's Transformer Explainer](https://poloclub.github.io/transformer-explainer/) documents in-browser model computation and linked highlights. Contrast that evidence with teaching approximations. State whether each output is a real measurement, exact calculation, prerecorded trace or illustrative fixture. Provide a keyboard and tap path to important hover information.
5. [Heer and Robertson](https://vis.stanford.edu/papers/animated-transitions.html) investigated changes between chart states. When multiple features change, stage them so a reader can keep track of identity. This is a design heuristic for a new lesson. Verify the specific transition.
6. [W3C non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) and [interaction-triggered animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) inform the checks for distinguishable marks, quiet states and reduced motion. Aim for 3:1 on essential graphical marks against neighbouring colours and pair colour with labels or shapes.

## Original translations

- For an animation bug, a dot moves across a wall. Step through what the engine missed, switch between two sampling schedules, then find a case that breaks the new rule. The [working example](../assets/collision/manuscript.md) deliberately changes time, then observations, then the generalisation.
- For a debugging article, trace a list before and after a mutation. Give the same object an identifier in each drawing. Toggle a copy versus a second reference and show which cell diverges. Ask which value an unrelated caller would see. Use a trace recorded from a reproducible example.
- For a typography article, keep text, size and container width fixed. Compare two actual font metrics at the wrapping boundary. Show the first word that moves. Treat the captured layout as specific to the recorded engine and font. A later experiment can test the first width that restores the old line break.

Use these as decision examples. The published subject and the experiments must come from the current learning conversation.
