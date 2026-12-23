# Design the interaction around the explanation

Before choosing JSX, write two states in plain language. What can the reader change, what stays fixed, what observable outcome changes, and what would a common mistaken model predict instead? Include a boundary where that prediction fails. Explain why the difference occurs directly below the interaction. Keep the same example, labels and units throughout the article.

| Reader's question | Design and control | Static evidence |
| --- | --- | --- |
| Which condition changes the result at the same point? | ScenarioLab with scenario buttons and inspectable bars or lines. | One table on the same scale and one explanation per condition |
| Which visual feature causes this difference? | Compare with an original pair at the same scale. Toggle each, then view both. | Two captioned figures with distinct alt text and the precise difference |
| Where does this quantity change behaviour? | ParameterExplorer with a labelled case input or slider, increment, decrement and reset. Put adjacent observations on both sides of the boundary. | Every offered input and result with units, plus two interpreted cases |
| What changed between two moments? | ScrollStory with an original stable scene and one change per step. Native scrolling should work equally well in reverse. | Ordered H3s, local stills, alternatives, captions and causal links |
| Why does the order matter? | AnimatedDiagram for a finite temporal sequence. Let readers step, replay, pause and reset. | Numbered transitions, initial and final stills and the result in words |
| Which statement changes the result? | CodeStepper with selectable lines, previous, next and reset. Commit actual trace states. | Complete inert listing, numbered ranges, states and explanations |
| Which explanation survives a new example? | KnowledgeCheck with two to five credible choices. Explain each wrong model respectfully and support retry. | Exact question, choices, answer and reasoning for each choice |

Aim for at least one substantive experiment in a mechanism explainer. A second component earns space by teaching a different skill, for example testing transfer with a changed assumption. Avoid quizzes that just repeat the last sentence. If no meaningful experiment survives review, reconsider the central example. If the topic still only supports prose, keep a private draft and explain the limitation. Never fabricate model behaviour to fill a quota.


## Plan the article as a sequence of decisions

Write a short private row for each difficult idea before drafting the prose. Use these columns.

| Passage and likely mistake | Reader action | Held fixed | Before and after | Visible evidence | What the next paragraph explains | Static equivalent |
| --- | --- | --- | --- | --- | --- | --- |
| Two workers should halve the whole job | Switch one worker to two | 4 minutes of setup and 8 evenly divisible minutes of work | 12 minutes to 8 | The setup segment stays four minutes | Only the second part can be shared | Table with setup, work, totals and assumptions |

Start with a recognisable object and a decision a reader can make with it. In a multi-stage explanation distribute experiments at the actual turning points. Start with the smallest example that moves. Let the next action break a plausible rule. End by changing the setting enough that the reader must use the idea. Keep each experiment independently intelligible for someone following a section link. Carry the example forward in prose and declared initial data. Separate blocks have independent state.

1. **Before the control**, ask one testable question in everyday words. Name the first action and the thing to watch. Avoid spoiling the answer in the title. A prediction can be a sentence when committing a choice teaches nothing extra.
2. **During the change**, preserve a reference point. Label the fixed quantity, the lever, and the outcome with units. Start at a meaningful baseline one press from the surprise. Show what changed in the object itself. A counter alone is weak evidence for a spatial or temporal claim.
3. **After the change**, name the cause and address the tempting wrong answer. Interpret an actual pair of states in prose so a reader can skip the control. Avoid assuming the reader chose the default state. Explain where the simplified model stops working.
4. **For transfer**, try a new input, ask what observation would distinguish two causes, or reverse the problem. Give a worked answer. Delete repeated controls that would produce no new inference.

## Choose the representation by what changes

