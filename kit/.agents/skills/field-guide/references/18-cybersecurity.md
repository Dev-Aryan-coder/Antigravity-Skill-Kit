# 18. Cybersecurity

Security means that a system keeps working and keeps its promises, even when somebody tries to misuse it. This chapter is about defence. Every test in it is only for systems that you own, or that you have written permission to test. You do not need to know how to attack. You need to know what must be protected, where strangers can reach it, and how you will notice trouble.

## 1. The basic ideas

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Confidentiality | Only the right people can read it | List every kind of data we store, who may read it, and how each reader is checked on the server. |
| Integrity | Nobody can change it unnoticed | For money, roles and settings, record who changed what and when, and reject changes that skip the normal path. |
| Availability | It works when it is needed | Name what can stop this service, and add limits, backups and a way to continue in a reduced form. |
| Attack surface | Every place a stranger can touch | List every endpoint, form, upload, port, webhook, admin page and token of this project, and mark which are public. |
| Least privilege | Only the rights that are needed | Give each user, service and key the smallest set of rights that works, and show me that list. |
| Defence in depth | Several walls, not one | Assume one protection fails. Show which second protection stops the damage for each serious threat. |
| Secure by default | Safe without extra work | Make the safe setting the default. Anything risky must be switched on on purpose and be logged. |
| Fail closed | On an error, refuse | If a permission check, token check or policy service fails, deny the action and log it without private data. |
| Blast radius | How much breaks at once | If this key, server or account is stolen, what can the thief reach? Reduce it and show before and after. |
| Risk | How likely times how bad | Order the findings by likelihood and harm to real people, not by how interesting they are. |

## 2. Threat modelling

Threat modelling is thinking about misuse **before** building. One hour with a simple drawing often finds more than a scanner, because scanners do not understand your business.

1. Draw the parts and the data that moves between them.
2. Mark the **trust boundaries**: places where data comes from someone you do not control.
3. At each boundary, ask the six STRIDE questions.
4. For each real threat choose: remove it, reduce it, pass it to a specialist, or accept it with a name and a date.
5. Turn every decision into a requirement and a test.
6. Repeat when a new part, role, supplier or kind of data appears.

