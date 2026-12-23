# Blog_Site context

The single destination is [MEHULARORA11/Blog_Site](https://github.com/MEHULARORA11/Blog_Site), production branch `main`. The skill may be installed globally and the current directory may be an unrelated project. Never use that project's remote, notes, secrets or index as a default. The skill repository is a separate project.

## Refresh before writing

At the inspected baseline `24e718bcf4079439d58879835b7d4a1cd12b8c64` the repository contains plans. No site build, deployed origin, registered JSX runtime or successful smoke test was established there. Refresh this snapshot on every invocation. This fact can change.

1. Use the connected GitHub tools to read repository identity, visibility, full current main SHA, tree and pertinent files at that SHA. Alternatively inspect a clean checkout from the pinned remote. Record the commit privately. Confirm the active production branch and deployment policy. Never assume a private repository or silently follow a rename.
2. Read live repository instructions and `docs/README.md`. Then inspect `docs/02-content/{authoring-guide,mdx-content-spec}.md`, `docs/03-experience/{component-catalog,interaction-principles-and-patterns}.md`, `docs/04-engineering/{architecture,qa-and-release}.md` and the publishing section of the PRD. Ignore archived plans. Check actual schema, component registry, package scripts, lockfile, release checks, canonical site URL and two recent public posts if present. Read validation or export fixtures for each selected component. Use current audience conventions without borrowing phrasing.
3. Inspect existing post IDs, slugs, titles, redirects and related topics. Prefer a stable descriptive ID and an equally short slug. If a published article already answers this question, identify the overlap. Never update, retire or redirect it through this new-post workflow.
4. Check for drift. This package knows contract 1. Newer versions, a different branch or an incompatible registry need reconciliation before sending. Repo access is important for publication. Offline drafting remains possible with this snapshot. If work is interrupted save only the sanitised draft and an opaque base commit privately.

## Snapshot of the contract

- The source is `content/posts/<id>/index.mdx`. Sidecars live in that directory's `data/` or `assets/`. Filenames are lowercase ASCII slug segments with one extension. Do not edit routes, the homepage, search data, component maps or feeds. A successful site build should discover the bundle.
- Intended reading route is `/writing/<slug>/`, archive `/writing/`, complete feeds `/feed.xml` and `/feed.json`. Obtain the canonical HTTPS origin from the actual site configuration. The GitHub URL is not the article URL. Cloudflare Workers Builds is a proposal until independently observed.
- The proposed renderer is static Astro with registered MDX components and selective React enhancement. Visual language uses a light reading surface, dark ink, serif headings and restrained red and teal accents. Use text labels and distinctions beyond colour. Use site primitives for layout and controls.
- English prose. H1 comes from the title. Start body headings at H2 and stop at H4. Use local figures, ordinary code fences, Markdown links, tables and footnotes. Dates are quoted UTC calendar dates. Drafts never enter public Git through this shortcut. Substantive AI disclosure is required. Keep any existing commercial or rights questions out of automatic release.
- Never upgrade a planned component to “implemented” because it appears in documentation. Check the actual renderer and its export tests. An exact match between a generated example and this snapshot is useful during development, yet insufficient to establish live support.
