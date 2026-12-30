# Architecture Decisions (ADR Log)

---

# Decision 1: Modular monolith over microservices or single VM
**Date:** 2026-12-23  **Status:** accepted

## Situation
Team of 5 developers building a safety-critical blood network for 3,000 facilities, 2M donors, 1M stock changes/day, 24/7 uptime, starting in one city.

## Options
| Option | Good | Bad | Cost to change later |
|---|---|---|---|
| Single VM + self-hosted Postgres | Cheapest (~$45–$70/mo) | Single point of failure, manual patching/backups, unsafe for 24/7 health | High |
| **Modular monolith on managed containers** | One deploy, ACID transactions, clear module borders, team of 5 moves fast | Must enforce module borders with tests | Low (extract later if measured) |
| Microservices on Kubernetes (EKS) | Independent scaling per service | Needs dedicated platform ops, distributed lock/saga bugs, 3× cost | Very high |

## Decision
We choose **modular monolith** with strict module boundaries (`auth_tenancy`, `blood_stock`, `search`, `reservations`, `donors`, `bookings`, `outreach`, `compliance`, `forecasting`) enforced by automated import tests.

## Results
- Easier now: atomic reservations in one DB transaction; simple CI/CD; small AWS bill.
- Harder now: discipline to keep `donor_health_records` isolated and avoid cross-module table queries.
- Look again when: one module exceeds team release cadence OR `outreach`/search hits the measured limits in `ARCHITECTURE.md`.

---

# Decision 2: PostgreSQL 18 as single source of truth with atomic unit locking
**Date:** 2026-12-23  **Status:** accepted

## Situation
Must **never** give one blood unit to two hospitals (`N1`) or lose a reservation (`N3`), plus legally keep 5 years of immutable blood registers.

## Options
| Option | Good | Bad | Cost to change later |
|---|---|---|---|
| **RDS PostgreSQL 18 Multi-AZ** | ACID transactions, row locks, unique constraints, time-partitioning, point-in-time recovery | Single primary write ceiling (~5k+ writes/s) | Low (standard SQL) |
| Document store (MongoDB / Firestore) | Flexible shape | Harder multi-table ledger/register joins & statutory reporting | High |
| Redis distributed locks as primary guard | Fast | Lock expiry / split-brain risks double allocation | Dangerous |

## Decision
We choose **RDS PostgreSQL 18 Multi-AZ** (verify availability in `ap-south-1` before provisioning; PostgreSQL 17 is the fallback). Every reservation uses an atomic conditional `UPDATE ... WHERE status = 'available'` + `idempotency_keys` + transactional `outbox_events`. Never trust Redis/app memory alone for stock safety.

## Results
- Easier now: provable zero double-allocation; native SQL for Schedule F Part XII-B reports.
- Harder now: must keep transactions short (no SMS/HTTP calls inside DB transactions) and plan monthly partitioning before national scale.
- Look again when: sustained writes > 5,000/s OR cross-region active-active becomes a legal mandate.

---

# Decision 3: AWS Mumbai (`ap-south-1`) ECS Fargate for cloud hosting
**Date:** 2026-12-23  **Status:** accepted

## Situation
Data for Indian hospitals and donors should reside in India (DPDP compliance readiness, low latency). Team of 5 lacks dedicated Kubernetes admins. Budget is undecided, so we need low pilot cost with smooth scaling.

## Options
| Option | Good | Bad | Cost to change later |
|---|---|---|---|
| **AWS `ap-south-1` (ECS Fargate + RDS + SQS + S3)** | Predictable managed containers, India region, easy Terraform, strong IAM/KMS/Object Lock | NAT Gateway adds ~$33/mo per AZ; USD billing + 18% GST | Medium (standard Docker containers) |
| Google Cloud `asia-south1` (Cloud Run + Cloud SQL) | Scale-to-zero compute, simple UX | Fewer Indian enterprise healthcare references/VPC peering vs AWS | Medium (Docker portable) |
| AWS EKS (Kubernetes) | Full control | Too heavy for 5 developers | High |

## Decision
We choose **AWS Mumbai (`ap-south-1`) with ECS Fargate** (no Kubernetes). Keep app packaged as a standard non-root Docker container with clean env config so moving to Cloud Run / Azure Container Apps remains possible.

