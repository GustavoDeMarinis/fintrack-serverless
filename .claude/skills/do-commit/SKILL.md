---
name: do-commit
description: Commits the current changes with an appropriate message, delegating the diff-reading and message-writing to a Haiku subagent (fast/cheap, since it's a mechanical summarization task). Use when the user says "do-commit", "haz commit", "commit this", or otherwise asks to commit the current changes.
---

# do-commit

Delegates the actual commit to the `do-commit` subagent (`.claude/agents/do-commit.md`, pinned to `model: haiku`), since reading a diff and writing a commit message doesn't need a stronger model.

## Steps

1. Invoke the `do-commit` subagent via the Agent tool (`subagent_type: "do-commit"`), run **in the foreground** — you need its result before you can report back to the user. No extra prompt context is required beyond confirming the intent: commit the current working-tree changes with a message that fits the repo's existing commit style.
2. Relay the subagent's outcome to the user verbatim in substance: the commit hash + message it used, or why it stopped (nothing to commit, a suspicious file it wouldn't stage, a failed hook).
3. If it flagged a suspicious file or stopped short, do not try to work around it yourself — surface it and let the user decide.

## Notes
- User-invoked only; never wire this into a Stop hook or run it unprompted.
- Inherits the global Git Safety Protocol: no `-A`/`.` staging, no `--no-verify`, no force flags, no `--amend`, never pushes.
