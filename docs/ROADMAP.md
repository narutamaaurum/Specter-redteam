# SPECTER Roadmap

This document tracks planned features, technical debt, and the path from open-source project to commercial product.

## Status Legend

- ✅ **Done** — shipped in latest release
- 🟡 **In Progress** — actively being built
- 🔵 **Planned** — committed for upcoming release
- 💭 **Considering** — under evaluation

---

## Frontend Enhancements

### 🔵 Mission History & Replay
Store every completed mission (scenario JSON, answers, scores) and let users replay or share them. Foundation for shareable seed codes.

### 🔵 Shareable Seed Codes
Generate deterministic 6-character codes from `(category, difficulty, seed)`. Anyone with the code regenerates the identical mission. Enables team challenges, study groups, and consistent leaderboard comparisons. Pair with `temperature: 0` on the API call.

### 🔵 Adaptive Difficulty
Track per-category accuracy. If a user maintains >85% accuracy on TRAINEE-Recon over 3 missions, prompt them to advance. Mirror for repeated failures at higher tiers — gently suggest stepping down. Keeps users in flow state.

### 🔵 Hint Economy
Per-step hints available at XP cost:
- "Request hint" → -40 XP
- "Reveal one wrong answer" → -15 XP

Adds real decision weight, makes PHANTOM tier survivable for learners, turns XP from leaderboard number into actual currency.

### 💭 SPECTER AI Chat Mode
Persistent "TERMINAL" tab where users converse with SPECTER as an in-character mentor between missions. Context-aware (last 3-5 mission summaries passed in). Covers the long tail of questions that don't fit multiple-choice format. Low effort, high engagement payoff.

### 💭 MITRE ATT&CK Browser
Visual matrix view of all techniques covered across mission history. Click a cell to see which missions involved that technique. Pairs with the `mitre_ids` field already in the scenario schema.

### 💭 Additional Themes
Amber, red-alert, blue-ICE, and high-contrast accessibility variants. Theme picker in CFG menu.

---

## Backend & Production

### 🔵 API Proxy
Cloudflare Worker holding API key server-side. Minimum viable production deployment. Keeps SPECTER usable without users needing their own Anthropic accounts.

**Effort:** ~1 day  
**Cost:** Free tier (100K req/day)

### 🔵 User Accounts
Supabase Auth integration. Email + magic link initially; OAuth providers later. Mission history persisted server-side.

**Effort:** ~3-5 days

### 🔵 Stripe Subscriptions
Stripe Checkout + webhook handler for subscription state. Tier-based feature gating via database flags.

**Effort:** ~3-5 days  
**Stripe fee:** 2.9% + $0.30 per transaction

### 🔵 Rate Limiting
Upstash Redis-backed per-user, per-tier limits. Prevents runaway API costs and abuse.

**Effort:** ~1 day

### 💭 Team / Org Accounts
Multi-seat licensing for squads and enterprises. Admin dashboard for assigning seats, viewing aggregate progress, exporting reports. This is where real revenue lives.

**Effort:** ~2-3 weeks  
**Target:** v1.1

### 💭 SSO (SAML / OIDC)
Enterprise-tier feature. Required for selling to companies with >100 employees.

**Effort:** ~1 week

### 💭 SOC 2 Compliance
Only relevant when first enterprise customer asks for it. Don't pre-build.

---

## Content Quality

### 🔵 Seed Library
Hand-curate 200+ scenario templates that Claude *varies* rather than generates from scratch. Massively improves quality and consistency. Required before launching paid tiers.

**Effort:** ~2-3 weeks of content writing

### 🔵 Quality Feedback Loop
Thumbs-up / thumbs-down on each mission. Bad scenarios get auto-flagged and excluded from future generation. Aggregate ratings inform prompt improvements.

**Effort:** ~2-3 days

### 💭 Subject Matter Expert Review
Partner with 2-3 working pentesters / red teamers for periodic content audit. Pay them a flat fee or revenue share.

---

## Pre-Production Checklist

Things that **must** exist before charging money:

- [ ] Backend API proxy (no client-side API keys)
- [ ] User accounts + authentication
- [ ] Stripe integration with webhook handling
- [ ] Terms of Service, Privacy Policy, Acceptable Use Policy (lawyer-reviewed or Termly)
- [ ] Per-user rate limits + global spending cap
- [ ] Email for password resets, receipts (Resend / Postmark)
- [ ] Customer support inbox
- [ ] Refund policy + process
- [ ] Error monitoring (Sentry)
- [ ] Analytics (PostHog)
- [ ] At least 200 hand-curated scenario seeds
- [ ] Cloudflare in front of domain (DDoS, WAF)
- [ ] Cookie consent banner if targeting EU
- [ ] Health/status page

---

## Pricing Model (Tentative)

| Tier | Price | Limits | Target Customer |
|---|---|---|---|
| Free | $0 | 5 missions/month, basic categories | Lead generation |
| Operator | $12/mo | Unlimited solo missions, all categories | Individual learners |
| Squad | $39/mo | 5 seats, shared progress, admin dashboard | Small teams, study groups |
| Enterprise | "Contact us" | Custom seats, SSO, audit logs, SLA | Companies > 50 employees |

Annual pricing: 2 months free (~17% discount).

---

## Tentative Timeline

Assuming evenings + weekends work, no full-time commitment:

| Phase | Duration | Output |
|---|---|---|
| **0. Validate** | 2 weeks | Landing page, 50+ signups, 10 customer interviews |
| **1. Backend** | 4 weeks | API proxy, auth, basic CRUD |
| **2. Billing** | 4 weeks | Stripe, tier gating, account dashboard |
| **3. Content** | 4 weeks | Seed library, legal pages, polish |
| **4. Beta** | 4 weeks | 20-50 testers, fix everything they break |
| **5. Launch** | Ongoing | Public launch, marketing, iteration |

**Total to launch:** ~4 months part-time.

---

## Revenue Expectations (Year 1)

Honest estimates based on indie SaaS in competitive verticals:

| Month | Free Users | Paid Users | MRR |
|---|---|---|---|
| 1 | 5-20 | 0-2 | $0-24 |
| 3 | 50-150 | 3-10 | $36-150 |
| 6 | 200-500 | 10-30 | $200-500 |
| 12 | 500-2000 | 30-150 | $500-3000 |

Hitting **$5K MRR in year one** would be a strong result for a solo indie launch in this space. Most don't get there. The path to $5K+ usually involves landing 1-2 small B2B deals (a 30-seat Squad license = $1170/mo), not consumer scale.

---

## Things to Deliberately Avoid

These are tempting but counterproductive at this stage:

- **Mobile app.** Web works fine. Native apps are a 6-month project.
- **More categories.** 7 is plenty. Depth > breadth.
- **Live multiplayer.** Massive scope, no revenue impact at small scale.
- **Custom AI training.** Claude Sonnet 4.6 is fine. Fine-tuning is a $10K+ commitment with unclear ROI.
- **Forum / community platform.** Use Discord. Don't build it yourself.
- **AI-generated voice / video briefings.** Cool, but doesn't drive subscriptions.
