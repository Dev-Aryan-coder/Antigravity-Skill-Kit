# Architecture: Blood Network (RaktSetu — working name)

**Status:** draft, 2026-12-23
**Scope:** Large system — starts in one Indian city (~150 facilities, ~75k donors), scales to 3,000 hospitals/blood banks, 2M donors, 1M stock changes/day, and disaster spikes.

## Goal and most important qualities (ordered)
1. **Correctness & durability** — Never double-allocate a blood unit (`N1`), never lose a confirmed reservation (`N3`). Measured by: 0 duplicate active reservations under 200 concurrent requests for the same unit; RPO ≤ 5 min.
2. **Privacy & safety** — Never expose donor health data (TTI screening, deferrals, haemoglobin, medical history) to hospitals or unauthorised staff (`N2`, `N5`). Measured by: 100% pass on cross-tenant / cross-role access tests; append-only audit log for every health-record read.
3. **Availability & fast search on slow phones** — 24/7 operation (`N8`), search p95 < 1 s (`N7`), lightweight English/Hindi UI (`N9`, `N10`). Measured by: 99.9% monthly SLO (≤ 43.2 min/mo downtime), initial page payload < 150 KB gzipped.

*Trade-off accepted:* Strong consistency on reservations means slightly higher write latency (~20–60 ms) and rejecting reservations (fail closed) if the primary DB is briefly failing over — we never show a fake "confirmed" state.

## Numbers (load & storage estimate)
86,400 seconds/day. Figures marked *(guess)* must be replaced with measured pilot data.

| Metric | Pilot (1 city) *(guess)* | Full scale (avg) | Full scale (peak / disaster) | Formula / basis |
|---|---|---|---|---|
| Facilities (hospitals + blood banks) | 150 | 3,000 | 3,000 | User brief |
| Registered donors | 75,000 | 2,000,000 | 2,000,000 | User brief |
| Stock changes/day | 50,000 | 1,000,000 | 1,000,000+ | User brief (5% pilot share) |
| Stock writes/sec | 0.6/s | 11.6/s | ~174/s (15× spike) | `1M / 86,400` × burst |
| Search requests/day *(guess)* | 15,000 | 300,000 | surge 10×–20× short burst | ~100 searches/facility/day |
| Search reads/sec *(guess)* | 0.2/s | 3.5/s | ~500–800/s (incl. donor app) | Disaster surge + refresh storms |
| Reservations/day *(guess)* | 1,500 | 30,000 | ~10/s (20× on hot blood types) | ~10% of searches |
| Donor outreach burst *(guess)* | 200 msgs/event | 20,000 msgs/day | 5,000 msgs in 5 min (17/s) | Async via queue + spend cap |
| Stock ledger growth/year | ~7 GB | ~146 GB/yr | 5-yr retention ≈ 730 GB raw | `1M × 400 B × 365` |
| Audit log growth/year *(guess)* | ~3 GB | ~55–180 GB/yr | Archive > 1 yr to S3 | 300k–1M events/day × 500 B |
| Donor table size | ~150 MB | ~4 GB | ~6 GB with indexes | `2M × 2 KB` |

*Little's law check (app copies):* At peak 800 reads/s × 0.08 s avg = **64 concurrent requests**. One 1 vCPU / 2 GB Node.js container safely handles ~100–200 I/O-bound req/s → **2 replicas min** for AZ redundancy, autoscale to **6–10** during disaster spikes.

## Architecture comparison (3 options)