```
 Browser ==||==> API ----> Database
             |    |
             |    +=====||==> Payment provider
             |
   || = trust boundary: check everything that crosses it
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Spoofing | Pretending to be someone | For each entry point, say how we know who is calling, and what happens with a stolen or old token. |
| Tampering | Changing data | Show which values the client can change, and prove that the server recalculates price, owner, role and status. |
| Repudiation | "I did not do that" | Keep an audit record of sensitive actions with actor, time, target and result, which normal admins cannot edit. |
| Information disclosure | Leaking data | Check answers, errors, logs, caches, exports and backups for fields the reader should not see. |
| Denial of service | Making it unusable | Add size, time, rate and cost limits to every public action, and say what happens when each is reached. |
| Elevation of privilege | Getting more rights | Test every action as a guest, a normal user, another customer and an admin. Everything not allowed must fail. |
| Abuse case | A user story for a bad person | Write five abuse stories for this feature, such as endless free trials, and add a protection for each. |

**Large systems:** make one model for each service or team, plus one for the connections between them. Put the drawing in the repository, and review it when an interface changes. A model that nobody updates is false safety.

## 3. Identity and access

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Authentication | Who are you? | Use a well-tested identity library or provider. Do not write our own password or token system. |
| Authorisation | May you do this? | Check permission on the server for the action and for this exact record, in one shared place. |
| MFA | A second proof | Offer multi-factor sign-in, require it for admins, and design a safe recovery for a lost device. |
| Passkey | Sign-in key held by the device | Support passkeys through a maintained library, and keep a safe path for people without one. |
| SSO, OIDC, SAML | One company login for many apps | Let business customers use their own identity provider, and test sign-out, removed users and wrong tenants. |
| OAuth scopes | Limited rights given to an app | Ask only for the scopes we use, explain each to the user, and handle removal of access. |
| RBAC | Rights by role | Make a table of roles and actions. Deny everything that is not in the table. |
| ABAC, ReBAC | Rights by attributes or relations | Decide from facts such as department, owner or shared folder. Keep the rules in one tested policy. |
| Service identity | A login for programs | Give each service its own short-lived identity from the platform. Do not share one long-lived key. |
| Privileged access | Dangerous admin rights | Make admin rights temporary, approved, logged and separate from the daily account. |
| Offboarding | Removing people who leave | When an account is disabled, end sessions, tokens, keys and shared access. Prove it with a test. |

| Choose | When | Avoid when |
|---|---|---|
| Hosted identity provider | You need sign-in, MFA and company login quickly | Data rules or cost at your size do not allow it |
| Your framework's sign-in | One app with simple accounts | Many apps or business SSO are needed |
| Server session cookie | Classic web app, easy to end a session | Many different API clients |
| Short access token plus refresh | Phone apps, several APIs | You cannot store or cancel tokens safely |

## 4. Cryptography choices

Rule one: do not invent cryptography. Choose a known library, use its safe default, and look after the keys. Most failures are about keys and wrong use, not about broken mathematics.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Hash | A one-way fingerprint | Use a modern hash to detect changes. Never use a plain fast hash for passwords. |
| Password hash | A slow hash with salt | Store passwords with Argon2id from a maintained library, using the settings in the current OWASP guide. |
| Symmetric encryption | One key locks and unlocks | Use authenticated encryption from a standard library, with a new nonce each time as its documentation says. |
| Asymmetric keys | A public and a private key | Keep private keys in a key service. Share only public keys, and plan how to change them. |
| Digital signature | Proof of sender and content | Check the signature on the original bytes before reading a webhook, update or licence file. |
| TLS | A protected connection | Use HTTPS everywhere, also between services where the network is shared, and never turn off certificate checks. |
| Encryption at rest | Stored data is locked | Turn on storage encryption, and say which attacker it stops. It does not stop a stolen app login. |
| Field encryption | Lock only special columns | Encrypt the most sensitive fields in the app, with a separate key, and explain the effect on search. |
| Key rotation | Changing keys regularly | Support two active keys at once, so that we can rotate without downtime, and try it once. |
| Secret manager | A safe for keys | Read secrets from the platform's secret store at run time. Never from code, images or logs. |

## 5. Security by layer

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Application security | Safe code and logic | Review business logic for skipped steps, repeated requests, negative amounts and changed order of actions. |
| API security | Safe programs talking | Create an API inventory with owner, data, sign-in and limits. Report old or unknown endpoints. |
| Security headers | Browser safety instructions | Add suitable headers, including a content security policy, first in report mode, then enforced. |
| Cloud security | Safe rented services | Check identity rights, public storage, open network rules, encryption, logs and unused resources. |
| Shared responsibility | The host does a part, you do the rest | Make a table of what the cloud provider protects and what we must protect ourselves. |
| Container security | Safe packed programs | Use a small trusted base image, run as a normal user, scan it, and keep secrets out of all layers. |
| Kubernetes security | Safe container management | Limit service accounts, network traffic, privileges and admin access. Reject unsafe workloads automatically. |
| Network segmentation | Separate rooms | Place databases and admin tools in private networks, and allow only the connections in this list. |
| WAF | A filter before the web app | Use a web application firewall as an extra layer. Still fix the weakness in our code. |
| Endpoint security | Safe laptops and phones | Require disk encryption, updates, screen lock and malware protection on devices that reach live systems. |
| Mobile security | Safe phone apps | Assume the app can be opened and changed. Keep secrets and decisions on the server, tokens in secure storage. |
| AI security | Safe model features | Treat model input and output as untrusted. Limit its tools, data, steps and money, and ask a person before risky actions. |
| Physical and people | Doors, calls and tricks | Write a simple rule for urgent payment or password requests: check through a second known channel. |

**AI systems need special care.** Prompt injection means that text the model reads tries to give it new orders. OWASP lists it as the first risk for language model applications. A better prompt does not remove it. So protect what the model can **do**: separate rights for each user, only the needed tools, fixed output structure, and approval before sending, paying or deleting.

**Many customers in one system (multi-tenant):** put the customer ID from the verified session, not from the request, into every query, cache key, file path, search index, job and log. Add an automatic test where customer A asks for each resource of customer B.

## 6. Zero trust

Old idea: inside the office network is safe. New idea: being inside proves nothing. Check each request by identity, device, action and context, and give the smallest right for a short time.

1. List the most important data and services.
2. Give people and services strong identities.
3. Put access decisions close to the resource.
4. Divide the network, and encrypt traffic.
5. Record decisions, and look for unusual ones.
6. Move one service at a time. Zero trust is a direction, not a product that you buy.

## 7. Supply chain and the secure lifecycle

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Dependency risk | You run other people's code | Before adding a package, check name, maintainer, activity, licence and size. Say if 20 lines of our code are enough. |
| Lock file | Exact versions | Install from the lock file in automatic builds, and fail if it does not match. |
| SBOM | List of ingredients | Create a software bill of materials for each release, so that we can find an unsafe component quickly. |
| Provenance | Proof of where a build came from | Sign release files, and record which source and build job made them. |
| Build pipeline security | Protect the factory | Give build jobs few rights and short-lived keys. Pin outside actions, and do not give secrets to unknown changes. |
| SAST | Reads source code for weaknesses | Run static analysis on every change. Explain each finding and whether outside input can really reach it. |
| DAST | Tests the running app from outside | Run a dynamic scan only against our own test environment, signed in with test accounts. |
| SCA | Checks known problems in packages | Scan dependencies. Order the results by real reachability, and propose the smallest safe update. |
| Secret scanning | Looks for keys in code | Scan files and git history. Report only the place and type, never the value, then plan the replacement. |
| IaC scanning | Checks infrastructure files | Scan the infrastructure code for public access, wide rights and missing encryption before applying it. |

| Phase | Security work that belongs there |
|---|---|
| Idea | Kind of data, laws, abuse cases |
| Design | Threat model, roles, trust boundaries |
| Code | Safe libraries, review, secret scan |
| Test | Permission tests, SAST, SCA, DAST |
| Release | Signed build, settings check, way back |
| Operation | Logs, updates, access review, practice |
| End of life | Delete data, keys, addresses and accounts |

## 8. Authorised penetration tests

A penetration test is a controlled attempt by a person to find weaknesses. Without written permission it can be a crime, even with good intentions.

**Rules of engagement, agreed in writing before the start:**
1. Who owns the system, and who signs? Does the hosting provider also have rules?
2. Exact targets, and what is **not** included, such as other companies' services.
3. Dates, hours, test accounts and source addresses.
4. Forbidden actions: overload, real customer data, tricking staff, unless clearly agreed.
5. A contact who can stop the test at any time.
6. What happens when a critical problem or signs of a real attacker are found.
7. How evidence is stored, shared and deleted.
8. Report with impact, steps for the owner, fix, and a repeat test.

| Choose | When | Not enough for |
|---|---|---|
| Automatic scan | Every change, known mistakes | Business logic and permissions |
| Code review | Sensitive functions | Wrong live settings |
| Penetration test | Before a large launch, after big changes | Continuous safety all year |
| Bug bounty | You can already answer and fix reports fast | A young team without a process |

## 9. Logging, detection and incidents

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Security event | Something worth recording | Log sign-ins, denials, role changes, exports, key use and admin actions, without passwords or tokens. |
| Audit log | History that proves actions | Store audit records separately, append-only, with a defined time to keep and limited readers. |
| SIEM | Central place for security logs | Send events in one structure to a central system, with correct time and request ID. |
| Alert | A call for action | For each alert, write who gets it, why it matters and the first three steps. Remove alerts without action. |
| Baseline | What is normal | Describe normal use, then alert on unusual places, amounts, times and failed attempts. |
| EDR | Watches computers | Use endpoint detection on staff devices and servers, and test that an alert reaches a person. |
| Playbook | Written emergency steps | Write a one-page playbook for a leaked key, a stolen account and a data leak in our system. |
| Forensics | Finding out what happened | Keep evidence before cleaning. Save logs and copies, and note who did what at which time. |

**When something happens**
1. **Confirm** and choose one person who leads. Start a timeline.
2. **Contain:** block the account or key, isolate the machine. Do not delete evidence.
3. **Find the extent:** which data, which people, since when?
4. **Remove the cause,** not only the visible sign.
5. **Restore** from a known good state, and watch closely.
6. **Tell people:** legal and contract duties may have short deadlines. Ask a lawyer immediately.
7. **Learn** without blaming a person: what let it happen, and what would show it earlier?

## 10. Frameworks and privacy

Frameworks are checklists agreed by many experts. They help you not to forget. A certificate does not prove that no hole exists.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| OWASP Top 10 | Common web risk groups | Check our app against the current OWASP Top 10, and show evidence for each group. |
| OWASP ASVS | A detailed list to verify | Choose the suitable level of the current ASVS, and make a table: requirement, proof, gap. |
| NIST CSF 2.0 | Six functions: govern, identify, protect, detect, respond, recover | Sort our security work into the six functions, and show where we have nothing. |
| CIS Controls and Benchmarks | Practical steps and safe settings | Compare our servers and cloud with the matching CIS guide, and list only relevant gaps. |
| ISO 27001 | A management system for security | List the documents, owners and evidence we would need. An accredited auditor decides on certification. |
| SOC 2 | An auditor's report on controls | Prepare evidence for access, change, monitoring and suppliers. Do not claim a report we do not have. |
| Data minimisation | Collect less | For each personal field, give the purpose, legal basis to confirm, and deletion date. Remove unused fields. |
| Pseudonymous data | Names replaced by codes | Treat it as personal data if someone can link it back. Keep the key separate. |
| Privacy by design | Privacy from the first plan | Add export, correction, deletion and consent withdrawal to the design, including backups and suppliers. |

## 11. Typical failure cases

| What happened | Why | Fix |
|---|---|---|
| A customer saw another company's invoices | The query used the ID from the address | Take the customer from the session, and test A against B |
| A cloud key in a public repository was used in a short time | Long-lived key with wide rights | Replace the key at once, use short-lived identity and spending alerts |
| Private files were public | Storage opened "for testing" | Block public access for the whole account, and scan settings |
| Password reset kept old sessions alive | Only the password changed | End all sessions and tokens after a reset |
| A build tool was changed by its supplier | Versions were not pinned | Pin, review updates, limit rights of the build |
| Logs contained access tokens | Whole requests were logged | Remove sensitive fields before writing, limit access, replace tokens |
| Backups were locked together with live data | Same account could delete both | Separate account, protected copies, regular restore test |

## 12. Learn it legally

1. Networks, Linux, HTTP, one programming language and SQL.
2. How web apps, sign-in and databases work. Build a small app.
3. Common weaknesses and, above all, their fixes.
4. Logs, detection, cloud identity, incident practice.
5. Choose a direction: application, cloud, defence team, testing, risk and compliance, forensics.

Practise only in places made for it: PortSwigger Web Security Academy, OWASP Juice Shop or WebGoat on your own computer, Hack The Box, TryHackMe, picoCTF, OverTheWire. Read their rules. Never try what you learned on a school, company or public website without written permission.

## Common mistakes
- Hiding a button and calling it access control.
- Buying tools before knowing which data is important.
- Trusting the internal network, an admin or a partner without checks.
- Fixing hundreds of scanner results by number, not by real risk.
- Deleting a leaked key from the code without replacing it.
- Logging everything and reading nothing.
- Having backups and an emergency plan that nobody has tried.
- Believing that small projects are not attacked. Many attacks are automatic.

## Ready prompts

```text
Make a threat model for [project]. Draw the parts and trust boundaries as
text. For each boundary use STRIDE. Keep only threats that are possible here.
Table: threat, who could do it, harm, protection that exists (file:line),
missing protection, test. Do not change code yet.
```

```text
Check access control in [project]. Make a table of every endpoint and each
role. Write automatic tests in which user A tries to read, change and delete
the data of user B. Use only the local test copy. Show failing tests first,
then propose one shared fix.
```

```text
Review our supply chain and build: dependencies, lock file, build jobs, their
rights and secrets, base images, release files. Give the ten most useful
improvements, ordered by risk reduced for the effort. Show no secret values.
```

```text
Write a one-page incident playbook for [leaked key / stolen account / data
leak] in [system]. Include: first 15 minutes, who decides, how to contain it,
which evidence to save, who must be informed, how to recover, and how we
practise it. Mark legal questions for a lawyer.
```
