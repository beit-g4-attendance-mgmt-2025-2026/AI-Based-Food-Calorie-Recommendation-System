# Lean Agent setup

An explicit setup request starts installation of missing dependencies. Follow the host's permission prompts. Reuse working installations and keep going with independent steps when a component is unavailable.

## Inventory

Identify the active agent, OS, architecture, RAM and available disk on the model storage volume. Check for Node/npx, Ponytail, Graphify, uv or pipx, a local model runtime, usable downloaded models, and OCR. A package being installed and a service returning a successful inference are separate checks. In a remote or cloud shell, inventory that host and use the owner's computer only through an authorized local connection.

## Coding tools

- **Ponytail** — Check the active agent's skill directories. For a missing skill, run `npx skills add https://github.com/DietrichGebert/ponytail --skill ponytail -g -a codex -y`; use `-a claude-code` for Claude Code or both IDs if the user requested both. Confirm the skill was installed. Use full mode. [Upstream Ponytail](https://github.com/DietrichGebert/ponytail)
- **Graphify** — If the CLI is missing, use `uv tool install graphifyy` or `pipx install graphifyy`. If neither is installed, install uv via the [official uv instructions](https://docs.astral.sh/uv/getting-started/installation/) for the OS. Find the installed executable with `uv tool dir --bin` if PATH has not refreshed. If the agent's Graphify skill is missing, run `graphify install --platform codex` or `graphify install --platform claude` as appropriate. Verify `graphify --help` and skill registration. Start with scoped queries against an existing graph. [Upstream Graphify](https://github.com/Graphify-Labs/graphify)

## Local inference

Reuse a working on-device model if it fits the job. If the runtime is missing, install Ollama using a supported route. On macOS with Homebrew, run `brew install ollama`. On Windows with WinGet, run `winget install --id Ollama.Ollama -e`. Otherwise follow the official OS instructions, including any required user approval. Avoid changing system-wide startup settings when a user-scoped process suffices. [macOS](https://docs.ollama.com/macos) · [Windows](https://docs.ollama.com/windows) · [Linux](https://docs.ollama.com/linux)

Use a local, loopback-only endpoint. Check `http://127.0.0.1:11434/api/tags`; if no Ollama server is active, start `ollama serve` with `OLLAMA_HOST=127.0.0.1:11434` through the host's background process facility. Explicitly target that endpoint in each smoke request. Starts that do not survive the session should be reported.

Use `ollama list` and model capabilities to choose a suitable installed model. For a fresh download, use [Gemma 3](https://ollama.com/library/gemma3) as a starting point. Choose `gemma3:4b` for image understanding on a machine with at least 16 GB RAM and 8 GB free on the model volume. For text-only work or smaller hosts, use `gemma3:1b` starting at 8 GB RAM with 3 GB free, or `gemma3:270m` starting at 4 GB RAM with 1 GB free. These are conservative setup thresholds; adjust for available memory and current model sizes. Use OCR for image text when the host only fits a text model. Pull only the selected model with `ollama pull <tag>` against the local server. If disk or memory is insufficient, retain the text/OCR workflow and report the blocker.

Send a short synthetic request to the local [Ollama generate API](https://docs.ollama.com/api/generate) with `stream:false` and a small output limit. For vision, also try a synthetic image with a known label. Verify a meaningful answer before routing actual work to the model. Keep model tags concrete and local; skip hosted fallback unless the user chose one.

### Optional OpenCode worker

If the user chooses hosted delegation, check the free model they selected with `opencode models`. For DeepSeek V4.1 Flash Free, the model ID is `opencode/deepseek-v4.1-flash-free` while the [offer](https://opencode.ai/docs/console/models/) is available. Use `opencode run --archived --model <id>` with a short sanitized prompt from a temporary directory outside the repository. Deny worker tools, keep screenshots, private source and credentials out of the prompt, and verify a synthetic request first. Continue in the lead agent if the free model is unavailable.

## Local OCR

- On macOS, compile [the Vision helper](../scripts/vision-ocr.swift) with `swiftc -O <skill>/scripts/vision-ocr.swift -o <user-bin>/lean-vision-ocr` if the compiler is available. Reuse existing working local OCR. For Burmese, install Tesseract and its `mya` language data using the platform package manager or the [upstream language data](https://github.com/tesseract-ocr/tessdata_fast/blob/main/mya.traineddata) in a user-owned tessdata directory. On Linux or Windows use [Tesseract](https://tesseract-ocr.github.io/tessdoc/Installation.html) with the selected language data.
- Check language availability with `tesseract --list-langs` (pass `--tessdata-dir <dir>` for a custom directory). Use `tesseract <image> stdout -l mya+eng --psm 11` for sparse mixed text. Verify against a small synthetic image for each configured language.
- Prefer Ardia or another installed browser's text and accessibility interface. If pixel text is needed, pass an explicit screenshot output path under a private run directory. Use an `EXIT` trap on POSIX shells or `try/finally` in PowerShell. Remove only files created by the current capture. Keep requested deliverables.

## Persist and verify

Use the active agent's user instructions file, normally `${CODEX_HOME:-$HOME/.codex}/AGENTS.md` or `~/.claude/CLAUDE.md`. Use the project file when requested. Read the destination and its existing conventions first. Add or update one clearly marked Lean Agent section using the working defaults. Preserve existing rules and personalize the tool commands and model to verified results. Detect a prior section before appending. If a user's rule conflicts, preserve it and report the conflict.

Inspect the final diff and verify the relevant skills and commands are reachable. Report verified dependencies, model and OCR results, modified files, and any blocked checks. Tell the user when a new session is needed to load installed skills or changed instructions.
