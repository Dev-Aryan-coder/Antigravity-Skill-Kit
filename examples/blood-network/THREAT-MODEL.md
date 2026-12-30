# Threat Model: Blood Network (RaktSetu)

**Date:** 2026-12-23
**Covers:** Web/PWA, Core API, Postgres DB + Donor Health Vault, SQS/Outreach, Batch ML Forecast, Partner Sync, AWS Infrastructure.
**Does not cover:** Physical security inside hospitals/blood banks, clinical blood testing devices, third-party telecom carrier internals.

> **Important:** This design threat model is NOT a substitute for an independent professional penetration test (VAPT) and legal/regulatory review before live patient/health deployment.

## What we protect
| Asset | Harm if stolen, changed, or lost |
|---|---|
| **Donor health records** (HIV/HBsAg/HCV/syphilis/malaria TTI status, haemoglobin, deferral reasons) | Severe stigma, blackmail, privacy violation, **DPDP penalty up to ₹250 Cr** |
| **Blood stock & reservation integrity** | Patient dies waiting for a promised unit, double-allocation, unsafe/expired unit issued |
| **Donor personal data** (name, phone, home area, blood group) | Spam, harassment, targeted scams, illegal paid-blood-broker harvesting |
| **Audit logs & Schedule F registers** | Legal non-compliance, inability to trace infected transfusion vein-to-vein |
| **Availability & telecom budget** | Hospitals cannot find blood in a disaster; runaway SMS/voice bill drains project |

## Flow and trust boundaries
```text
 [Public/Donor/Hospital/Bank Browsers]
                 ||  TB1: Untrusted internet -> HTTPS, WAF, Auth, RBAC, Rate limit
                 vv
          [ALB -> Core API]
                 ||  TB2: App -> DB / Donor Health Vault (least-priv DB roles, KMS)
                 vv
       [RDS Postgres 18 (private)]  <-- separate role/key for `donor_health_records`
                 ||  TB3: API/Worker -> Queue -> External SMS/Voice/Push
                 vv
    [SQS -> Worker -> MSG91 / Exotel / FCM]
                 ||  TB4: Partner APIs (e-RaktKosh / ABDM) - signed tokens, schema check
                 vv
         [ML Batch Job (private)]  <-- anonymized aggregates only, read-only role
```
`||` = Trust boundary (every value crossing it is validated and checked for permission).

## Threats (STRIDE + non-hacking misuse)
Score = Likely (1–3) × Harm (1–3). Highest risks first (6 and 9).

