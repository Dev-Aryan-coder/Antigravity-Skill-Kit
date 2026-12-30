# Plan: Blood Network (RaktSetu — working name)

**Size:** Large  |  **Date:** 2026-12-23  |  **Team:** 5 developers  |  **Start:** 1 Indian city (scales to 3,000 facilities, 2M donors, 1M stock changes/day)

**Supporting docs:** [ARCHITECTURE.md](ARCHITECTURE.md) · [DECISIONS.md](DECISIONS.md) · [THREAT-MODEL.md](THREAT-MODEL.md) · [AI-AND-CLOUD.md](AI-AND-CLOUD.md) · [COMPLIANCE-AND-RISKS.md](COMPLIANCE-AND-RISKS.md)

## Goal
Hospitals find and reserve the exact right blood unit within minutes without double-booking, blood banks keep stock accurate and compliant, matching donors are called when stock runs low (with cost caps), and batch ML predicts shortages 3–7 days ahead — all 24/7 in English and Hindi on slow phones.

## Main journey
1. Blood bank adds/updates blood units (group, component, expiry, TTI-cleared status); stock freshness updates immediately.
2. Hospital searches needed blood (`group`, `component`, city/area, urgency) in < 1 second and sees live available units with "last updated" age.
3. Hospital reserves a unit with one click (30-min hold); system locks it atomically in Postgres and shows Confirmed + hold countdown.
4. Blood bank confirms hold, performs local cross-match, and marks unit `issued` (or hold expires and safely returns to `available`).
5. Donor registers (OTP, EN/HI, explicit consent), books a donation slot, and views only their own history/eligibility.
6. Daily/hourly shortage predictor flags low groups (with range + reason); approved Medical Officer / Coordinator triggers capped outreach (Push → SMS → Voice) to matching eligible donors.

## Requirements
| ID | What must be true | Phase | Status |
|---|---|---|---|
| R1 | Blood bank can add/update/expire/issue blood units with immutable ledger history | 1 | open |
| R2 | Hospital can search available blood by group, component, and city/area in EN/HI | 1 | open |
| R3 | Hospital can reserve a unit (30-min hold), bank confirms/issues, expired hold auto-releases | 1 | open |
| R4 | Donor can register (consent, EN/HI, blood group, area) and book/cancel a donation slot | 1 | open |
| R5 | System queues alerts to matching eligible donors when stock is low (mock log in P1, real Push/SMS/Voice in P4) | 1, 4 | open |
| R6 | System forecasts 3–7 day shortage risk (rules baseline in P1, LightGBM batch ML in P5) | 1, 5 | open |
| R7 | Verified facility onboarding, MFA for staff, RBAC, idle timeout, and offboarding | 2 | open |
| R8 | Schedule F Part XII-B statutory registers (export CSV/PDF) & append-only audit viewer | 2 | open |
| R9 | Fast stock entry (barcode/USB scanner) + CSV import + optional e-RaktKosh sync adapter | 3 | open |
| R10 | DPDP consent log, donor self-export, and erasure-vs-5yr-legal-hold workflow | 3 | open |
| R11 | Tiered donor outreach (Push → SMS → Voice) in EN/HI with cooldown, opt-out, stop-on-target | 4 | open |
| R12 | City coordinator dashboard + disaster surge mode + human approval for mass alerts | 4, 6 | open |
| R13 | Model evaluation suite (40 scenarios), drift alerts, shadow mode, and model card | 5 | open |
| N1 | **Never** give one blood unit to two hospitals (atomic DB update + unique guard + concurrency proof) | 1, 6 | open |
| N2 | **Never** show donor health data to hospitals or wrong roles (isolated vault + KMS + A-vs-B tests) | 1, 2 | open |
| N3 | **Never** lose a confirmed reservation (ACID commit before Confirmed + outbox + Multi-AZ + idempotency) | 1, 7 | open |
| N4 | **Never** edit/delete audit or 5-yr legal medical/stock records (append-only + Object Lock) | 2, 7 | open |
| N5 | **Never** put donor health data or secrets into SMS/push/voice payloads or logs | 1, 4 | open |
| N6 | **Never** let AI auto-diagnose, auto-issue blood, or trigger uncapped donor blasts | 1, 5 | open |
| N7 | Search p95 < 1 second under normal & peak load (composite indexes + Valkey if > 600 ms) | 1, 6 | open |
| N8 | 24/7 availability (99.9% SLO, Multi-AZ DB, ≥ 2 app replicas, graceful degradation) | 6, 7 | open |
| N9 | Full English and Hindi UI, error messages, and outreach templates | 1, 4 | open |
| N10 | Works on slow Android phones / poor 3G (< 150 KB initial page, PWA, clear retries) | 1, 6 | open |
| N11 | Data resides in India (`ap-south-1` Mumbai), encrypted in transit & at rest | 7 | open |
| N12 | Hard daily/campaign spend caps on SMS/voice & autoscaling max limits | 4, 7 | open |