## Results
- Easier now: Multi-AZ failover, KMS encryption, S3 Object Lock for 5-year archives, zero server patching.
- Harder now: manage NAT costs carefully (use VPC endpoints for S3/SQS/ECR/Secrets Manager to cut NAT data charges).
- Look again when: a state government contract mandates NIC/MeitY-empanelled cloud specifics (note: AWS `ap-south-1` is MeitY-empanelled — verify current status before signing!).

---

# Decision 4: Classical time-series ML batch job (NOT an LLM) for shortage prediction
**Date:** 2026-12-23  **Status:** accepted

## Situation
"AI predicts shortages" is a core requirement. The output is numeric risk per blood group × component × area over the next 3–7 days.

## Options
| Option | Good | Bad | Cost to change later |
|---|---|---|---|
| **Rules baseline → Gradient boosting (LightGBM) batch job** | Fast, accurate on tabular time series, explainable, < $10–$30/mo compute, zero hallucination | Needs clean historical data (cold start in month 1) | Low |
| LLM API (Gemini / GPT / Claude) per shortage check | Good at free-text summaries | Expensive, slow, hallucinates numbers, poor at numerical forecasting, privacy risk | Medium |
| Deep neural network (LSTM/Transformer) | Handles massive complex signals | Overkill for city data, hard to explain, easy to overfit | High |

## Decision
We choose **rules-based days-of-supply baseline in Phase 1**, graduating to **LightGBM quantile forecasting (p10/p50/p90) in Python batch job** once 60–90 days of real stock data exist. Human coordinators approve outreach campaigns.

## Results
- Easier now: predictable cost, auditable explanations, no donor PII sent to external LLM APIs.
- Harder now: Phase 1–4 rely on simple rolling averages until real history accumulates.
- Look again when: coordinators ask for free-text natural-language incident briefings (even then, use approved EN/HI templates first).

---

# Decision 5: Mobile-first PWA (Next.js 16) in English & Hindi instead of native apps first
**Date:** 2026-12-23  **Status:** accepted

## Situation
Users include blood bank staff on desktop/tablets and 2M donors on budget/slow Android phones with flaky 3G/4G networks. Team has only 5 developers.

## Options
| Option | Good | Bad | Cost to change later |
|---|---|---|---|
| **Responsive PWA (Next.js 16, EN/HI, low JS)** | Single codebase, instant updates, works on cheap phones, no Play Store approval wait | iOS Web Push limits; weaker offline background sync than native | Low (same API serves native later) |
| Separate Android + iOS native apps | Best push & barcode scanner access | Triples frontend work for 5 devs; store approvals delay pilot | High |
| Cross-platform (Flutter/React Native) | One mobile codebase | Still needs separate web app for hospital desks + store wait | Medium |

## Decision
We choose a **server-rendered, low-bandwidth Next.js 16 PWA** with English and Hindi built in from Phase 1 (`i18n` message catalogs + Hindi-capable system font stack). Keep barcode entry working via keyboard/USB scanners + camera fallback.

## Results
- Easier now: fast launch, tiny download (< 150 KB gzipped), zero app-store gatekeeping for Phase 1.
- Harder now: donors on older iPhones may rely more on SMS/WhatsApp than Web Push.
- Look again when: pilot shows > 25% failed donor push delivery or field camps need prolonged offline donor intake (then build thin Android wrapper/app).

---

# Decision 6: Tiered donor outreach (Push → SMS → Voice) with hard budget caps
**Date:** 2026-12-23  **Status:** accepted

## Situation
India DLT SMS costs ₹0.18–₹0.25/SMS (+18% GST) and Exotel outbound voice costs ₹0.80–₹1.00+/min (+18% GST). Calling 100k donors during a disaster could cost ~₹100,000 (~$1,200) per blast if uncapped.

## Options
| Option | Good | Bad | Cost to change later |
|---|---|---|---|
| Voice call everyone immediately | High reach | Massive runaway cost & spam fatigue | Easy to change |
| **Push first → SMS after 10 min → Voice only for rare groups/emergencies** | Huge cost savings, donor-friendly, cooldown-enforced | Slightly slower reach for non-app users | Low |

## Decision
We choose **tiered outreach** with per-campaign and daily INR caps, donor cooldown rules (e.g., max 1 alert/week except disaster override), and automatic stop-on-target-met (when enough donors confirm).

## Results
- Easier now: predictable telecom bills; respects donors so they do not opt out.
- Harder now: requires tracking delivery callbacks & donor confirmation state cleanly.
- Look again when: response-time measurements in Phase 4 show SMS/push miss urgent O-negative SLAs.
