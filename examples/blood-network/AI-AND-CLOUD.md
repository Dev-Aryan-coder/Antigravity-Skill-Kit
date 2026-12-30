# AI Shortage Prediction & Cloud-Native Plan

**Date:** 2026-12-23  **Region:** AWS Mumbai (`ap-south-1`)  **Status:** draft (no paid cloud resources created)

---

## Part 1: AI Shortage Prediction (ML Time-Series Forecasting)

> **Why NOT an LLM?** Predicting how many O-negative packed red cell (PRBC) units a city will need in 3–7 days is a **numeric time-series problem**, not a text problem. Rules + Gradient Boosting (LightGBM) beat LLMs on accuracy, speed, cost, explainability, and safety (zero hallucination, zero donor PII sent to outside AI APIs).

### Task: Input → Output
- **Decision supported:** Blood bank Medical Officer / City Coordinator decides **when** to schedule a donation camp or approve a targeted donor outreach campaign. *AI never auto-blasts donors or cancels stock (`N6`).*
- **Input (daily/hourly anonymized aggregates only — NO donor PII):**
  - Per `(area_cell / facility, blood_group, component)`:
    - Current available, reserved, and expiring-within-7-days units
    - Past 7/14/28-day daily issuances (demand), collections, and discards
    - **Stockout flag** (so days with 0 stock are NOT misread as "0 demand"!)
    - Calendar features: day of week, public holidays, monsoon/dengue season (platelets spike!), festival periods
    - Recent reservation-rejection count (unmet demand signal)
- **Output (fixed JSON schema stored in `shortage_forecasts`):**
  - `horizon_days`: 3 and 7
  - `predicted_demand_p10 / p50 / p90` (range, not a single misleading number)
  - `projected_available_units` (current + expected inflow − expiring − p50 demand)
  - `risk_level`: `ok` | `watch` | `shortage` | `critical`
  - `top_reasons`: plain EN/HI reason codes (e.g., `high_expiry_next_5d`, `unmet_requests_rising`)
  - `model_version` + `generated_at` + `data_freshness_flag`

### 10 Real Example Cases (incl. 3 difficult ones)
| # | Scenario | Expected output |
|---|---|---|
| 1 | Normal Tuesday, 120 O+ PRBC available, avg demand 25/day | `ok` (4.8 days supply) |
| 2 | 4 O- PRBC available, avg demand 3/day, 1 expiring in 2 days | `critical` (recommend urgent O- outreach) |
| 3 | Platelets in October (dengue season), stock looks normal for July | `shortage` (seasonal demand spike) |
| 4 | Friday before 3-day festival weekend, lower donor turnout expected | `watch` → `shortage` |
| 5 | 40 A+ units available, 32 expire in 48 hours | `shortage` (expiry cliff!) |
| 6 | Blood bank updates stock late (stale > 24 h) | `watch` + `stale_data_warning` (do NOT trust silently) |
| 7 | AB- rare group, 0 issued in 14 days, only 1 unit in stock | `watch` (minimum safety buffer rule overrides 0 avg!) |
| 8 | *(Hard)* Yesterday had 0 stock so 0 issued — naive model predicts 0 demand | **Stockout correction:** use unmet reservation rejections + prior non-empty weeks |
| 9 | *(Hard)* Sudden highway accident spike (50 O- requests in 2 hours) | Hourly rule-based **surge trigger** handles immediate spike; daily ML model does NOT pretend to predict random accidents |
| 10 | *(Hard)* New blood bank joined 3 days ago (cold start, no history) | Fall back to city-level group demand rate × facility bed/capacity tier, flagged `low_history` |

### Lowest Step First → Gradual Upgrade
1. **Phase 1 (Baseline — pure SQL/rules):** `days_of_supply = usable_non_expiring_units / max(14d_avg_demand, min_safety_buffer)`. Ships end-to-end on day 1 with zero training data.
2. **Phase 5 (ML v1 — LightGBM quantile regression):** Trained on rolling time splits (train on past, validate on next month, final test once on untouched future month — **no random splits, no leakage!**). Compares MAE, pinball loss, and **shortage recall vs false alarms** against Phase 1 baseline. Only promoted if it beats the baseline overall AND on rare groups (O-, AB-, B-).
3. **Evaluation set & monitoring:** 40-case golden scenario suite (above + edge cases) + rolling weekly backtest once live. Watch **data drift** (stock updates stopping, schema shifts) and **concept drift** (real shortages missed).
4. **Safety & fallback:** Runs in a private batch container with read-only DB role (no write access to `blood_units` or `donor_health_records`). If the batch job fails or is > 2 h late, dashboard shows last good output with timestamp + Phase 1 rule banner and alerts ops.

