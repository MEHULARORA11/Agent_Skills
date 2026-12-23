# Research behind the publishing workflow

Reviewed 23 December 2026. The sources below were opened for the indicated sections. Primary documentation describes capabilities, research describes particular study settings and design essays supply ideas to test. The publishing rules are design decisions for this project. Platform behaviour and permissions need a fresh check at release.

## Design decisions that transfer between subjects

The article supplies the problem, vocabulary, data and layout constraints. The agent compares competing predictions, makes the relevant difference visible, then checks that a reader can reverse the action and understand the result without animation. A classroom exercise, diagram or control from one article does not become a template for a different subject.

[Kim, Reinecke and Hullman](https://idl.uw.edu/papers/explaining-the-gap) studied prediction and explanation with feedback on data graphics. Invite a prediction where it will expose a specific misconception, then show why the result differs. This evidence does not justify inserting a quiz after every section.

[Red Blob Games](https://www.redblobgames.com/pathfinding/a-star/introduction.html) and [Bartosz Ciechanowski](https://ciechanow.ski/gears/) demonstrate stable reference frames and progressive changes. Keep the meaningful object recognisable while changing its inputs. [WCAG guidance on animation](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) informs the motion-independent worked result.

**Evidence.** [Schneiders, 2020](https://www.cogitatiopress.com/mediaandcommunication/article/viewFile/2507/1445) compared four formats with 381 participants. Recall benefits varied by comparison, and text performed best per unit of exposure time. A [2026 preprint on privacy-policy presentation](https://arxiv.org/abs/2603.04367) reported stronger engagement and perceived clarity for scrolling explanations with 454 participants. Comprehension was broadly similar across formats. These are different content domains and outcomes. Neither establishes a completion uplift for this publication. Use a short complete explanation first. Put a control at the point where the reader could reasonably predict the wrong result.

[Victor's design essay](https://worrydream.com/ExplorableExplanations/) argues for letting readers interrogate a claim. [The Distill review](https://distill.pub/2020/communicating-with-interactive-articles/) surveys interactive techniques, including feedback on questions. Apply the idea by holding other conditions constant, showing an immediate consequence and explaining an incorrect choice. Test the lesson with a changed case. Record whether a reader can explain the change separately from whether the interaction felt enjoyable.

**Editorial implication.** [Google's technical writing guidance on audience](https://developers.google.com/tech-writing/one/audience) suggests identifying the distance between a reader's initial knowledge and the intended task. The conversation supplies evidence of that distance. Use the follow-up that clarified the subject to design the worked example. Treat the learner's initial question as a clue, never a confession of ignorance. Recheck early answers against later corrections. [Short-sentence guidance](https://developers.google.com/tech-writing/one/short-sentences) informs the instruction to give one observable action at a time.

**Residual risk.** [Google's guidance on generated content](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) recommends manual factual review. The owner wants routine articles published from one invocation. The proposed automation adds independent computation, primary-source checks, disclosure, private fallbacks for unresolved cases and post-release correction. These measures cannot guarantee accuracy or substitute for human judgement. Require human review for the flagship, a new runtime pattern, risky claims or unresolved rights. Never imply the owner personally reviewed a routine article.

## Why restrict JSX?

[MDX syntax](https://mdxjs.com/docs/what-is-mdx/) supports embedding components in prose. [The MDX compiler documentation](https://mdxjs.com/packages/mdx/) also explains that the result is JavaScript and exposes evaluation APIs. Authoring a new experiment from registered components and typed data keeps the generated post on the content side of this boundary. Parse markup before compilation. The site must independently enforce its own allowlist and output rules. A skill-side parser is a quality check, never a sandbox.

For each control define a non-drag alternative and a no-motion path. [WCAG 2.2 on dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) explains when single-pointer alternatives are required. [WAI's slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) describes arrow-key behaviour and risks with touch assistive technologies. [Animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) is Level AAA. The project's decision to suppress nonessential movement is intentional and applies in addition to its AA target. Verify a named result, a button alternative, reset and all required cases in the static fallback.

## Why a separately installed skill?

The [Agent Skills specification](https://agentskills.io/specification) supplies the shared SKILL.md structure. [Codex guidance](https://developers.openai.com/codex/skills/) documents personal discovery and explicit invocation settings. [Claude Code guidance](https://code.claude.com/docs/en/skills) documents the personal directory and manual-only option. Keep one portable skill, allow Codex to select it for plain writing requests while reserving remote writes for explicit publication intent and add the Claude-specific frontmatter during installation. Keep it in the active conversation. A fresh isolated agent may lack the exchanges that explain why the lesson mattered.

The installed skill pins repository identity and a content snapshot, then reads current instructions, schemas, implemented components and publication state. This addresses two distinct failure modes. Guessing the repository from the working directory could write to an unrelated project. Treating the snapshot as permanently accurate could generate obsolete markup.

## How a commit becomes a public article

The GitHub connector must support the required read and write operations. The [Git blobs API](https://docs.github.com/en/rest/git/blobs), [trees API](https://docs.github.com/en/rest/git/trees), [commit API](https://docs.github.com/en/rest/git/commits) and [reference API](https://docs.github.com/en/rest/git/refs) describe separate steps. Preserve the existing tree and use one commit for the complete set of files. Update the branch without force. A single commit prevents the host receiving an MDX file before its JSON. Respect [protected branch rules](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). For authenticated Git the [push manual](https://git-scm.com/docs/git-push) explains non-fast-forward rejection. Recheck the base on any retry.

[Cloudflare Workers Builds documentation](https://developers.cloudflare.com/workers/ci-cd/builds/) distinguishes creating a version from promoting it. Check the real site configuration before making assumptions about the host. A release report must distinguish a source update, successful deployment and observed public content. A timeout calls for reconciliation with the remote commit before another action.

## Acceptance before going live

1. In the target repository verify the renderer, actual implementations of the selected components, schema, export checks, canonical origin, production branch, repository visibility and connector permissions. Use the deployment configured by the owner.
2. In a disposable staging environment run a synthetic conversation containing an early mistake, later correction and private sentinel. Review the article, MDX, sidecars, deployment artefacts and logs. The correction must survive. The sentinel must disappear. A draft request must cause no remote mutation.
3. Check the actual controls at small and large viewports with keys, touch, reduced motion and failed scripts. Independently solve each worked case and a new one using only the static output. Verify the two full feed items and keyboard recovery.
4. Rehearse a changed branch, denied push, rejected build and lost acknowledgement. Confirm preserved unrelated changes and exactly one commit on success. Verify the canonical URL and deployment identity, then rehearse rollback. Local fixtures provide partial coverage only.
5. Ask consenting readers to solve the transfer problem. Compare wrong predictions and the reasons given before investigating time spent. These checks assess the authored lesson. A working reset button alone cannot show that a reader understood it.

## Verification through the local reader

The agent keeps portable evidence in the article and scoped presentation code in the renderer. Tests exercise an action with a named control, verify both the visible consequence and the rendered scene, then check recovery. A successful screenshot comparison still needs visual inspection. The [release guide](skills/publish-learning/references/release.md) covers rebuilding the actual serving checkout and verifying discovery, navigation and interaction after a push.