## Not in this version (v1)
- Billing / payments between hospitals and blood banks (rules differ by state/type).
- Patient EHR / hospital cross-match record storage (kept locally at licensed banks to minimize breach harm).
- Separate native iOS/Android apps (Next.js PWA covers slow phones first; revisit if push fails > 25%).
- Multi-region active-active hosting (start Multi-AZ in Mumbai + cross-account backups; revisit for national SLA).
- Free-text LLM chatbot or diagnostic advice (safety risk, high cost, unnecessary for numeric forecasting).

## Design (summary)
- **Style:** Modular monolith (`Node.js 24 LTS / TypeScript` + `Next.js 16` PWA) + `RDS PostgreSQL 18 Multi-AZ` + `SQS` + `S3 Object Lock` + `Python 3.13` batch ML job on **AWS Mumbai (`ap-south-1`) ECS Fargate**.
- **Modules:** `auth_tenancy`, `blood_stock`, `search`, `reservations`, `donors` (with isolated `donor_health_records` vault), `bookings`, `outreach`, `compliance`, `forecasting`.
- **Key rule:** One DB transaction locks `blood_units` (`WHERE status='available' AND expiry_at > now()`) + `idempotency_keys` + `stock_ledger` + `outbox_events`. No external calls inside DB transactions.
- **Full details:** See [ARCHITECTURE.md](ARCHITECTURE.md), [DECISIONS.md](DECISIONS.md), [THREAT-MODEL.md](THREAT-MODEL.md).

## Decisions (summary)
| Decision | Why | Rejected |
|---|---|---|
| Modular monolith on ECS Fargate | Right for 5 devs, ACID reservations, ~$235–$285/mo pilot | Single VM (no HA), EKS (too heavy) |
| RDS PostgreSQL 18 Multi-AZ | Strong consistency, row locks, 5-yr legal SQL reports | MongoDB, Redis locks |
| LightGBM batch ML (not LLM) | Explainable numeric forecast, < $15/mo, zero PII leak | LLM API per request |
| Next.js 16 PWA (EN + HI) | One codebase, works on slow phones, no store delay | Native iOS+Android first |
| Tiered Push → SMS → Voice + caps | Prevents ₹1L+ runaway disaster telecom bills | Uncapped voice blast |

## Assumptions and risks
| Assumption or risk | How we check / mitigate |
|---|---|
| Pilot is in India (EN/HI, DPDP May 2027, Schedule F) | Legal/medical review in Phase 0; confirm pilot city/state |
| Stale stock data destroys hospital trust | 1-click/barcode updates + "last updated" badge + Phase 0 bank visits |
| Insider leak / IDOR exposes donor health data | Separate vault, no bulk export, MFA, A-vs-B tests, VAPT |
| Runaway SMS/voice cost in disasters | Hard INR caps, MO approval, cooldowns, Push-first |
| Atomic concurrency holds under spikes | 50-parallel-request test in P1 + full load test in P6 |

## Phases

### Phase 0: De-risk & approvals (run beside early setup — 1–2 weeks)
- Goal: Validate the riskiest legal, workflow, and telecom assumptions before locking production design.
- Tasks:
  - [ ] Visit 3 blood banks & 2 hospitals in the pilot city; confirm stock update flow, hold duration, and whether TTI details must be stored or only `eligible_until`.
  - [ ] Engage legal/regulatory advisor: DPDP Rules 2025 (May 13, 2027 deadline), Schedule F Part XII-B register formats, SaMD check, e-RaktKosh API eligibility.
  - [ ] Submit TRAI DLT entity & EN/HI SMS template registrations (₹5,900/yr incl. GST) + Exotel test account + AWS `ap-south-1` account/budget alerts.
  - [ ] Tiny concurrency spike: prove PostgreSQL atomic reservation UPDATE passes 50 parallel requests for 1 unit (0 duplicates).
- Done when: Written answers on health data scope, DLT application submitted, atomic lock spike passed.

### Phase 1: Thin end-to-end slice (every main action works simply)
- Covers: R1, R2, R3, R4, R5 (mock queue), R6 (rules baseline), N1, N2 (basic), N3, N5, N6, N7, N9, N10
- Needs first: Phase 0 concurrency spike passed; local Postgres + Docker Compose setup; invented seed data (no real PII).
- Tasks:
  - [ ] Set up repo scaffold, Next.js 16 (EN/HI i18n) + Node 24 TypeScript modular monolith + Postgres migrations + CI (lint, typecheck, secret scan, tests).
  - [ ] Build `blood_stock` (add/update/expire/issue unit + append-only `stock_ledger`) and `search` (indexed group + component + city query, < 1 s).
  - [ ] Build `reservations` (atomic hold, `Idempotency-Key`, 30-min expiry sweeper, `outbox_events`, bank confirm/issue).
  - [ ] Build `donors` (register w/ consent, isolated `donor_health_records` stub) and `bookings` (donation slot book/cancel).
  - [ ] Build simple `outreach` (matches eligible donors by group+area, logs simulated alert to queue/UI without health fields).
  - [ ] Build simple `forecasting` (SQL rules baseline: 14-day days-of-supply risk badge + reasons on dashboard).
  - [ ] Keep initial pages lightweight (< 150 KB gzipped) with working EN/HI language toggle and empty/error states.