### Cost of AI Forecasting
- **LLM API cost:** **$0** (not used in hot path).
- **ML batch compute:** One scheduled ECS Fargate task (1 vCPU, 2 GB RAM, ~10 min/day for city, ~30–60 min/day full scale) = **< $1–$5/month**. Even if retrained weekly, total compute stays **< $15/month**.

---

## Part 2: Cloud-Native Architecture (`go-cloud-native`)

### Platform choice
AWS Mumbai (`ap-south-1`), **ECS Fargate + RDS PostgreSQL 18 Multi-AZ + SQS + S3 Object Lock**. No Kubernetes (too much ops work for 5 developers). Single VM rejected (fails 24/7 health durability).

### Cloud readiness checklist (12-factor)
- All config via env vars; secrets loaded at runtime from **AWS Secrets Manager** (never baked into image/git).
- Stateless containers; no local disk persistence (exports/archives go directly to S3).
- Structured JSON logs to stdout with `request_id` (PII redacted before write).
- Separate `/health/live` (process only — **never queries DB!**) and `/health/ready` (DB ping).
- Graceful `SIGTERM` shutdown (stop accepting new requests, finish in-flight within 30 s, close pool).
- Small multi-stage Docker image, non-root user, read-only root filesystem, pinned base image digest.

### Network, Identity & Infrastructure as Code
- **Terraform (IaC)** in git with remote encrypted S3 state + DynamoDB lock. Separate AWS accounts (or isolated stacks) for `staging` and `prod` + immutable `backup` account.
- **VPC:** Public subnet (ALB only; CloudFront/WAF in front). Private subnet (ECS Fargate tasks + VPC Gateway/Interface endpoints for S3, SQS, ECR, Secrets Manager to cut NAT traffic). Isolated DB subnet (RDS + Valkey — **never reachable from internet**).
- **Least-privilege IAM:** Separate task roles for `web-api`, `outreach-worker`, and `ml-forecast` (read-only aggregate view). CI/CD uses GitHub OIDC short-lived tokens — **no long-lived AWS access keys**.

### CI/CD Pipeline & Safe Releases
`format + lint + typecheck → secret scan + SCA audit → unit tests → Docker build (once, tag = commit SHA) + image scan → integration tests (real Postgres) → staging deploy + smoke & A-vs-B permission tests → human approval → rolling prod deploy (canary/gradual) → synthetic check + auto-rollback on alarm.`
DB changes follow **expand → backfill → contract** with lock timeouts so old and new containers run safely together.

### Observability & SLOs
- **Golden signals + OpenTelemetry traces** across ALB → API → DB/SQS.
- **Initial SLO targets (to calibrate in pilot):**
  - Search & reservation availability: **99.9%** (≤ 43.2 min/mo downtime budget)
  - Search latency: **p95 < 1.0 s**, p99 < 2.0 s
  - Reservation commit latency: **p95 < 500 ms**
- **Actionable alerts only** (each linked to a runbook): elevated 5xx burn rate, reservation failure spike, RDS failover / storage > 80%, SQS DLQ age > 2 min, forecast job dead-man's switch > 2 h late, daily spend > 80% budget.

### Disaster Recovery (RPO / RTO)
- **RPO ≤ 5 minutes:** RDS continuous WAL archiving (Point-in-Time Recovery) + automated daily snapshots copied cross-account to an **immutable S3/RDS backup vault** (even a stolen prod admin key cannot delete backups).
- **RTO ≤ 2 hours** (regional outage) / **≤ 2 minutes** (single-AZ outage via Multi-AZ automatic failover).
- **Proof required before launch:** Rehearse full restore into an empty isolated VPC, check ledger row counts, measure real restore time.

---

## Part 3: Verified Cost Estimates (Dec 2026)

