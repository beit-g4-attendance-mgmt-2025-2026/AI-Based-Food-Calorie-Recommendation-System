---
name: lean-agent
description: Set up a local-first, token-conscious workflow for Codex or Claude Code. Use when asked to run Lean Agent setup, use existing hardware for OCR or inference, or configure Ponytail and Graphify for lean coding.
---

# Lean Agent

## Setup

When the user asks to run setup, follow [the setup guide](references/setup.md). Detect and reuse working tools, automatically install missing dependencies through the supported route, verify them, and merge a short policy into the active agent's user instructions. Use a project file instead when requested. For an explanation or audit, report findings and leave installation for an explicit setup request.

## Working defaults

- **Read text first.** Prefer targeted DOM, accessibility, CLI, or log output. If you need pixels to read text, save the relevant crop to a private local temporary directory and OCR it locally. Register cleanup before capture and delete temporary captures on success or failure. Return only relevant, redacted lines. Ask before uploading a screenshot when local inspection cannot answer the question.
- **Keep changes small.** Use Ponytail full mode. Reuse existing code and dependencies. Use targeted `rg` for small lookups. For architecture or repeated navigation, query a current Graphify graph with a small budget, verify the relevant source, and refresh affected indexes when needed. Prefer local code-only extraction.
- **Scope worker inputs.** Use shell tools for deterministic work and a verified local model for bounded summarization or drafting. Use a hosted worker only when selected by the user, with minimal sanitized context. The lead agent reviews drafts or diffs and runs the checks.
- **Check the version that matters.** For an existing project, fetch remote refs, compare branch, HEAD, upstream and working tree, and check the released commit when available. Preserve unrelated edits. Label local-only findings when remote or deployment access is missing.
- **Verify the result.** Define an observable outcome. For user-facing changes, exercise the affected flow in the running app or device when accessible. For authorized releases, confirm the intended commit or build is live. Report evidence, environment, and gaps.