| Criterion | A: Single VM + Postgres | **B: Modular monolith (ECS Fargate) + Managed Postgres + Queue + Batch ML (Recommended)** | C: Microservices (EKS / Kubernetes) |
|---|---|---|---|
| Meets N1–N3 (no double-book, durability) | Weak (single AZ, manual failover) | **Strong** (ACID Postgres Multi-AZ, outbox, atomic lock) | Hard (distributed tx/sagas needed) |
| Meets N7–N8 (24/7, < 1 s, disaster spike) | Poor (manual scaling, SPOF) | **Strong** (ALB + autoscale + read replica + Valkey when needed) | Strong, but slow to operate |
| Team of 5 fit | Easy | **Best fit** (1 codebase, 1 deployable, clear modules) | Poor (needs platform engineer) |
| Work to run | High patching/DR risk | **Low** (managed DB, containers, SQS) | Very high (cluster upgrades, mesh) |
| Verified pilot infra cost (`ap-south-1`, USD/mo, ex-GST) | ~$45–$70 | **~$220–$290** (incl. Multi-AZ DB + NAT + ALB + 2 small tasks) | ~$600–$1,200+ |
| Verified full-scale infra cost (`ap-south-1`, USD/mo, ex-GST) | Cannot scale safely | **~$900–$1,600** (excl. SMS/voice telecom) | ~$2,500–$5,000+ |
| What breaks first | Single server / disk / AZ outage | DB connections & write IOPS at > 5k writes/s | Ops complexity & distributed bugs |
| Change later | Rewrite needed | **Easy** (extract module along existing boundary) | Already locked into complexity |

**Choice: Option B — Modular monolith on AWS Mumbai (`ap-south-1`)** with ECS Fargate + RDS PostgreSQL (Multi-AZ) + SQS + S3 + scheduled Python batch ML job.

## Overview (C4 Level 2)

```text
 [Hospital Web/PWA]  [Blood Bank Web/PWA]  [Donor Mobile Web/PWA]
        |                     |                      |
        +---------------------+----------------------+
                              | HTTPS (TLS 1.3), EN/HI
                              v
                  [CloudFront / WAF + ALB]        (public subnet)
                              |
              +---------------+---------------+
              |                               |
              v                               v
   [Core App Containers]              [Static PWA Assets]
   (Modular Monolith, 2+ AZ)              (S3 private + OAC)
     Modules:
     - auth_tenancy (RBAC, MFA, audit)
     - blood_stock  (unit ledger, barcode/lot)
     - search       (geo + blood group + expiry)
     - reservations (atomic hold + state machine)
     - donors       (profile + ISOLATED health vault)
     - bookings     (donation slots)
     - outreach     (campaign rules + outbox publisher)
     - compliance   (Schedule F registers, DPDP export/hold)
     - forecasting  (reads batch risk scores)
              |           |            |
     +--------+           |            +-----------+
     v                    v                        v
 [RDS Postgres 18]   [SQS Queues]            [S3 Object Lock]
  Multi-AZ primary    (outbox/urgent/bulk)    (5-yr archives,
  (+ read replica         |                    backups, exports)
   in Phase 5+)           v
                   [Worker Tasks]
                    - Outbox relay
                    - Outreach sender
                    - Forecast batch (Python)
                    - Archive / register builder
                          |
           +--------------+--------------+
           v              v              v
     [Push (FCM/Web)]  [MSG91 SMS]   [Exotel Voice]
     (free first)      (DLT, INR)    (urgent fallback)
```

| Part | Job | Owns which data | Technology (current Dec 2026) | Why |
|---|---|---|---|---|
| Web/PWA client | EN/HI UI for hospitals, blood banks, donors on slow phones | Local UI state & read cache only | Next.js 16 (SSR + PWA, low JS) | Fast first paint on 3G; installable without app store |
| Core API (modular monolith) | All business rules, auth, stock, reservations, donor vault | Writes all business tables | Node.js 24 LTS (TypeScript) | One language across web & API for 5 devs |
| Primary DB | Source of truth, ACID locking, 5-yr legal history | All operational + audit tables | Amazon RDS PostgreSQL 18 Multi-AZ | Strong consistency, row locks, JSON/geo/partitioning |
| Cache (added Phase 5) | Hot search summary cache (public stock counts only) | Ephemeral TTL cache | ElastiCache Valkey (`cache.t4g.small`) | ~20% cheaper than Redis; DB survives empty cache |
| Queue | Decouple disaster outreach & async jobs | In-flight messages + DLQ | Amazon SQS (urgent + bulk + DLQ) | Handles 5,000-msg spikes without slowing reservations |
| Worker / ML batch | Outbox relay, SMS/voice dispatch, shortage forecast | Forecast outputs, delivery logs | Python 3.13 (forecast) + Node worker | LightGBM/stats live in Python; batch = zero search lag |
| File/Archive store | 5-yr Schedule F archives, backups, consent receipts | Immutable archives | Amazon S3 + Object Lock | Cheap (`$0.025`/GB-mo) + tamper-proof retention |
| Notifications | Donor alerts: Push → SMS → Voice | Delivery status logs | FCM/Web Push, MSG91 (DLT), Exotel | India-compliant; tiered cost prevents runaway bills |
| Optional partner sync | e-RaktKosh / ABDM export adapter (anti-corruption layer) | Sync cursor & receipts | Scheduled REST adapter | Keeps government API quirks out of core domain |