| ID | Category / Misuse | Who does what | L | H | Score | Protection (maps to req) | Test | Status |
|---|---|---|---|---|---|---|---|---|
| **T1** | Info disclosure (IDOR / BOLA) | Hospital or rival bank changes `donor_id` / `facility_id` in URL to read donor TTI/health data | 3 | 3 | **9** | Separate `donor_health_records` table + DB role + field-level KMS key + server-side tenant/role check in one middleware + fail-closed (`N2`) | Automated test: Hospital A & Bank B request Bank A donor health endpoint → **403/404** & audit log written | planned (P1/P2) |
| **T2** | Tampering / Race condition | Two hospitals reserve the same last O-negative unit simultaneously (or double-click retry) | 3 | 3 | **9** | Atomic conditional `UPDATE WHERE status='available'` + unique partial index + `Idempotency-Key` (`N1`, `N3`) | Concurrency test: 50 parallel `POST /reservations` on 1 unit → **exact 1 × 201**, 49 × 409 | planned (P1) |
| **T3** | Non-hacking misuse (Insider) | Dishonest blood bank clerk exports full donor phone list to sell to illegal blood touts/brokers | 3 | 3 | **9** | No bulk phone export API; outreach runs server-side without revealing phones; reveal-one requires medical officer role + reason + rate limit + alert (`N2`) | Test: Tech role attempts bulk export → **403**; > 20 lookups/hr triggers admin alert | planned (P2/P3) |
| **T4** | Denial of service / Cost attack | Attacker or panicked script triggers mass donor SMS/voice blasts → huge bill & donor spam | 2 | 3 | **6** | Hard daily & per-campaign INR budget cap, approval by Medical Officer / Coordinator, SQS rate limit, per-donor cooldown, WAF rate limit (`N12`) | Test: Campaign exceeding cap fails closed before queuing; simulator hits 429 on burst | planned (P4) |
| **T5** | Info disclosure (Notifications/Logs) | TTI rejection reason or donor name accidentally leaked inside SMS text, push preview, or CloudWatch log | 2 | 3 | **6** | Strict notification template allowlist (no health fields allowed); structured log redactor (`N5`) | Automated test scans outbound SMS payloads & log lines for forbidden field names / test PII strings | planned (P1/P4) |
| **T6** | Spoofing / Account takeover | Stolen hospital/bank staff password used to cancel reservations or fake stock quantities | 2 | 3 | **6** | Password hash Argon2id (or managed OTP/Cognito), **mandatory MFA** for staff/admins, short sessions, revoke all on reset/offboard (`N2`, `N8`) | Test: Staff login without MFA blocked from write APIs; offboarded token rejected immediately | planned (P2) |
| **T7** | Elevation of privilege | Regular donor sends `role=admin` or `facility_id=X` in JSON body to gain bank rights | 2 | 3 | **6** | Strict server-side DTO schema (allowlisted fields only); tenant/role always read from verified session (`N2`) | Test: Donor PATCH/POST with `role`/`facility_id` ignores/rejects with 400/403 | planned (P2) |
| **T8** | Tampering (Stock fraud / Repudiation) | Staff changes expired unit date to look fresh, or denies issuing wrong bag | 2 | 3 | **6** | Append-only `stock_ledger` & `audit_log`; normal admins cannot edit/delete; expired units blocked at DB check constraint from reservation (`N4`) | Test: Attempt `UPDATE`/`DELETE` on `audit_log` or reserving expired unit → DB rejects | planned (P2/P6) |
| **T9** | Denial of service (Disaster surge) | Mass accident triggers 20× search refresh storm taking down reservation writes | 3 | 2 | **6** | Bulkhead: separate DB pool limits & queue for search/exports vs reservation writes; read cache; rate limits (`N7`, `N8`) | Load test: flood search & exports while reserving → reservation p95 stays < 500 ms | planned (P6) |
| **T10** | Non-hacking misuse (Harassment / fake accounts) | Fake donor registrations flood system or stalk someone using their phone number | 2 | 2 | **4** | Phone OTP verification, rate limit per IP/phone, CAPTCHA/challenge on spike, duplicate phone check (`N12`) | Test: 10 OTP requests for same number in 1 min → throttled (429) | planned (P3) |
| **T11** | Data poisoning / ML abuse | Fake stock updates distort AI shortage alerts | 2 | 2 | **4** | Only verified licensed facilities update stock; anomaly alert if facility stock jumps > 5× norm; human approves blasts (`N6`) | Unit test: outlier stock jump flagged and excluded/clamped from forecast feature | planned (P5) |
| **T12** | Supply chain / Misconfiguration | Compromised npm/pip package, secret committed to git, or public S3 bucket | 2 | 3 | **6** | Lock files, `npm audit`/SCA + secret scanning in CI, pinned Docker digest, S3 block public access via Terraform + policy scan | CI pipeline fails on leaked test secret or public bucket rule | planned (P0/P6) |
| **T13** | Non-hacking misuse (Shared hospital PC) | Nurse leaves station unlocked; next person sees prior screen | 3 | 2 | **6** | Short idle session timeout (15 min for staff), quick lock button, no sensitive data cached in browser `localStorage` | Browser check: after 15 min idle, next API returns 401; `localStorage` has no health PII | planned (P2) |

## Accepted risks (require written owner sign-off before launch)
| Risk | Why accepted temporarily | By whom | Look again |
|---|---|---|---|
| No patient cross-match / EHR stored in v1 | Reduces breach blast radius; licensed blood banks keep patient records locally | Product owner *(pending)* | Before Phase 7 / hospital integration |
| SMS delivery depends on telecom operators | Backup SMS vendor added in Phase 6, but carrier outages cannot be 100% eliminated | Ops lead *(pending)* | After Phase 4 pilot SLA review |

## On a bad day (incident & DPDP breach playbook)
- **Who is told & timeline (DPDP Rules 2025, Rule 7):**
  - **Without delay** after confirming personal data breach: notify affected users (plain English/Hindi) + initial notice to Data Protection Board of India (DPBI).
  - **Within 72 hours:** submit detailed root-cause & mitigation report to DPBI.
  - Internal escalation: Incident Commander → Security/Legal Advisor → Medical Officer lead. *(Verify exact legal wording with a lawyer before go-live.)*
- **Lock an account / facility:** Disable user & revoke all active sessions/refresh tokens in one admin action; force offboarding check.
- **Replace a leaked key:** Secrets Manager dual-key rotation → deploy/restart ECS tasks → invalidate old key → inspect audit logs for misuse during exposure window.
- **Restore data:** Promote/restore RDS point-in-time recovery (PITR) snapshot into isolated VPC → verify row counts & latest ledger entries → swap safely (keep forensics copy of corrupted state first).
- **Preserve evidence:** Do NOT delete logs or compromised containers; snapshot S3/CloudWatch evidence first.
