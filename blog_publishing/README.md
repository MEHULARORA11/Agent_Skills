# Publish Learning

Turn a learning conversation into an original interactive article for [Blog_Site](https://github.com/MEHULARORA11/Blog_Site). This repository contains the authoring skill, its tooling and an example. The website remains a separate project.

**Default delivery** is a verified GitHub commit and a reader-visible post on the owner’s local Blog_Site at `http://localhost:3000`. The [release guide](skills/publish-learning/references/release.md) explains how to rebuild a stale preview without duplicating a post. A hosted deployment requires its own production checks.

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

**These invocations request publication** to `MEHULARORA11/Blog_Site` on `main`. For a private preview, append **draft only, don't push**. This shortcut applies to one new article and only when invoked explicitly. In Codex an ordinary writing request such as “Write a blog for this content” can also select the skill to create a tested private article. Explicitly invoke the skill or request publication to Blog_Site to push. Claude Code remains manual. Removing the installed skill directory disables it for that client. Keep the source repository for updates. Review changes and move the old installation aside before installing a new version.

The assistant needs access to the learning conversation, public research, a private writable directory, Node, the trusted site source, its build tools and a GitHub connector or authenticated Git. A connector can have different permissions from local Git. The installer never changes account or branch rules. A draft remains private when essential history, evidence, permissions or the site build are missing.

## How the agent designs a post

The skill researches the current subject and writes a complete manuscript. It reads each section for claims that need an experiment, then uses the actual paragraph, the following interpretation and the reader’s likely mistake to design the interaction. It can implement custom React views with scoped styles, controlled motion and shared state. Every enhanced view retains a portable worked explanation.

Read [the writing workflow](skills/publish-learning/references/design-process.md), [visual design decisions](skills/publish-learning/references/studio.md) and [implementation](skills/publish-learning/references/native-views.md). The agent selects the representation after reading the manuscript. No sample article, reference-site analysis or topic-specific visual template is installed with the skill. Test fixtures stay in this repository.

## What gets written

The approved change contains the article’s MDX and required local data and artwork. A custom presentation also includes an article-specific React view, CSS module and a small lazy-loading registration. The static compiler keeps the MDX data-only. Plans, source notes, visual captures and browser cases stay private. The [bundle reference](skills/publish-learning/references/bundle.md) describes the validated portable components.

## Test against the renderer

[Rehearse in a disposable site copy](skills/publish-learning/references/bundle.md#rehearse-privately-when-a-trusted-site-checkout-exists) and follow the [browser checks](skills/publish-learning/references/release.md). The bundled Chromium and WebKit script inspects custom views and the seven portable lesson types using the site’s Playwright installation. Compare the private screenshots with the intended user action and the static result. A local preview does not authorize a public release.

## Reproduce a draft and run the tests

From the `blog_publishing/` directory, use a private output directory. Nothing here needs GitHub credentials.

```sh
npm ci --ignore-scripts --no-audit --no-fund --prefix skills/publish-learning/scripts
node --test test/*.test.mjs
out="$(mktemp -d)"
skill=skills/publish-learning
node "$skill/scripts/design.mjs" "test/fixtures/collision/manuscript.md" "test/fixtures/collision/plan.json" "$out"
node "$skill/scripts/check.mjs" "$out/missed-wall"
node skills/publish-learning/scripts/lesson.mjs examples/prints.json "$out"
node skills/publish-learning/scripts/check.mjs "$out/one-more-print"
```

Each generation and check pair should print matching digests and draft status. The collision example contains eight public files and the printing example contains three. If the directory already exists, choose a new output directory. For a missing parser, re-run the locked npm install command above. For a denied write, keep the draft and inspect the connector permissions and branch policy.

The tests use disposable local Git repositories, synthetic input and simulated build artefacts. They exercise the publication transaction without contacting GitHub. Run the [connected rehearsal](RESEARCH.md#acceptance-before-going-live) against the actual site before enabling live publication. Do not publish the example as an owner experience.

## Read further

[Skill instructions](skills/publish-learning/SKILL.md) · [Research and decisions](RESEARCH.md) · [Interaction guide](skills/publish-learning/references/interactions.md) · [Release procedure](skills/publish-learning/references/release.md)
