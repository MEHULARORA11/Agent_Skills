# How Decrypted teaches through interaction

Read before outlining, together with the [in-depth LLM study](llm-study.md). Use this as design context even in a fresh chat. The following observations concern reader-visible behaviour, not the sites' private implementations. They describe patterns worth testing. They do not establish a learning gain for any new post.

## What to take from the reference

The [Decoded archive](https://blogs.rachittaneja.in/writings) is a study of how a reader learns. Create new scenes, examples, artwork, labels, wording and layouts for Decrypted. Do not fetch or embed someone else's components. These seven posts were inspected on 23 December 2026.

| Observed article | Reader action and evidence | A different way to use the principle |
| --- | --- | --- |
| [First bottleneck](https://blogs.rachittaneja.in/blog/find-the-first-bottleneck) | Make a prediction, change worker count, then diagnose a system with several limits. | In a workshop, vary packing speed until cutting sets the ceiling. Ask which upgrade is now wasted. |
| [One failing site](https://blogs.rachittaneja.in/blog/wifi-works-but-one-site-fails) | Walk a request, compare cache states and introduce a failure at one stage. | Trace a parcel in two routes with the same start. Mark the first missing receipt. Ask what the last successful scan actually proves. |
| [AI agents](https://blogs.rachittaneja.in/blog/what-makes-an-ai-agent) | Distinguish a tool acknowledgement from a verified outcome, then examine a lost response. | Show two print jobs with identical timeouts. Reveal printer history before the reader decides whether retrying duplicates a page. |
| [Sources of AI information](https://blogs.rachittaneja.in/blog/where-does-ai-get-its-information) | Separate a training update from a changed input and ask which evidence would support a claim. | Change a spreadsheet cell, then its formula. Compare the next row to see which edit persisted. |
| [Inside an LLM](https://blogs.rachittaneja.in/blog/inside-an-llm-how-a-question-becomes-an-answer) | Start with a pipeline, then inspect local changes to tokens, context and the next choice. | Trace an image from sensor to thumbnail. Zoom into one resampling step and return to the same output dimensions. |
| [Flattening arrays](https://blogs.rachittaneja.in/blog/The-Art-of-Flattening-Arrays) | A manual traversal can be retraced or played. | Keep a folder tree fixed and move a pointer. A growing list of file paths records the visit order. |
| [Variables and data types](https://blogs.rachittaneja.in/blog/understanding-variables-and-data-types-in-javascript) | Small code examples do much of the explaining. | Use a three-line trace when the entire issue is which value a variable holds. Skip an unrelated simulator. |

## Why this changes the design

- [Distill's review of interactive articles](https://distill.pub/2020/communicating-with-interactive-articles/) discusses exploration, explanation and attention costs. Put the prompt beside the relevant diagram, make a revealing state easy to reach, then explain exactly what to notice. An interactive that has to be discovered at the foot of the article comes too late.
- [Kim, Reinecke and Hullman](https://idl.uw.edu/papers/explaining-the-gap) studied prediction, explanation and feedback with data visualizations. Where a misconception matters, invite a specific forecast before revealing the result. Provide evidence after either answer. Their experiments do not imply that every section needs a quiz.
- [Bret Victor's explorable explanations](https://worrydream.com/ExplorableExplanations/) make assumptions changeable within an argument. [Amit Patel's implementation notes](https://simblob.blogspot.com/2018/02/how-i-implement-my-interactive-diagrams.html) explain how one model can drive related views. Derive picture, number, caption and static table from the same underlying observations. Independently recompute the model so a shared error cannot pass by matching itself.
- In [Red Blob Games' pathfinding introduction](https://www.redblobgames.com/pathfinding/a-star/introduction.html), a reader can compare search behaviour on familiar terrain. [Bartosz Ciechanowski's gears](https://ciechanow.ski/gears/) starts with simpler contact and builds complexity. Keep a stable frame of reference. Change one condition, then introduce the exception. Do not animate unrelated parts of the picture.
- Follow [W3C guidance on dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [pausing motion](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). Expose each result by tap and keyboard. Give motion a resting state and keep the explanation available in Calm mode.

## Worked translation to Decrypted

In the queue lesson, readers first see which customer carries over. They predict what happens when the next minute exactly matches capacity. They can then redistribute six people across two buses. At three cups per minute a 3+3 split clears, while 2+4 wastes a slot and leaves one person waiting. Nothing about the total changed. The final photo example lets them inspect the same second under different traffic rates. A flat backlog can hide continuous work.

This sequence is a design example. The coffee and bus renderers are specific to that post. For an unrelated subject build its own progression. The [executable input example](../assets/area-plan.json) asks whether half dimensions mean half as many pixels. Switching width alone and both dimensions keeps the original sizes in view. A 12 by 8 grid produces 96, 48 and 24 pixels. The 8 by 8 case lets the reader test the same rule independently. Do not publish the practice article.
