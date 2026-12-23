# Publish once and verify the reader's path

An explicit publication request in this skill targets `MEHULARORA11/Blog_Site` main and the owner's local preview, normally `http://localhost:3000`. A push can trigger a configured hosting integration. Check the real branch policy and destination before writing. For a private preview keep all changes in a temporary checkout, use a separate port and stop before any push or working-site refresh.

## Establish the two checkouts

`SKILL` is the installed skill directory. `PRIVATE` contains the sanitised manuscript, plan, draft and optional lab. `SITE` is the owner's working Blog_Site checkout. Locate it from the active site project or an explicit `BLOG_SITE_ROOT`, otherwise check `$HOME/Code/Blog_Site`. Verify the fetch and push URLs, branch, current SHA, local changes, dependencies and listener. Never infer a destination from an unrelated project. `ROOT` will be the **separate disposable checkout** returned by prepare.

```sh
git -C "$SITE" remote get-url origin
git -C "$SITE" remote get-url --push origin
git -C "$SITE" status --short --branch
B=$(git -C "$SITE" ls-remote --exit-code origin refs/heads/main | cut -f1)
```

Read [the active contract](repository.md). Verify the exact main revision, article ID, slug, publication status, date, tags, assets, data, aliases and any existing commit. Compare the local checkout and generated output. Use locked dependencies in both checkouts. Install the site's pinned Playwright browsers if missing. Do not reset, stash, kill an unrelated listener or replace production output. The helper accepts only the pinned HTTPS or SSH Git URLs, a clean main and a fast-forward. Check why incoming application changes exist before running them.

## Recover an existing post

If main already contains this published post, inspect its source and previous commit first. Use the actual ID and current verified main SHA. Check for a stale running build even when the working tree is current. Skip authoring, prepare and send.

```sh
node "$SKILL/scripts/release.mjs" refresh "$SITE" "$B" "$ID" 3000
```

This command makes no commit. It can fast-forward a clean checkout over post-only changes. If a prior push included renderer code and local main still lags, verify every incoming path and exact source against the reviewed commit first. On a clean main with the expected parent, fetch the pinned remote and use `git -C "$SITE" merge --ff-only --no-autostash --no-overwrite-ignore "$B"` for those verified files, then refresh. Preserve unrelated changes. If the post itself is incomplete, trace the first missing reference through validation and the route graph. Repair only the authorised problem. Never append a second bundle or hand-edit generated pages.

`npm run dev` builds once, then serves `.preview/demo`. `npm start` serves `dist`. The helper validates and rebuilds the real demo and the local dist when safe, recognises a matching listener or starts a loopback preview if free, and tests served bytes and navigation. Opening a disposable preview alone will leave the owner's existing tab stale. Never change `SITE_URL` to make an article appear. The current build derives `/writing/<slug>/` from published metadata.

## Prepare a new post

1. Finish the [manuscript, experiments and portable bundle](design-process.md). Record `ID` and inspect the draft. Ensure every asset and data file is present. Refresh B and check for collisions and the result of any earlier attempt.
2. Prepare from the exact pinned revision. Append `ssh` if that is the authenticated transport. Record the returned `ROOT` and published `DIGEST`. Preparation changes the private copy's status and adds today's UTC date. Do not substitute the draft digest.

```sh
node "$SKILL/scripts/check.mjs" "$PRIVATE/drafts/$ID"
node "$SKILL/scripts/release.mjs" prepare "$PRIVATE/drafts/$ID" "$B"
```

3. For a subject-specific view, follow [native views](native-views.md). Review the exact three source files in `LAB` before building. The first command prints the digest to record as `VIEW`. The second attaches just that revision. Read its diff and newly created files. If every required behaviour already exists in the renderer, omit this step and the final VIEW argument below. Never omit the view simply to get a green check.

```sh
node "$SKILL/scripts/lab.mjs" "$ROOT/content/posts/$ID" "$LAB"
node "$SKILL/scripts/release.mjs" enhance "$ROOT" "$B" "$ID" "$DIGEST" "$LAB" "$VIEW"
git -C "$ROOT" status --short --untracked-files=all
git -C "$ROOT" diff -- components/Enhance.tsx
```