- **Ordered measurements under competing assumptions.** Use ScenarioLab line with equally spaced samples, a shared zero baseline and short time labels. Mark the measured quantity and units. Have readers choose one moment, switch scenarios and compare values. State what interpolation means. Do not draw a continuous trend through unordered or missing observations.
- **Categories under competing assumptions.** Use ScenarioLab bars. Keep categories, order, units and scale fixed. Start with the unmodified case. Each scenario needs a causal note valid for all its points. Use a specific example in the adjoining prose. Use a table or a different registered chart for signed values, missing data or uncertain bounds.
- **Threshold or diminishing returns.** Use ParameterExplorer lookup. Include the last value before the change, the first after, and a counterexample. This is a finite list. Enumerate the real cases and state the assumption that limits them.
- **Journey, physical process or failure.** Draw a small original scene for each step. In a delivery diagram, for instance, keep sender and receiver fixed, move one labelled item and retain a receipt. Use AnimatedDiagram for reader-paced time or ScrollStory for an explanation attached to each scene. Pair with a diagnosis only if the reader now has evidence to choose. Use stable camera, aspect ratio and orientation. Captions explain causes. Alternatives describe the visible evidence. Never put essential numbers solely inside pixels.
- **Algorithm or changing state.** Use CodeStepper. Choose an input small enough to trace by hand. Keep one real listing and show exact values, active line range and output after each consequential step. Include the first divergence, boundary or early return. If a second trace is useful, change one input and compare the first different state.
- **Competing explanations or uncertain evidence.** Use KnowledgeCheck with plausible alternatives tied to distinct mistakes. Each rationale should point to a particular value, missing observation or next check. Never imply that selecting an option actually performed a remote action. If there is no single defensible answer, show evidence side by side in prose.

Prefer inline controls for these experiments when the live registry supports them. Keep the Decrypted purple theme, typographic hierarchy and reading width. Use an original diagram that belongs to the topic. The website supplies navigation, progress, theme, focus and motion. Avoid embedding page chrome, custom styling or a copy of another site in the post.

## Make a component specific to this lesson

Prefer the site's reviewed components with newly authored data. Pick the input, fixed conditions, useful range, exact cases, starting state, failure case, captions, outcome, reset value and transfer task for this subject. For a discrete model, inputs are the available cases. Do not invent intermediate observations. Use a labelled number field only if the live component supports its semantics. For open numeric entry specify how blank, invalid, nonfinite and out-of-range values recover without silently changing the meaning.

For scroll, write a transition table privately. Each row needs a trigger, previous state, next state and meaning. Every step must make sense after a jump to its anchor, fast scroll, reverse scroll or rotation. Do not pin the page, drive narration from a timer, seize focus, change wheel speed or require progress to read the next paragraph. Stack on narrow screens. On a diagram preserve reference positions and distinguish changes with wording and shape.

For data that actually calls for a chart, a comparison beyond a pair of stills or a different registered model, consult C-12, C-13 or the matching live schema. The helper implements a deliberate subset. If the site has its own verified authoring and release path for that component, use the live validator, same evidence checks and one-bundle GitHub procedure. Never switch off a check merely to ship unsupported JSX.

For a genuinely new component, first try a finite trace or exact case table with the same learning outcome. If this loses the central insight, preserve a complete static draft and create a private implementation brief. Include typed props, validated fixture, state transitions, sketch of two distinct states, keyboard and single-tap operation, reset, no-motion presentation, deterministic static export, resource limits and failure tests. A separate authorised engineering change can add React code, tests and the registry entry. Never smuggle executable logic into prose, data or a publishing commit.

## Check the experience

Give the reader a concrete task before the controls. Use visible units, direct DOM text for results, discrete tap alternatives to dragging and keyboard operation with stable focus. Include retry and reset. Avoid hover-only text, colour-only status, scoring, transmitting responses and auto-advancing. Use the page's motion preference and Calm mode. Fall back on a static explanation for no JavaScript, failed modules, print and feeds. Never hide the answer behind a successful action.

In the real preview check a small viewport, keyboard, normal motion and reduced motion, blocked JavaScript, print and both exported feeds. Verify that the prediction, visible change, explanatory sentence and new case all agree. Report which checks were actually observed. Do not call a source check a browser test.

## Private acceptance record

For each experiment record the exact action, expected value or visual change, observed result and fallback location. Independently calculate the baseline, a boundary and the counterexample. Test a wrong and a right prediction, repeated clicks, reversal, reset and a direct visit to the section. In both themes inspect a phone, intermediate width and desktop. Check that labels fit, the changed evidence stays in view, and focus survives. For a chart, compare the same point across two scenarios, then inspect its row in the exported table. Reopen without scripts, with reduced motion and in print. Check both feeds for the actual worked answer. Distinguish observed passes from untested cases. Fix discrepancies before sending. Never commit the record or chat.
