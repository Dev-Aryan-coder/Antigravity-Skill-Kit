# Compliance, Hidden Needs, Risks & Open Questions

**Date:** 2026-12-23
> **Important:** The regulatory notes below are a checklist of topics to confirm with **qualified Indian legal, clinical, and regulatory professionals** — NOT legal or medical advice.

---

## 1. Health & Privacy Rules (India — Questions for Experts)
| Rule / Authority | What we found | Impact on our software | Confirm with expert |
|---|---|---|---|
| **Drugs and Cosmetics Rules, 1945 — Schedule F, Part XII-B** | Requires **9 mandatory registers** (donor, master component, issue, supplied, anticoagulant bag, diagnostic kits, cross-match, adverse reactions, disposables). **Minimum 5-year retention.** | Immutable `stock_ledger`, `audit_log`, exportable statutory registers, tamper-evident backups. | Does our platform become part of a licensed blood center's GMP validation? Exact register CSV/PDF formats for State FDA inspection? |
| **DPDP Act, 2023 & DPDP Rules, 2025** | Gazetted Nov 13, 2025; Consent Managers Nov 13, 2026; **full core compliance May 13, 2027**. Max penalties: **₹250 Cr** (weak safeguards), **₹200 Cr** (missed breach notice). Breach rule: initial notice **without delay**, detailed DPBI report **within 72 hrs**. | Explicit EN/HI consent, notice, withdrawal, breach playbook, strict RBAC/encryption, erasure vs 5-yr legal hold! | Confirm exact conflict handling: Schedule F 5-yr retention **overrides** DPDP erasure for medical traceability. Do we qualify as a **Significant Data Fiduciary (SDF)**? |
| **NBTC & SBTC Guidelines** | Voluntary donation standards, mandatory TTI tests (HIV, HBsAg, HCV, Syphilis, Malaria), component QC, periodic council reports. | Standardized blood component codes, TTI gating (untested/reactive units **cannot** become `available`!), donor deferral window enforcement. | Exact mandatory eligibility deferral rules & reporting templates in the pilot city's state. |
| **e-RaktKosh & ABDM / ABHA** | Government centralized real-time stock portal & digital health ID ecosystem. | Build optional anti-corruption sync adapter (`POST`/export) so hospitals do not enter stock twice. | Does the pilot state mandate live e-RaktKosh sync? API onboarding timeline? |
| **Medical Device / CDSCO check** | Clinical software may sometimes fall under medical device rules. | AI only *forecasts stock shortages* — **never diagnoses, prescribes, or decides blood compatibility/cross-match.** | Confirm with regulatory consultant that shortage forecasting is **not** a regulated medical device (SaMD). |
| **TRAI DLT (SMS/Voice)** | Commercial/transactional SMS in India requires DLT Entity ID + template approval (**₹5,900/yr incl. GST**). | Start DLT + Exotel registration in **Phase 0** (approval takes days–weeks!). | Confirm whether blood emergency alerts qualify for exempt/transactional/service-implicit headers. |

---

## 2. Hidden Needs Audit (`hidden-needs.md`)
| Group | Item | Decision | Why / When |
|---|---|---|---|
| **People & access** | Accounts, sign-in, MFA, lost password, offboarding | **Now (P1/P2)** | Hospital/bank staff require verified accounts + MFA; donors use OTP |
| | First admin setup + facility license verification | **Now (P2)** | Prevent fake hospitals from reserving stock |
| | Donor privacy & health vault separation | **Now (P1/P2)** | DPDP + stigma risk; hospital never sees TTI data |
| **Data life** | Create/view/search/edit/cancel/correct (no hard delete) | **Now (P1/P2)** | Corrections append new ledger rows |
| | Import existing stock from Excel/CSV or e-RaktKosh | **Later (P3)** | Crucial for blood bank onboarding speed |
| | Data export, retention, DPDP erasure vs legal hold | **Now (P2/P6)** | 5-yr legal hold vs right to erase contact data |
| | Automated backups + rehearsed restore | **Now (P7)** | Never launch live health system without restore test |
| **Not-perfect cases** | Empty first-use state, double-click, duplicate API calls | **Now (P1)** | Idempotency keys + clear empty messages |
| | Slow/dropped 3G network on budget phones | **Now (P1/P6)** | Tiny SSR payloads, retry button, clear sync status |
| | Two hospitals reserve last unit; DB zone failover | **Now (P1/P6)** | Atomic conditional UPDATE + Multi-AZ failover |
| **Outside services** | DLT SMS, Exotel Voice, Push approvals & cost caps | **Start P0 / Build P4** | Approval lead time; runaway cost risk |
| | Fallback when SMS/AI/cache is down | **Now (P1/P4/P5)** | Graceful degradation |
| **Money** | Who pays hosting & telecom? Per-campaign limits | **Now (P4/P7)** | Budget undecided — build spend caps first |
| | Payments/billing between hospitals and banks | **Not in v1** | Blood processing fees vary by rule; keep out of v1 |
| **Place & language** | English + Hindi UI, SMS & voice scripts | **Now (P1/P4)** | Explicit requirement |
| | Indian phone (+91), IST timestamps (stored UTC) | **Now (P1)** | Correct expiry/reservation countdowns |
| | Keyboard/screen-reader, large touch targets, old phones | **Now (P1/P6)** | High-stress hospital desks + cheap Android phones |
| **Running it** | Monitoring, alerts, staging vs prod, rollback | **Now (P7)** | 24/7 operation |
| **Rules** | Privacy notice, consent, legal & VAPT review | **Before live (P7)** | Mandatory for health data in India |
| **Demo** | Demo account + invented realistic seed data | **Now (P1)** | Never test/demo with real donor data |