4. Inspect the site's package scripts, install from the lockfile and run the real validation, build and type checks. Use an unused port distinct from 3000. Avoid exposing credentials to a build. Read each warning and resolve errors. If the article or implementation changes, prepare the new revision afresh.

```sh
(cd "$ROOT" && npm ci && npm run validate && PORT=3271 npm run build && npm run typecheck)
node "$SKILL/scripts/release.mjs" preview "$ROOT" "$B" "$ID" "$DIGEST"
(cd "$ROOT" && PORT=3271 npm start)
```

5. Leave that server running. In a separate shell use the same absolute variables. Test both engines when available.

```sh
node "$SKILL/scripts/browser.mjs" "$ROOT" "$ID" "$DIGEST" 3271
LESSON_BROWSER=webkit node "$SKILL/scripts/browser.mjs" "$ROOT" "$ID" "$DIGEST" 3271
```

Inspect the untouched viewport screenshots and the detail crops. The latter hide sticky chrome. Verify every lesson, visual result, cross-section action, recovery, an unexpected case, reduced motion, print and scripting disabled. Check both light and dark layouts, touch, keyboard and the reading order. Apply the [two review passes](studio.md). Check the route graph, actual links and both feed bodies. Run relevant site tests and reconcile any fixture assumptions about a single post with actual multi-post behaviour. Never weaken a test to publish.

## Send and verify locally

Use **one** authenticated transport. Prefer a connected GitHub tool if it can guarantee the same exact file tree, parent, complete binary preservation and rejection of concurrent updates. For the reviewed custom view transaction, the Git helper implements the full sequence. Never split an article across create-file calls.

With the staged server still running, use this command for local publication. For a stock-only article omit the last argument.

```sh
node "$SKILL/scripts/release.mjs" send-local "$ROOT" "$B" "$ID" "$DIGEST" "$SITE" 3000 "$VIEW"
```

The helper checks that the staged server serves the built files, opens the article from a listing and search, and exercises the custom cases. It checks the actual local checkout before writing. The exact one-parent commit adds the complete article and, for a reviewed view, its TSX, CSS module and a deterministic edit to the lesson loader. No plans, browser cases, environment files, generated output, private notes or unrelated paths. It pushes without force, checks main, fast-forwards the serving checkout to that commit, rebuilds and repeats the local checks. Stop only the disposable server you started. Leave the owner's preview available.

For a connector capable of the same transaction, verify B and its tree, review the same exact paths and bytes, create the blobs and a tree extending that base, then a single commit with parent B. Verify the full diff and blob hashes, recheck main and update it once without force. Refresh the working checkout at the confirmed SHA and replay the same browser assertions. If the connector can't preserve the complete change use the Git helper before making any writes. Respect branch protections.

Check the returned SHA, title, canonical slug route, actual archive and topic page links, latest homepage card when among the first twelve, Pagefind result, sitemap, social image, Markdown and feed membership for the active window. Use the reported URL. A successful build, a matching text string somewhere in HTML or a bare HTTP 200 is insufficient.

If a push times out, inspect main, the candidate commit and its parent before any retry. If present, recover that existing post. If main moved before publication, rebase the **work plan** onto a fresh verified snapshot, recheck collisions and repeat preparation and tests. Never force, create duplicates or disable checks. Report a verified push separately if local recovery is blocked.

## Hosted releases only

An explicit request for a public deployment adds the site's actual production requirements. Check owner-approved HTTPS identity, warning review records tied to content hashes, any previous manifest, build settings, hosting branch and permissions. Use `npm run release` per the active site instructions. Never manufacture approvals, strip noindex, change hosting or commit secrets. The public `verify` and stock `send` commands require production output. Never use `send-local` as proof of production readiness.

```sh
node "$SKILL/scripts/release.mjs" verify "$ROOT" "$B" "$ID" "$DIGEST"
node "$SKILL/scripts/release.mjs" send "$ROOT" "$B" "$ID" "$DIGEST"
```

For a custom production view use the target's reviewed engineering release process and the same exact-file and browser checks. Choose a single transport. Follow the associated deployment, verify the matching commit, canonical URL, article, interactions, archive and feeds on the approved origin before reporting **Live**. Record missing evidence honestly. A production failure after a push calls for diagnosis at that SHA.
