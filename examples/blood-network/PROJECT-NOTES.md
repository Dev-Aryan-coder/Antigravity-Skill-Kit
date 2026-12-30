# Project Notes: Blood Network (RaktSetu — working name)

## Goal
Build a 24/7 English/Hindi blood-network platform starting in one Indian city and scaling to 3,000 hospitals/blood banks, 2M donors, and 1M stock changes/day. Hospitals search and atomically reserve blood within minutes, matching donors are contacted safely with cost caps when stock is low, and batch ML forecasts shortages 3–7 days ahead.

## Decisions
- **Architecture (2026-12-23):** Modular monolith (Node.js 24 LTS / TypeScript + Next.js 16 PWA) on AWS Mumbai (`ap-south-1`) ECS Fargate — right-sized for 5 devs; avoids Kubernetes ops overhead.
- **Database (2026-12-23):** RDS PostgreSQL 18 Multi-AZ as single source of truth (PG 17 fallback if 18 unavailable in `ap-south-1`). Atomic conditional `UPDATE WHERE status='available'` + `Idempotency-Key` prevents double-booking (`N1`, `N3`).
- **Privacy vault (2026-12-23):** Isolate `donor_health_records` in separate schema/DB role with KMS field encryption; hospitals never see TTI/deferral data (`N2`). No patient EHR in v1.
- **AI forecasting (2026-12-23):** Rules days-of-supply baseline (Phase 1) → Python 3.13 LightGBM quantile batch job (Phase 5). NOT an LLM — cheaper (< $15/mo), explainable, no hallucination, no PII sent outside.
- **Frontend (2026-12-23):** Low-bandwidth Next.js 16 PWA in English & Hindi instead of native apps first.
- **Outreach (2026-12-23):** Tiered Push (free) → MSG91 DLT SMS (₹0.18–₹0.25) → Exotel Voice (~₹0.80–₹1/min) with Medical Officer approval and hard daily INR caps.
- **Compliance (2026-12-23):** Target India DPDP Act/Rules 2025 (full core compliance May 13, 2027; 72-hr breach report) + Drugs & Cosmetics Rules Schedule F Part XII-B (9 registers, 5-yr legal hold overrides DPDP erasure).

## How to run and test
- *Not created yet — planning stage only. Terminal commands were unavailable during planning.*

## Status
- **Done:** Full planning pack (`docs/PLAN.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `THREAT-MODEL.md`, `AI-AND-CLOUD.md`, `COMPLIANCE-AND-RISKS.md`), verified Dec 2026 AWS Mumbai / MSG91 / Exotel / DLT pricing and India health/DPDP rules.
- **In progress:** Awaiting user review / go-ahead to start Phase 0.
- **Next:** Phase 0 (blood bank workflow visits, legal/DPDP/Schedule F confirmation, DLT registration, PostgreSQL atomic lock concurrency spike) → Phase 1 thin end-to-end slice.

## Traps & warnings
- Do NOT use Redis distributed locks as the primary guard against double-booking — always enforce atomically in Postgres.
- Do NOT put donor health fields or names in SMS/push/voice notifications or logs.
- Do NOT train ML demand forecasting on raw stockout days without stockout flags (0 issued ≠ 0 demand).
- Budget alerts on AWS do NOT stop spending — enforce hard app-level SMS/voice daily caps and ECS `max_capacity`.
- Full DPDP core compliance deadline is **May 13, 2027**; start legal + DLT registrations in Phase 0 immediately.

## What the user prefers
- Simple words, clear plan, verified costs, 5 biggest risks, and honest list of unknowns.
- Team of 5 developers, starting in one city, budget undecided, English & Hindi, works on slow phones.
- File-only tools available in this session; no questions could be answered so sensible defaults were chosen and documented as assumptions.