> **Source notes:** Verified via official pricing pages & search summaries on 2026-12-23 for **AWS Mumbai (`ap-south-1`)**, **MSG91**, **Exotel**, and **TRAI DLT**. Cloud prices are **USD/month before 18% Indian GST**; telecom prices are **INR (+ 18% GST)**. Confirm final quote in the [AWS Pricing Calculator](https://calculator.aws/) before provisioning.

### Verified unit rates (`ap-south-1`)
| Service | Verified Unit Price |
|---|---|
| ECS Fargate (Linux x86_64) | `$0.04256`/vCPU-hr + `$0.004655`/GB-hr (`0.5 vCPU / 1 GB` ≈ `$18.93/mo`; `1 vCPU / 2 GB` ≈ `$37.87/mo`; `2 vCPU / 4 GB` ≈ `$75.73/mo`) |
| RDS PostgreSQL `db.t4g.medium` Multi-AZ | ~`$94.90/mo` compute (`~$0.130/hr`) + `$0.262/GB-mo` Multi-AZ `gp3` storage |
| RDS PostgreSQL `db.r6g.large` Multi-AZ | ~`$330–$374/mo` compute (`$0.450–$0.484/hr`) + `$0.262/GB-mo` Multi-AZ `gp3` |
| ElastiCache Valkey `cache.t4g.small` | ~`$18.69/mo` single node (`~$37.38/mo` primary + replica HA) |
| ALB (Application Load Balancer) | ~`$16.40/mo` base + `$0.008`/LCU-hr |
| NAT Gateway | ~`$32.85/mo` each + `$0.045`/GB + `$3.65/mo` public IPv4 |
| S3 Standard | `$0.025`/GB-mo (+ `$0.005`/1k PUT, `$0.0004`/1k GET) |
| SQS Standard / SNS Standard | First 1M/mo free; then `$0.40`/1M (SQS) / `$0.50`/1M (SNS) |
| CloudWatch Logs | First 5 GB/mo free; then `~$0.50–$0.67`/GB ingested + `$0.03`/GB-mo archive |
| TRAI DLT Entity Registration (India) | **₹5,000 + 18% GST = ₹5,900/year** (one operator portal) |
| MSG91 Transactional SMS (India) | **₹0.18–₹0.25/SMS** (+ 18% GST, volume-based) |
| Exotel Voice (India) | Starter packs **₹4,999–₹10,499+**; outbound **~₹0.80–₹1.00+/min** (+ 18% GST, 60s pulse) |

### Monthly total estimate (excluding GST & engineering salaries)
| Component | City Pilot (~150 facilities, ~75k donors) | Full Scale (3,000 facilities, 2M donors) |
|---|---|---|
| ECS Fargate API + Worker | 2× `(0.5 vCPU, 1 GB)` + 1× worker ≈ **$57/mo** | 4–8× `(1 vCPU, 2 GB)` + workers ≈ **$230–$380/mo** |
| RDS PostgreSQL Multi-AZ | `db.t4g.medium` + 50 GB gp3 ≈ **$108/mo** | `db.r6g.large` + 500 GB gp3 ≈ **$460–$505/mo** (+ read replica ~$170–$200) |
| ElastiCache Valkey (HA) | Not needed yet (**$0**) | 2× `cache.t4g.small` ≈ **$37/mo** |
| ALB + 1–2 NAT Gateways + IPv4 | 1 ALB + 1 NAT ≈ **$55–$60/mo** *(2 NATs for strict AZ = ~$95)* | 1 ALB + 2 NAT + LCUs ≈ **$110–$160/mo** |
| S3 + Backups + SQS + CloudWatch + ML batch | ≈ **$15–$25/mo** | ≈ **$90–$180/mo** (incl. 5-yr archives & logs) |
| **Cloud Infrastructure Subtotal (USD/mo)** | **~$235–$285 / month** *(≈ ₹20k–₹24k/mo)* | **~$1,100–$1,460 / month** *(≈ ₹95k–₹1.25L/mo)* |
| **Telecom (SMS/Voice, INR/mo — highly variable)** | Pilot: 10k SMS + 500 voice min ≈ **₹3k–₹4k/mo** (+ ₹5,900/yr DLT) | 200k SMS + 10k voice min ≈ **₹45k–₹65k/mo** *(spike months higher!)* |
| *Staging environment (add-on)* | Single-AZ small ECS + RDS ≈ **$60–$80/mo** | Scale-to-zero / smaller ≈ **$80–$120/mo** |

*Important FinOps note:* **Budget alerts do NOT stop spending.** Set hard application-level daily caps on SMS/voice outreach and ECS autoscaling `max_capacity`. Note also that 18% GST and INR/USD exchange fluctuations are extra.
*Unverified costs (check before committing):* WAF ACL rules, KMS key usage, Route 53 hosted zone, email provider (SES), Sentry/error tracker, **mandatory VAPT / security audit fee**, and **legal/regulatory compliance review fee**.
