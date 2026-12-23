# Agent Skills

## plan

`plan` uses your prompts and product instructions as the primary brief, researches the project, and creates a reviewable `docs/` folder with a PRD, architecture, decisions, sources, and other specifications the project needs. An existing README or project is not required. Invoke it again with feedback to revise the existing documentation.

The [`plan/`](plan/) folder follows the [Agent Skills format](https://agentskills.io/specification). File access is needed to write project documents; current internet research needs a browsing tool or network access in the host environment. The skill reports unavailable capabilities and follows the user's instructions and the host's permissions.

### Install

- **Codex:** Copy `plan/` to `~/.codex/skills/plan/` (or the skills directory configured by your Codex environment), then start a new session if needed. Invoke it as `$plan`.
- **Claude Code:** Copy `plan/` to `~/.claude/skills/plan/` for personal use, or `.claude/skills/plan/` in a project. Invoke it as `/plan`. See [Claude Code skills](https://code.claude.com/docs/en/skills) for current discovery rules.
- **Other compatible agents:** Install the complete `plan/` folder in the agent's documented skills location, or supply its `SKILL.md` and referenced files as instructions. Some chat interfaces require uploading a ZIP and may not support web or filesystem access.

The skill creates or updates documentation only when the host's active mode and permissions allow it. It does not start implementing a project without a separate user request.
