# Design the interaction around the explanation

Before choosing JSX, write two states in plain language. What can the reader change, what stays fixed, what observable outcome changes, and what would a common mistaken model predict instead? Include a boundary where that prediction fails. Explain why the difference occurs directly below the interaction. Keep the same example, labels and units throughout the article.

| Reader's question | Design and control | Static evidence |
| --- | --- | --- |
| Where does this quantity change behaviour? | ParameterExplorer with a labelled case input or slider, increment, decrement and reset. Put adjacent observations on both sides of the boundary. | Every offered input and result with units, plus two interpreted cases |
| What changed between two moments? | ScrollStory with an original stable scene and one change per step. Native scrolling should work equally well in reverse. | Ordered H3s, local stills, alternatives, captions and causal links |
| Why does the order matter? | AnimatedDiagram for a finite temporal sequence. Let readers step, replay, pause and reset. | Numbered transitions, initial and final stills and the result in words |
| Which statement changes the result? | CodeStepper with selectable lines, previous, next and reset. Commit actual trace states. | Complete inert listing, numbered ranges, states and explanations |
| Which explanation survives a new example? | KnowledgeCheck with two to five credible choices. Explain each wrong model respectfully and support retry. | Exact question, choices, answer and reasoning for each choice |

Aim for at least one substantive experiment in a mechanism explainer. A second component earns space by teaching a different skill, for example testing transfer with a changed assumption. Avoid quizzes that just repeat the last sentence. If the article has no meaningful decision, write a strong static piece. Never fabricate model behaviour to fill a quota.

## Make a component specific to this lesson

Prefer the site's reviewed components with newly authored data. Pick the input, fixed conditions, useful range, exact cases, starting state, failure case, captions, outcome, reset value and transfer task for this subject. For a discrete model, inputs are the available cases. Do not invent intermediate observations. Use a labelled number field only if the live component supports its semantics. For open numeric entry specify how blank, invalid, nonfinite and out-of-range values recover without silently changing the meaning.

For scroll, write a transition table privately. Each row needs a trigger, previous state, next state and meaning. Every step must make sense after a jump to its anchor, fast scroll, reverse scroll or rotation. Do not pin the page, drive narration from a timer, seize focus, change wheel speed or require progress to read the next paragraph. Stack on narrow screens. On a diagram preserve reference positions and distinguish changes with wording and shape.

For data that actually calls for a chart, a comparison or a different registered model, consult C-12, C-13 or the matching live schema. The helper implements a deliberate subset. If the site has its own verified authoring and release path for that component, use the live validator, same evidence checks and one-bundle GitHub procedure. Never switch off a check merely to ship unsupported JSX.

For a genuinely new component, first try a finite trace or exact case table with the same learning outcome. If this loses the central insight, preserve a complete static draft and create a private implementation brief. Include typed props, validated fixture, state transitions, sketch of two distinct states, keyboard and single-tap operation, reset, no-motion presentation, deterministic static export, resource limits and failure tests. A separate authorised engineering change can add React code, tests and the registry entry. Never smuggle executable logic into prose, data or a publishing commit.

## Check the experience

Give the reader a concrete task before the controls. Use visible units, direct DOM text for results, discrete tap alternatives to dragging and keyboard operation with stable focus. Include retry and reset. Avoid hover-only text, colour-only status, scoring, transmitting responses and auto-advancing. Use the page's motion preference and Calm mode. Fall back on a static explanation for no JavaScript, failed modules, print and feeds. Never hide the answer behind a successful action.

In the real preview check a small viewport, keyboard, normal motion and reduced motion, blocked JavaScript, print and both exported feeds. Verify that the prediction, visible change, explanatory sentence and new case all agree. Report which checks were actually observed. Do not call a source check a browser test.
