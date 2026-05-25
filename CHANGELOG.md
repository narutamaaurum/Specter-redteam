# Changelog

All notable changes to SPECTER are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned
- Backend API proxy for production (Cloudflare Worker)
- Mission history with replay
- Shareable seed codes
- See [ROADMAP.md](docs/ROADMAP.md) for full list

## [0.2.0] — 2026-05-25

### Added
- **`KeyGate` component** — proper in-app API key entry screen replacing `window.prompt()`
- **`validateKey()` helper** — client-side validation (sk-ant- prefix, length bounds, no whitespace)
- **Persistent stats** — XP, level, missions, accuracy, streak now survive page reload via localStorage
- **Boot-skip on same session** — sessionStorage flag prevents boot sequence on every reload
- **CFG menu** — top-right config dropdown with `RESET API KEY` and `RESET STATS` actions
- **`onAuthFailed` flow** — 401 from API now bounces user back to KeyGate cleanly
- **MITRE ATT&CK field** — scenario schema now includes `mitre_ids` array per step
- **Safety clause in system prompt** — explicit guardrails against real CVEs, working exploits, real targets

### Changed
- **Model updated** — `claude-sonnet-4-20250514` → `claude-sonnet-4-6` (Sonnet 4 was retired April 2026)
- **`max_tokens`** raised from 2000 to 4000 to eliminate edge-case truncation
- **Assistant prefill** with `{` — forces valid JSON output without code fences
- **`catDesc` now used** in prompt template (was declared but ignored)
- **Stats validated on load** — corrupted localStorage values treated as unauthenticated

### Fixed
- **Critical: missing `x-api-key` header** — API calls were unauthenticated, causing all missions to fail with 401
- **Invalid CSS** — `var(--red)44` syntax replaced with proper `--red-fade` CSS variables (4 instances)
- **ScenarioRunner remount** — added explicit `key` prop so new missions get clean state
- **Stale boot state** — booted flag now sourced from sessionStorage so refresh doesn't re-boot

### Security
- API key validation now rejects malformed values before they reach the API
- Added comprehensive `.gitignore` patterns to prevent accidental secret commits

## [0.1.0] — Initial Release

### Added
- Initial standalone HTML build
- 7 attack categories (Recon, Social, WebApp, Network, Physical, Post-Ex, Cloud)
- 4 difficulty tiers (TRAINEE → OPERATOR → GHOST → PHANTOM)
- AI-generated scenario engine via Anthropic Claude API
- Terminal-aesthetic UI with CRT scanlines, Orbitron + Share Tech Mono
- 4-strategy JSON parser for response handling
- XP, level, accuracy, streak tracking
- Boot sequence, dashboard, difficulty select, scenario runner, debrief screens