## Most important flow: atomic blood unit reservation (zero double-allocation)
1. Hospital searches available units (`group`, `component`, `location`, `needed_by`). *Failure:* cache down → falls back to indexed Postgres query.
2. Hospital submits `POST /api/reservations` with client-generated `Idempotency-Key` and selected `unit_id` (or quantity + facility + group).
3. Auth middleware verifies JWT/session, hospital tenant, MFA-backed role, and rate limit. *Failure:* fail closed (401/403/429).
4. **One short DB transaction** (read committed + row-level guard, timeout 3 s, no external calls inside):
   - Insert `idempotency_keys(key, actor_id, req_hash)` — if duplicate with same hash, return saved response; different hash → 409.
   - Atomic conditional update: `UPDATE blood_units SET status = 'reserved', reserved_by_facility_id = $1, reservation_id = $2, hold_expires_at = now() + interval '30 minutes', version = version + 1 WHERE id = $3 AND status = 'available' AND expiry_at > now() RETURNING id;`
   - If 0 rows updated → rollback and return `409 Conflict` with fresh nearest alternatives.
   - Insert `reservations` row + `stock_ledger` append-only entry + `outbox_events` row (`reservation.created`).
   - **Commit.** Only after DB commit does the API return `201 Confirmed`.
5. Outbox worker sends notification to blood bank (push/SMS/dashboard alert). *Failure:* retries with jitter; reservation stays valid in DB even if alert lags.
6. Expiry sweeper releases unconfirmed holds (`status='reserved' AND hold_expires_at < now()` → `'available'` with new ledger entry) — safe if run twice.
7. Blood bank marks `issued` (cross-match verified by human staff) or hospital cancels. *Never deletes rows.*

## Data (summary — owner = module)

| Entity | Key fields | Owner module | Private / health? | Retention |
|---|---|---|---|---|
| `facilities` | id, name, type, license_no, city, lat/lng, status | `auth_tenancy` | No (verified license) | Active + 5 yrs |
| `users` | id, facility_id (nullable), role, phone_hash, mfa_enabled, status | `auth_tenancy` | PII (phone, email) | Until offboard + audit |
| `blood_units` | id, facility_id, bag_barcode, group, component, volume_ml, collected_at, expiry_at, status, version | `blood_stock` | Pseudonymous (`donor_code` only) | 5+ yrs (Schedule F) |
| `stock_ledger` | id, unit_id, from_status, to_status, actor_id, reason, created_at (append-only) | `blood_stock` | Operational | 5+ yrs immutable |
| `reservations` | id, unit_id, hospital_id, blood_bank_id, state, hold_expires_at, idempotency_key, created_at | `reservations` | No patient PII in v1* | 5+ yrs |
| `donors` | id, phone_enc, name_enc, language, blood_group, area_cell, consent_version, last_donated_at, opt_out | `donors` | PII | Active or erased† |
| `donor_health_records` | id, donor_id, tti_flags_enc, hb_level_enc, deferral_reason_enc, recorded_by, created_at (append-only, separate schema/key) | `donors` (vault) | **HIGHLY SENSITIVE** | **5+ yrs (legal hold)** |
| `donation_bookings` | id, donor_id, facility_id, slot_start, status | `bookings` | PII link | 2 yrs |
| `outreach_campaigns` | id, blood_bank_id, group, area_cell, channel, budget_cap_inr, sent_count, status | `outreach` | Aggregated only | 2 yrs |
| `shortage_forecasts` | id, facility_id/area, group, component, horizon_days, risk_level, p10/p50/p90_units, model_version, generated_at | `forecasting` | No | 2 yrs |
| `audit_log` | id, actor_id, role, action, target_type, target_id, reason, ip, result, created_at (append-only) | `auth_tenancy` | Security record | 5+ yrs immutable |

