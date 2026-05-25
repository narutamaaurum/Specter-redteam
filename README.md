<div align="center">

# SPECTER

### AI-Powered Red Team Training Platform

*Browser-based adversary simulation with AI-generated scenarios. No VPN. No VM. No setup.*

[![License: MIT](https://img.shields.io/badge/License-MIT-00c873.svg)](LICENSE)
[![Built with React](https://img.shields.io/badge/React-18.2-00d4ff.svg)](https://react.dev/)
[![Powered by Claude](https://img.shields.io/badge/AI-Claude_Sonnet_4.6-ff6b35.svg)](https://www.anthropic.com/)
[![Status: Beta](https://img.shields.io/badge/Status-Beta-ffcc00.svg)]()
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-7b61ff.svg)](#contributing)

[**Demo**](#quick-start) · [**Features**](#features) · [**Setup**](#installation) · [**Roadmap**](docs/ROADMAP.md) · [**Contributing**](#contributing)

</div>

---

## What It Is

SPECTER generates unique cybersecurity training scenarios on demand using AI. Think TryHackMe or HackTheBox — but every mission is freshly generated, covers soft skills like social engineering and physical security, and runs entirely in your browser.

Each scenario is a multi-step tactical decision tree with branching choices, explanations, MITRE ATT&CK tags, and XP rewards. The terminal-style UI is built to make security training feel like the thing security pros actually want it to feel like.

## Features

- 🧠 **AI-generated scenarios** — every mission unique, powered by Claude Sonnet 4.6
- 🎯 **7 attack categories** — Recon, Social Engineering, Web App, Network, Physical, Post-Exploitation, Cloud
- 📈 **4 difficulty tiers** — TRAINEE → OPERATOR → GHOST → PHANTOM
- 🏷️ **MITRE ATT&CK tagging** — every step mapped to real-world technique IDs
- 💾 **Persistent progress** — XP, level, accuracy, and streak survive reloads
- 🔐 **Privacy-first** — your API key lives in localStorage, never leaves your browser
- 🎨 **Terminal aesthetic** — CRT scanlines, Orbitron + Share Tech Mono, the whole vibe
- ⚡ **Zero install** — single HTML file, opens anywhere

## Screenshots

> Add your screenshots to `docs/screenshots/` and update the paths below.

| Boot Sequence | Dashboard | Mission Briefing |
|:---:|:---:|:---:|
| ![Boot](docs/screenshots/boot.png) | ![Dashboard](docs/screenshots/dashboard.png) | ![Briefing](docs/screenshots/briefing.png) |
| Animated terminal init | Stats, XP, category grid | AI-generated mission intel |

| Tactical Decision | After-Action Report | Auth Gate |
|:---:|:---:|:---:|
| ![Step](docs/screenshots/step.png) | ![Debrief](docs/screenshots/debrief.png) | ![KeyGate](docs/screenshots/keygate.png) |
| Multi-step branching choices | Accuracy, XP earned, key intel | First-run API key entry |

## Quick Start

The fastest way — no install required:

1. Download [`src/specter-redteam.html`](src/specter-redteam.html)
2. Open it in any modern browser (Chrome, Firefox, Safari, Edge)
3. Paste your Anthropic API key when prompted (get one at [console.anthropic.com](https://console.anthropic.com/settings/keys))
4. Pick a category, pick a difficulty, deploy mission

> **Cost note:** Each mission costs ~$0.025 in API usage at current Sonnet 4.6 pricing. The minimum credit purchase on Anthropic is $5, which gets you ~200 missions.

## Installation

### React + Vite (for development)

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/specter-redteam.git
cd specter-redteam

# 2. Create a Vite project
npm create vite@latest specter-app -- --template react
cd specter-app

# 3. Drop in the source
cp ../src/specter-redteam.jsx src/App.jsx

# 4. Install dependencies
npm install

# 5. Start dev server
npm run dev
```

Open `http://localhost:5173`. The app will prompt for your API key on first launch.

### Production Deployment

The current build calls the Anthropic API directly from the browser. **This is not suitable for production** — your users would each need their own API key.

For production, route API calls through a backend that holds your key as a secret. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the recommended architecture.

## Project Structure

```
specter-redteam/
├── src/
│   ├── specter-redteam.html      # Standalone single-file build
│   └── specter-redteam.jsx       # React component source
├── docs/
│   ├── ARCHITECTURE.md           # System architecture & data flow
│   └── ROADMAP.md                # Planned features & enhancements
├── .github/
│   └── ISSUE_TEMPLATE/           # Bug report & feature request templates
├── LICENSE
└── README.md
```

### Key Components

| Component | Purpose |
|---|---|
| `App` | Root — auth gating, screen routing, persistent stats |
| `KeyGate` | First-run API key entry with validation |
| `BootScreen` | Animated terminal boot sequence |
| `Dashboard` | Home — stats, XP bar, category grid |
| `DifficultySelect` | Difficulty picker before mission launch |
| `ScenarioRunner` | Core gameplay — fetch, render, score missions |
| `XPBar` | Level + XP progress display |
| `TypeWriter` | Animated text reveal for briefings |

## How Scenarios Work

Each mission is generated at runtime by the Claude API using a structured system prompt that enforces JSON output. The `ScenarioRunner` uses **assistant prefill** (`{`) to guarantee valid JSON without code-fence wrapping, then a 4-strategy parser handles any edge cases.

If generation fails, a debug log panel shows the HTTP status, raw response preview, and which parse strategy failed — making issues easy to diagnose.

## Tech Stack

| Layer | Tech |
|---|---|
| UI | React 18 |
| Styling | Inline CSS + CSS variables (no framework) |
| Fonts | Orbitron, Share Tech Mono, Rajdhani (Google Fonts) |
| AI | Claude Sonnet 4.6 via Anthropic API |
| Build (dev) | Vite |
| Build (standalone) | Babel Standalone + CDN React |

## Contributing

Contributions welcome. SPECTER is in active development and there's plenty of room to grow.

### Good first issues

- 📸 Add screenshots to the README (see placeholders in `docs/screenshots/`)
- 🎨 Additional color themes (amber/red/blue terminal variants)
- 🏷️ Expand MITRE ATT&CK ID coverage in scenario validation
- ♿ Accessibility audit (keyboard navigation, screen reader support)
- 🌐 i18n scaffolding (English first, structure for translations)

### Workflow

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/your-feature`)
3. Make your changes — keep the standalone HTML build working
4. Test in at least two browsers
5. Commit with a clear message (`feat: add amber terminal theme`)
6. Push and open a Pull Request

### Code style

- Match the existing style — inline styles, CSS variables, no framework
- Keep the standalone HTML self-contained (no external JS deps beyond CDN React)
- Comments should explain *why*, not *what*
- New features go in `docs/ROADMAP.md` first if they need design discussion

### Bug reports

Use the [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.md). Include:
- Browser + version
- Steps to reproduce
- Expected vs. actual behavior
- Debug log panel output (if applicable)

## Roadmap

See [`docs/ROADMAP.md`](docs/ROADMAP.md) for the full planning doc. Highlights:

- [ ] Shareable mission seed codes (deterministic regeneration)
- [ ] Between-mission chat with SPECTER AI (training mentor mode)
- [ ] Adaptive difficulty + hint economy
- [ ] After-action report history with replay
- [ ] Backend proxy for production deployment
- [ ] Team accounts (multi-seat licensing)

## Responsible Use

SPECTER is an **educational tool**. Scenarios are AI-generated, intended for defensive training and skill-building. Do not apply techniques you learn here against systems you do not own or have explicit written authorization to test. Unauthorized access is illegal in most jurisdictions.

See the [LICENSE](LICENSE) for full terms.

## Acknowledgments

- Powered by [Claude](https://www.anthropic.com/) from Anthropic
- Terminal aesthetic inspired by `tmux`, `nethack`, and `ghidra`
- Built for the cybersecurity community

## License

[MIT](LICENSE) — do whatever you want with it. Attribution appreciated but not required.

---

<div align="center">

**Made with ☕ and a fondness for green-on-black terminals**

[Report Bug](.github/ISSUE_TEMPLATE/bug_report.md) · [Request Feature](.github/ISSUE_TEMPLATE/feature_request.md) · [Discussions](../../discussions)

</div>