- Must handle: 2 hospitals reserving the same unit (`409` + alternatives), duplicate retry (`Idempotency-Key`), expired unit rejected, empty search state, wrong-role blocked (`403`), zero health fields in logs/alerts.
- Done when:
  - [ ] Demo user completes full journey end-to-end in English & Hindi on mobile viewport (throttled 3G): update stock → search (< 1 s) → reserve → confirm/issue → donor books slot → low-stock triggers mock alert → baseline forecast visible.
  - [ ] Automated test fires 50 concurrent reservations on 1 unit → exactly 1 succeeds (`201`), 49 receive `409`.
  - [ ] Cross-role test proves hospital cannot read `donor_health_records` or another hospital's reservation.
- Not in this phase: Real SMS/voice sending, MFA/license onboarding, barcode/CSV import, LightGBM training, AWS prod deploy.
- Result: _pending_

### Phase 2: Identity, security vault & statutory registers
- Covers: R7, R8, N2, N4, T1, T3, T6, T7, T8, T13
- Needs first: Phase 1 done gate passed; Phase 0 advice on `donor_health_records` scope & Schedule F format.
- Tasks:
  - [ ] Facility onboarding & verification workflow (admin approves hospital/bank license; first super-admin bootstrap).
  - [ ] Auth hardening: Argon2id/managed OTP, mandatory MFA for staff/admins, 15-min idle timeout, one-click offboarding & session revocation.
  - [ ] Separate DB role + KMS field-level encryption for `donor_health_records`; remove any bulk donor phone export; rate-limit single lookups w/ anomaly alert.
  - [ ] Append-only `audit_log` + DB trigger blocking `UPDATE`/`DELETE` on ledger/audit + Schedule F Part XII-B register exports (CSV/PDF).
- Must handle: Staff without MFA blocked from writes; shared-PC logout; stolen token revocation; tampered `role`/`facility_id` rejected.
- Done when: Full RBAC & A-vs-B permission test suite passes on every endpoint; register exports reviewed against blood bank template.
- Result: _pending_

### Phase 3: Fast bank onboarding, DPDP rights & e-RaktKosh adapter
- Covers: R9, R10, T10
- One-sentence goal: Blood banks keep stock current with minimal clicks while donors control their consent and privacy rights.
- Summary: Barcode/USB scanner input, CSV bulk import with error preview, "last updated" freshness flags, DPDP consent log + donor self-export + erasure-vs-5yr-legal-hold workflow, optional e-RaktKosh REST/export adapter, phone OTP anti-spam limits.

### Phase 4: Real donor outreach (Push → SMS → Voice) with cost caps
- Covers: R5, R11, R12 (basic), N5, N9, N12, T4, T5
- One-sentence goal: Approved staff trigger capped English/Hindi donor alerts that reach the right donors cheaply and never leak health info.
- Summary: FCM/Web Push first → MSG91 DLT SMS fallback → Exotel Voice only for urgent/rare groups; Medical Officer approval gate; hard daily & per-campaign INR caps; donor cooldown & opt-out; stop-on-target-met; payload scrubber test proving zero health PII leaves the server.

### Phase 5: ML shortage forecasting (LightGBM batch job)
- Covers: R6, R13, N6, T11
- One-sentence goal: Upgrade the rules baseline to a validated, explainable 3–7 day LightGBM quantile forecast running safely in batch.
- Summary: Python 3.13 batch pipeline on anonymized aggregates (with stockout correction + monsoon/festival features), 40-case golden eval suite, time-based rolling split, shadow mode vs Phase 1 baseline, outlier stock-jump guard, model card, drift & dead-man's switch alerts, automatic fallback to rules baseline.

### Phase 6: Hardening, disaster spikes & load proof
- Covers: N1, N7, N8, N10, R12 (disaster surge), T9, T12
- One-sentence goal: Prove the full system stays fast (< 1 s), accurate, and available through simulated disaster spikes, failures, and slow networks.
- Summary: Disaster surge mode & bulkheads (search/exports cannot starve reservations), monthly partitioning plan for `stock_ledger` & `audit_log`, Valkey cache (only if measured > 600 ms) + empty-cache test, backup SMS provider, fixed-arrival-rate load test (20× spike + 200 concurrent hot-unit reservations), accessibility & real budget-Android 3G audit, external VAPT penetration test & fixes.

### Phase 7: Cloud production launch (city pilot → scale)
- Covers: N3, N4, N8, N11, N12
- One-sentence goal: Launch live in the pilot city on AWS Mumbai with repeatable IaC, monitoring, rehearsed backups, and rollback.
- Summary: Terraform VPC/ECS/RDS Multi-AZ/SQS/S3 Object Lock/KMS, GitHub OIDC CI/CD pipeline, staging & prod separate accounts, hard AWS budget & autoscaling caps, dashboards/alerts/runbooks + DPDP 72-hr breach drill, rehearsed backup restore from scratch (verify RTO ≤ 2 h, RPO ≤ 5 min), go-live checklist + rollback test, onboarding wave 1 (5–10 friendly banks → full city).