*\*Note:* Patient cross-match identifiers stay inside the licensed blood bank's local system in v1 to avoid storing patient EHR unnecessarily (data minimisation).
*†Note:* DPDP erasure removes marketing/contact fields where permitted, while keeping legally mandated Schedule F Part XII-B donor/bag traceability locked under legal hold for 5 years.

## Who may do what

| Role | Search stock | Update stock / issue | Reserve blood | Manage donor slots | View own donor profile & health | View donor TTI/deferral | Trigger outreach | Forecast & reports | Admin / audit |
|---|---|---|---|---|---|---|---|---|---|
| Public / guest | Counts only (no bags/donors) | No | No | View camps | No | No | No | No | No |
| Donor | View city shortage need | No | No | Book/cancel own | **Own only** | **Own summary only** | Receive (opt-out) | No | No |
| Hospital staff | Yes (verified facilities) | No | Own hospital | No | No | **NO** | Request via bank | City need view | No |
| Blood bank tech | Yes | **Own facility** | Confirm/reject own | Own facility | No | Record own bank's | Draft only | Own facility | No |
| Blood bank medical officer | Yes | **Own facility** | Confirm/reject/override | Own facility | No | **Own bank + reason logged** | **Approve w/ cap** | Own facility | Own logs |
| City health coordinator | Aggregate only | No | No | View camps | No | **NO (aggregate only)** | Approve disaster blast | City dashboard | Aggregate audit |
| System admin | No | No | No | No | No | **NO (break-glass logged)** | Set global spend cap | System health | Yes (MFA + audit) |

## When something fails

| Failure | What the user sees | What the system does | How we notice |
|---|---|---|---|
| Two hospitals click Reserve on same unit | One gets Confirmed; second gets "Just reserved" + next 3 nearest units | DB atomic `WHERE status='available'` rejects second | 409 metric spike (expected in surges) |
| Primary DB zone fails | Brief 30–60 s "Retrying" / read-only banner; never fake Confirmed | RDS Multi-AZ promotes standby; clients retry idempotently | CloudWatch RDS failover + p95 alert |
| Valkey cache empty / down | Search slightly slower (< 1 s still via indexes) | Cache-aside falls through to Postgres with rate limit | Cache miss rate & DB CPU alert |
| SMS / Voice provider down | UI still confirms reservation; banner "Donor alerts delayed" | Outbox retries w/ backoff; falls back Push → backup SMS; DLQ after 5 tries | DLQ oldest-message-age > 2 min |
| ML forecast job fails | Banner "Using 7-day average rule (forecast updated [time])" | Serves last good forecast or rules baseline | Dead-man's switch alert if > 2 hrs late |
| Disaster 20× traffic spike | Fast search continues; non-critical exports paused | Fargate autoscales; WAF rate limits; bulk exports shed | Request latency p95 > 800 ms, queue lag |
| Wrong release deployed | Auto-rollback within minutes | Health check fails → ECS stops rolling deploy, reverts image tag | Deploy alarm + synthetic search check |
| Leaked API key | No user impact if rotated fast | Revoke in Secrets Manager, rotate dual-key, audit log review | GuardDuty / IAM anomaly / secret scan |

## Limits and next steps (signals to change — do NOT build now)
- **Add ElastiCache Valkey:** when search p95 exceeds **600 ms** or DB CPU > **60%** during peak.
- **Add RDS read replica:** when search/forecast reads push primary CPU > **65%** or > **400 reads/s** sustained.
- **Partition `stock_ledger` & `audit_log` by month:** when either exceeds **50M rows** (~50 days at full scale — schedule before Phase 6 national launch!).
- **Move `outreach` to its own service:** only when outreach team scales independently OR throughput exceeds **100 msgs/sec** sustained.
- **Move beyond single Postgres primary:** only if sustained writes exceed **~5,000 stock changes/sec** (400× current daily avg) — then consider Citus/sharding by city/state.
- **Multi-region warm standby:** only if national expansion demands RTO < 15 min across regional outages (budget approval required).
