# SPECTER Architecture

This document describes how SPECTER is structured today and the architecture planned for the production (commercial) version.

## Current Architecture (v0.2.x — Browser-Only)

```
┌─────────────────────────────────────────────────────────┐
│                     User's Browser                       │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │  specter-redteam.html (single file)              │   │
│  │                                                   │   │
│  │  ┌─────────────────────────────────────────┐    │   │
│  │  │  React App                              │    │   │
│  │  │  ├── BootScreen                         │    │   │
│  │  │  ├── KeyGate ─── validates API key      │    │   │
│  │  │  ├── Dashboard ─ stats, categories      │    │   │
│  │  │  ├── DifficultySelect                   │    │   │
│  │  │  └── ScenarioRunner ─ fetches mission   │    │   │
│  │  └─────────────────┬───────────────────────┘    │   │
│  │                    │                              │   │
│  │  ┌─────────────────▼───────────────────────┐    │   │
│  │  │  localStorage                            │    │   │
│  │  │  ├── SPECTER_API_KEY                     │    │   │
│  │  │  └── SPECTER_STATS                       │    │   │
│  │  └──────────────────────────────────────────┘    │   │
│  └────────────────────┬─────────────────────────────┘   │
└───────────────────────┼──────────────────────────────────┘
                        │ HTTPS + x-api-key header
                        ▼
            ┌────────────────────────┐
            │  api.anthropic.com     │
            │  /v1/messages          │
            │  Claude Sonnet 4.6     │
            └────────────────────────┘
```

### Data Flow

1. **First visit:** `App` reads `SPECTER_API_KEY` from localStorage. If missing or invalid (validated via `validateKey()`), renders `KeyGate`.
2. **Authentication:** User pastes API key. `validateKey()` checks `sk-ant-` prefix, length, no whitespace. If valid, saved to localStorage and `hasKey` flips true.
3. **Mission generation:** User picks category + difficulty. `ScenarioRunner` mounts with a unique `key` (forcing clean state) and immediately calls `fetchScenario()`.
4. **API request:** POST to `/v1/messages` with system prompt, user prompt, and an assistant prefill of `{` to force JSON-only output.
5. **Parsing:** Response runs through 4-strategy parser (direct → strip-fences → regex-extract → balanced-braces). Failures show debug log.
6. **Gameplay:** Steps render with multiple-choice options, scoring, XP awards. Stats persist to localStorage on completion.

### Why This Architecture Works (for v0.x)

- ✅ Zero infrastructure cost
- ✅ Privacy-preserving — keys never touch a third-party server
- ✅ Trivially deployable (GitHub Pages, S3, anywhere)
- ✅ Each user pays their own API costs (no risk of bill shock)

### Why It Won't Work for Production

- ❌ Users must have an Anthropic account and credits (massive friction)
- ❌ No way to monetize (you can't charge for something running entirely on the user's resources)
- ❌ No central record of mission completions, leaderboards, or team progress
- ❌ Anyone can fork and ship — no moat

---

## Production Architecture (Planned — v1.0+)

```
┌──────────────────┐                ┌──────────────────────┐
│  User's Browser  │                │      Stripe          │
│                  │                │  (webhooks → DB)     │
│  Next.js App     │                └──────────┬───────────┘
└────────┬─────────┘                           │
         │                                     │
         │ HTTPS (cookie auth)                 │
         ▼                                     ▼
┌──────────────────────────────────────────────────────────┐
│              Vercel / Next.js Backend                    │
│                                                           │
│  ┌────────────────────────────────────────────────────┐ │
│  │  API Routes                                         │ │
│  │  ├── /api/auth/*          (Supabase Auth)          │ │
│  │  ├── /api/missions/new    (gated by sub status)    │ │
│  │  ├── /api/missions/list   (user history)           │ │
│  │  ├── /api/stripe/checkout                          │ │
│  │  └── /api/stripe/webhook  (sub state changes)      │ │
│  └────────────────────┬───────────────────────────────┘ │
│                       │                                  │
│  ┌────────────────────▼───────────────────────────────┐ │
│  │  Rate Limiter (Upstash Redis)                       │ │
│  │  ├── Free tier:  5 missions / day                   │ │
│  │  ├── Operator:   50 / day                           │ │
│  │  └── Squad:      Pooled per team                    │ │
│  └────────────────────┬───────────────────────────────┘ │
└───────────────────────┼──────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
┌──────────────┐ ┌──────────────┐ ┌──────────────────┐
│   Supabase   │ │  api.        │ │  Cloudflare      │
│   Postgres   │ │  anthropic   │ │  (DDoS, WAF)     │
│              │ │  .com        │ │                  │
│  - users     │ │              │ │                  │
│  - missions  │ │  (your key)  │ │                  │
│  - subs      │ │              │ │                  │
│  - teams     │ │              │ │                  │
└──────────────┘ └──────────────┘ └──────────────────┘
```

### Key Differences from Current

| Concern | Current | Production |
|---|---|---|
| API key | User's, in localStorage | Yours, in server env var |
| User accounts | None | Supabase Auth (email/magic link) |
| Billing | None | Stripe Subscriptions |
| Rate limiting | None | Per-user per-tier |
| Mission storage | localStorage | PostgreSQL (replayable) |
| Abuse prevention | None | Cloudflare + per-IP limits |
| Team support | None | Multi-seat orgs |

### Cost Model

At Claude Sonnet 4.6 pricing (~$3/M input, $15/M output) and a typical mission of ~600 in / ~1500 out tokens:

- **Cost per mission:** ~$0.025
- **Free tier (5/day):** ~$0.125/user/day worst case, ~$3.75/month
- **Operator tier ($12/mo, 50/day):** ~$1.25/user/day worst case, ~$37.50/month — *margin negative if user maxes out*
- **Realistic operator:** ~5 missions/day average → ~$3.75/month cost → **$8.25 margin**
- **Squad tier ($39/mo, 5 seats):** ~$18.75/month realistic cost → **$20.25 margin**

### Cost Controls

Critical for survival:

1. **Per-account hard cap:** Even paid users can't exceed N missions per day
2. **Account-level monthly cap:** Auto-pause + email if user hits absurd usage (likely abuse)
3. **Global daily spending cap:** Auto-disable scenario generation if daily Anthropic spend exceeds budget
4. **Anthropic console spending limit:** Last-resort hard ceiling

### Security Architecture

- API keys never leave server environment (Vercel env vars)
- Database row-level security (RLS) — users can only see their own missions
- Stripe customer IDs link to user IDs server-side only
- All client-server communication via httpOnly cookies (no JWT in localStorage)
- CSRF tokens on mutation endpoints
- Cloudflare in front for DDoS + bot mitigation

### Migration Path

The current React component is mostly portable. The migration involves:

1. Replace `fetch("https://api.anthropic.com/...")` with `fetch("/api/missions/new")`
2. Remove `KeyGate` component (auth handled by Next.js middleware)
3. Persist stats to Postgres instead of localStorage
4. Add account dashboard pages around the existing scenario UI

The scenario engine, gameplay loop, and aesthetics carry over unchanged. Roughly 70% of the v0.2 frontend code survives.
