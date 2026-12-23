# One publication, one commit

Stop at a private draft for any dry run. Publishing requires an explicit owner request in this skill, correct repository, fresh base SHA, completed editorial checks, supported live renderer, working build, permission to write and a confirmed production deployment path. Do not assume all GitHub plugins support these operations. Respect branch protections and the installed client's permission controls.

## Prepare and test

1. Refresh [repository context](repository.md). Establish exact `main` SHA B and its tree T before authoring, and check again now. Check prior retries, ID, slug, canonical collisions, redirects, reserved routes and any change in schema. Keep the draft outside the checkout. Review active deployment branch and URL configuration. Do not treat installing the skill as permission to publish.
2. If authenticated read access through Git is available, run the following. Append `ssh` to prepare if necessary. It clones the pinned destination into a disposable directory, refuses stale B and writes only one new published bundle dated today UTC. Record the returned checkout ROOT, id ID and **published** digest DIGEST. Never use the owner's working tree for these commands.

```sh
node "$SKILL/scripts/release.mjs" prepare "$PRIVATE/drafts/$ID" "$B"
```

3. In ROOT follow the trusted site's lockfile, documented validation, static production build, portable export and preview instructions. Read project scripts first. Avoid exposing credentials to builds and never execute code from the chat. Inspect the exact diff and public output. Recompute numeric cases, use controls with keyboard and touch, check static parity with scripting disabled, Calm, print, archive and both complete feed entries. Verify draft exclusion. Correct failures in the private plan and prepare afresh. A site with only docs has no build.
4. For the Decrypted Next.js implementation, after reviewing scripts and installing the locked dependencies in the disposable site, run `npm run validate` and `npm run build`. Run the following local check, then serve with `npm start` in ROOT. This preview check accepts noindex. It has no write transport and cannot authorise a send.

```sh
node "$SKILL/scripts/release.mjs" preview "$ROOT" "$B" "$ID" "$DIGEST"
```

With that local server running on the same port used for the build, run this browser check from a separate shell. Replace 3000 if needed.

```sh
node "$SKILL/scripts/browser.mjs" "$ROOT" "$ID" "$DIGEST" 3000
```

Use `LESSON_BROWSER=webkit` before the same command for WebKit. The script uses the trusted site's installed Playwright and Chromium by default. It checks the served article bytes against dist, exercises the generated controls, checks explanation visibility in print, with reduced motion and with JavaScript disabled and writes screenshots under the system temporary directory. Inspect the untouched viewport images first. The component detail crops hide the site’s sticky navigation, progress and skip link while taking the crop. Inspect decisive steps and combined views as well as resets. Confirm the proposed change is visible, that neighbouring labels still fit and that navigation never obscures the action. A pass establishes the tested UI states only. Separately follow the editorial review, check calculations and inspect print and reduced motion. If the renderer has changed, reconcile its selectors and check the same results manually. Never submit captures, the private plan or test data.

5. Use the approved production build for the pinned repository. Decrypted uses `npm run release` with owner-approved site identity and origin, review records for each warning tied to the current content hash, and any required previous release artifacts. Follow the actual build script. Do not manufacture reviews, approve on the owner's behalf, strip noindex or commit the environment. If approval or infrastructure is unavailable, preserve the draft and explain what the release still needs. Verify the public output below. Read the published files and confirm only the new bundle will be uploaded. If the rendering layout or review policy changes, reconcile the adapter first.

```sh
node "$SKILL/scripts/release.mjs" verify "$ROOT" "$B" "$ID" "$DIGEST"
```

With connector-only GitHub access, obtain the same complete, trusted snapshot of B through supported read or archive tools in a private directory. Never send tokens to a download service. Verify revision and completeness. Use the exported overlay(root, bundle) and verifyBuild(root, id, digest) functions in scripts/release.mjs on this disposable snapshot for the same checks. If the snapshot, build, or connector cannot be verified, preserve the draft. Do not assume a read-only connector grants shell credentials.

## Choose exactly one transport

**GitHub connector.** Discover tool names and parameter schemas at runtime. For a Git Data connector use this sequence.

1. Confirm repository `MEHULARORA11/Blog_Site`, branch `main`, base commit B and its tree T again. No renames, deletions or unrelated files. Compare exact bytes against the verified manifest at `content/posts/<id>/`.
2. Create one blob per reviewed file. Use UTF-8 for text and base64 for binary when supported. Check each returned blob SHA against `git hash-object --no-filters <file>` locally. Never transport control files or the private plan. If the connector cannot preserve bytes, use the Git path before updating any ref.
3. Create a single tree using **base_tree_sha T**, mode 100644, type blob, exact path and blob SHA for each entry. Omitting the base can drop unrelated files. Create one commit with parent B and that new tree. Verify its path list and parent before moving a branch. Re-read main. If it changed, discard the attempt and repeat all checks on a fresh snapshot once. On further change retain the draft and report contention.
4. Update main once with the commit SHA, expected SHA B when supported, and force false. No force-with-lease. A connector with a single multi-file operation is usable only if it can guarantee the same parent, exact file set and stale-head rejection. Never use repeated create_file calls on production.
5. If a tool times out after an update, inspect main and the candidate SHA before retrying anything. A protected branch is a policy boundary. Use a draft PR only if separately authorised, otherwise report the block. Never relax protections.

**Local Git.** With authenticated access and the previously verified prepare checkout, use this instead of connector writes. The helper checks the pinned destination and base, matches the digest and staged paths, commits only the article and pushes the exact SHA to main without force. It never edits the user's working checkout. A failed send may have succeeded remotely. Inspect the remote before another attempt.

```sh
node "$SKILL/scripts/release.mjs" send "$ROOT" "$B" "$ID" "$DIGEST"
```

## Verify the outcome

Read back the commit, parent, file list and branch. Report **Pushed** with the commit link only when the commit is confirmed. Follow the associated deployment to success or failure when accessible. A green unrelated check, successful local build or HTTP 200 from a stale page proves too little. For **Live**, verify the matching deployment, canonical article route, expected new title and explanation, usable interaction, archive link and both full feed items on the configured production origin. Check status at most six times over five minutes unless the owner has requested continued monitoring. Report pending evidence honestly. Save the confirmed commit link and current state in the owner’s reply. If publication fails after the push, retain the SHA and identify the failing stage. Do not push duplicates, revert, bypass CI, alter hosting, or claim the previous version is serving without checking.
