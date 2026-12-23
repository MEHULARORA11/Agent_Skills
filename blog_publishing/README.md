# Publish Learning

Turn a learning conversation into an original interactive article for [Blog_Site](https://github.com/MEHULARORA11/Blog_Site). This repository contains the authoring skill, its tooling and an example. The website remains a separate project.

**Publication status on 23 December 2026.** [Blog_Site main at 0ff7e74](https://github.com/MEHULARORA11/Blog_Site/commit/0ff7e7425dcfb556a82feabf10b2e598de5cb7b1) includes the renderer. A clean checkout successfully prepared and previewed a sample article with its required data and images. No example was sent to the blog. Before publication confirm the current main commit, production settings, review records and hosting integration. A successful push and an observed public article are separate outcomes.

## Install on your machine

Use Node 22 or later, npm and Git. From this repository run one command.

```sh
node install.mjs both
```

Use `codex` or `claude` instead of `both` to install for only one client. The installer copies the skill to the personal skill directory, prepares the locked parsers with lifecycle scripts disabled and checks the included example. It refuses to overwrite an existing installation. It does not install the website or request a token. Open a new session if discovery has not refreshed. Use the same conversation in which you learned the topic.

| Client | Personal location | What to type after learning |
| --- | --- | --- |
| Codex | `~/.agents/skills/publish-learning/` | `$publish-learning Write a blog about what we learned above.` |
| Claude Code | `~/.claude/skills/publish-learning/` | `/publish-learning Write a blog about what we learned above.` |

**These invocations request publication** to `MEHULARORA11/Blog_Site` on `main`. For a private preview, append **draft only, don't push**. This shortcut applies to one new article and only when invoked explicitly. The installer disables implicit invocation for both clients. Removing the installed skill directory disables it for that client. Keep the source repository for updates. Review changes and move the old installation aside before installing a new version.

The assistant needs access to the learning conversation, public research, a private writable directory, Node, the trusted site source, its build tools and a GitHub connector or authenticated Git. A connector can have different permissions from local Git. The installer never changes account or branch rules. A draft remains private when essential history, evidence, permissions or the site build are missing.

## Plan and write each blog

The skill first outlines the subject and writes a full standalone manuscript. It then plans the experiments around the hardest paragraphs and checks both control behaviour and static evidence. Read the [deep reference study](skills/publish-learning/references/llm-study.md) and [authoring process](skills/publish-learning/references/design-process.md). See the [collision manuscript](skills/publish-learning/assets/collision/manuscript.md) and [private planning example](skills/publish-learning/assets/collision/plan.json) for a sequence that moves from an animated crossing to a visual comparison and a numerical counterexample. The extra files stay out of the site. Only final MDX and referenced assets and data go in its article commit.

## What gets written

Read the [sample article](examples/drafts/one-more-print/index.mdx) alongside its [input plan](examples/prints.json). The synthetic lesson asks why reducing an order from nine prints to eight saves a trip while reducing sixteen to fifteen does not. Its [observations](examples/drafts/one-more-print/data/bike-loads.json) drive an input experiment and the matching static table. A [different carrying capacity](examples/drafts/one-more-print/data/last-load.json) tests whether the reader can apply the idea.

See the [seven article studies](skills/publish-learning/references/interactive-studies.md), [design workflow](skills/publish-learning/references/interactions.md) and [runnable image scaling plan](skills/publish-learning/assets/area-plan.json). The installed copy includes all three.

The agent can compose Compare (original before and after diagrams), ScenarioLab (switchable line or bar comparisons), ParameterExplorer, KnowledgeCheck, CodeStepper, ScrollStory and AnimatedDiagram. The helper creates original article content and data for registered JSX components. The site implements their React or native controls. New executable component code belongs in a separate engineering review. The helper's conservative new-post profile covers the seven patterns, ordinary Markdown and PNG figures. It does not implement every optional contract field, editing and retirement, SVG processing or a browser renderer.

## Test against the renderer

[Rehearse in a disposable site copy](skills/publish-learning/references/bundle.md#rehearse-privately-when-a-trusted-site-checkout-exists) and follow the [browser checks](skills/publish-learning/references/release.md). The bundled Chromium and WebKit script inspects all seven supported lesson types using the site’s Playwright installation. Compare the private screenshots with the intended user action and the static result. A local preview does not authorize a public release.

## Reproduce a draft and run the tests

From the `blog_publishing/` directory, use a private output directory. Nothing here needs GitHub credentials.

```sh
npm ci --ignore-scripts --no-audit --no-fund --prefix skills/publish-learning/scripts
node --test test/*.test.mjs
out="$(mktemp -d)"
skill=skills/publish-learning
node "$skill/scripts/design.mjs" "$skill/assets/collision/manuscript.md" "$skill/assets/collision/plan.json" "$out"
node "$skill/scripts/check.mjs" "$out/missed-wall"
node skills/publish-learning/scripts/lesson.mjs examples/prints.json "$out"
node skills/publish-learning/scripts/check.mjs "$out/one-more-print"
```

Each generation and check pair should print matching digests and draft status. The collision example contains eight public files and the printing example contains three. If the directory already exists, choose a new output directory. For a missing parser, re-run the locked npm install command above. For a denied write, keep the draft and inspect the connector permissions and branch policy.

The tests use disposable local Git repositories, synthetic input and simulated build artefacts. They exercise the publication transaction without contacting GitHub. Run the [connected rehearsal](RESEARCH.md#acceptance-before-going-live) against the actual site before enabling live publication. Do not publish the example as an owner experience.

## Read further

[Skill instructions](skills/publish-learning/SKILL.md) · [Research and decisions](RESEARCH.md) · [Interaction guide](skills/publish-learning/references/interactions.md) · [Release procedure](skills/publish-learning/references/release.md)