---

## 3. Five Biggest Risks (Project Failure Pre-Mortem)
Imagine the project failed 3 months after launch. The 5 most likely reasons:

1. **Stale / inaccurate stock data (hospitals stop trusting the app)** — Blood bank staff already update registers + e-RaktKosh; if ours is a *third* manual screen, they stop updating it and hospitals arrive for units that don't exist.
   - *Mitigation:* 1-click stock adjust + barcode scanner input + CSV/e-RaktKosh sync adapter; show exact **"Last updated X min ago"** timestamp; flag banks stale > 6 h; Phase 0 visits 3 real blood banks to watch their workflow.
2. **Donor health data leak or insider broker theft** — One IDOR bug or bulk export reveals HIV/TTI status or sells 2M donor numbers to illegal brokers (₹250 Cr DPDP risk + irreversible human harm).
   - *Mitigation:* Separate `donor_health_records` vault + KMS field encryption + NO bulk donor phone export + mandatory MFA + automated A-vs-B leak tests + independent VAPT before public launch.
3. **Runaway telecom bill or donor spam fatigue during a disaster** — One uncapped campaign calls/SMSes tens of thousands of donors at ₹0.80–₹1/min voice, exhausting budget and causing massive opt-outs.
   - *Mitigation:* Push → SMS → Voice tiering, hard INR daily/campaign caps, human approval (Medical Officer/Coordinator), donor cooldowns, stop-when-target-met.
4. **Regulatory delay or block (DPDP May 2027 deadline / State FDA / DLT)** — Building without compliance review forces a rewrite or delays pilot launch by months.
   - *Mitigation:* Start DLT registration, legal/DPDP review, and State FDA/SBTC alignment in **Phase 0** in parallel with coding.
5. **Double-allocation or lost reservation during a mass accident spike** — Race conditions or retry storms promise the same O- unit to two hospitals when minutes matter.
   - *Mitigation:* Single Postgres ACID atomic `UPDATE ... WHERE status='available'` + idempotency keys + Multi-AZ DB + load/concurrency test (50 parallel requests for 1 unit) in Phase 1 and Phase 6.

---

## 4. What We Are NOT Sure About (Assumptions to Confirm)
1. **Country & pilot city assumed to be India** (based on English + Hindi + disaster scale). Which exact city/state? *(State FDA & SBTC rules vary.)*
2. **Exact daily search volume & peak multiplier** — we estimated ~300k searches/day avg and 10×–20× disaster bursts; needs validation during Phase 0/1 pilot.
3. **Who pays?** Government/NGO grant, hospital subscription, or corporate CSR? *(Affects total telecom budget & AWS Savings Plans.)*
4. **e-RaktKosh API access** — will the pilot city grant official API sync, or do we rely on CSV upload/export initially?
5. **Do blood banks want direct hospital reservations OR confirmation step?** *(Our design uses a 30-min hold → bank confirms → cross-match → issued, to respect clinical safety.)*
6. **Exact scope of "donor health data"** — should we store TTI/Hb inside this app at all in v1, or keep only a binary `eligible_until` date while banks keep detailed lab results locally? *(Keeping only `eligible_until` drastically lowers breach harm — recommend asking the medical advisor in Phase 0!)*
7. **Automated voice language quality** — pre-recorded EN/HI voice clips are cheaper, clearer, and safer than live TTS for Indian dialects; confirm with pilot donors.
8. **Team's exact stack familiarity** — we assumed TypeScript/Next.js/Node + Python ML. If the 5 developers are Java/Spring or Python/Django experts, swap the API language before Phase 1!
