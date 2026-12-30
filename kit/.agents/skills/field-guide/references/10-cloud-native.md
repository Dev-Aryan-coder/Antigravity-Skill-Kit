# 10. Cloud and cloud native

The cloud means renting computers, storage and ready services instead of buying them. "Cloud native" means building software that expects machines to come and go, so it can be copied, replaced and grown automatically. This chapter gives you the words, the choices and the sentences to use. The most important advice comes first: use the least cloud that meets your needs, because every extra service must be paid for, secured and understood.

## Choose how much the provider does for you

| Model | You manage | Provider manages | Choose when | Avoid when |
|---|---|---|---|---|
| Own server | Everything | Nothing | Law, special hardware, steady huge load | Small team |
| IaaS (virtual machine) | System, updates, app | Hardware, network | Special software, full control | Nobody can patch servers |
| CaaS (containers) | Image, app | Machines, starting, scaling | Most web apps and APIs | Very special drivers |
| PaaS (app platform) | Code, settings | Nearly all | Small team, fast start | Unusual network needs |
| FaaS (functions) | Small functions | All, scales to zero | Events, uneven traffic | Long work, constant load |
| SaaS (ready product) | Only your data | The product | Email, sign-in, payments | It is your main value |

**The single server question.** One good server with a reverse proxy, your app, a database and tested backups serves many real products. It is easy to understand and has a predictable bill.

| Stay with one server when | Move on when |
|---|---|
| A short stop for updates is acceptable | A stop costs real money or safety |
| One machine has enough power with room left | Measured load comes near its limit |
| One or two people run it | Several teams release independently |
| Restoring from backup in hours is fine | Recovery must take minutes |

A good middle step: app on a container platform, database as a managed service. This removes the two hardest jobs without a cluster.

## Containers and images

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Container | The app with everything it needs, isolated from others | "Package the app as a container that runs the same on a laptop, in tests and live." |
| Image | The unchangeable template from which containers start | "Build one image, tag it with the commit ID, and never change a published tag." |
| Multi-stage build | Build tools stay out of the final image | "Use a multi-stage build so the final image contains only the runtime and the app." |
| Base image | The system layer you build on | "Use a small, maintained official base image, pinned by digest, and plan regular updates." |
| Non-root user | The app has few rights inside | "Run as a non-root user with a read-only file system, and write only to named temporary paths." |
| Layer cache | Unchanged steps are reused | "Copy the lock file and install packages before copying the source, so builds stay fast." |
| Registry | A store for images | "Keep images in a private registry, scan them, and delete old ones by a written rule." |
| Health probes | Questions the platform asks the app | "Add a liveness check without outside calls, and a readiness check that is false until the app can serve." |
| Graceful shutdown | Finish work before stopping | "On the stop signal, refuse new work, finish running requests within the time limit, then close connections." |
| Resource limits | The most memory and CPU allowed | "Measure memory and CPU under load, then set requests and limits from the numbers." |

**Typical failure: healthy app, endless restarts.** The liveness check asked the database. The database became slow, so the platform restarted every app copy, and all of them reconnected at once and made the database slower. *Fix:* liveness checks only the process itself. Readiness may check what the app needs, with care.

## Orchestration and Kubernetes

An orchestrator keeps the wanted number of containers running, replaces broken ones and connects them. Kubernetes is the best known. It is powerful, and it is a job to run.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Desired state | You describe the goal, the system works towards it | "Describe everything as files in git. Do not change the cluster by hand." |
| Pod | One or more containers that live together | "One main process for each pod. Add a sidecar only with a written reason." |
| Deployment | Keeps copies running and updates them | "Run at least 2 replicas on different machines, and update without stopping service." |
| Service and Ingress/Gateway | A stable inside address, and the door from outside | "Expose only the public entry. Everything else stays inside the cluster." |
| Namespace | A named area for a team or environment | "Use one namespace for each app and environment, with quotas and its own permissions." |
| Autoscaling | More copies when load grows | "Scale on the signal that shows waiting work, such as queue length, with a minimum and maximum." |
| Disruption budget | How many copies may be away at once | "Add a disruption budget so machine updates never remove all copies." |
| Network policy | Who may talk to whom | "Deny traffic by default, then allow only the needed connections." |
| Operator | A program that runs complex software in the cluster | "Prefer a managed database. If we use an operator, explain backup, restore and upgrade first." |
| Helm / Kustomize | Reusable or layered configuration | "Keep one base and small differences for each environment. Show the final rendered files for review." |

| Use Kubernetes when | Use something simpler when |
|---|---|
| Many services, many teams, one common platform | One to five services |
| Someone's job is to run it | Nobody has time to learn upgrades |
| You need several clouds or your own data centre | A managed container service is enough |
| Special scheduling, such as GPU jobs | The reason is only that it looks modern |

## Serverless, edge and events

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Function | Code that runs only for an event | "Write each function for one event, safe to run twice, with no needed state in memory." |
| Cold start | Extra wait when nothing was running | "Measure the cold start. Keep packages small, and tell me if the user will notice it." |
| Concurrency limit | How many copies may run at once | "Set a concurrency limit so functions cannot open more connections than the database allows." |
| Connection pooler | Shares few database connections among many copies | "Put a connection pooler between the functions and the database, and explain its transaction limits." |
| Edge | Code or files near the user | "Serve static files from the edge. Run code there only when it does not need a far-away database." |
| CDN | Copies of files around the world | "Cache public files with a content hash in the name. Never cache private answers publicly." |
| Event bus | A place where services announce facts | "Publish 'order paid' as a versioned event. Receivers must accept repeats and any order." |
| Scale to zero | Pay nothing while unused | "Use scale to zero for test systems and rare jobs, and note the first-request delay." |

**Typical failure: functions killed the database.** A campaign started thousands of functions, each with its own connection. The database refused everyone, including the paying checkout. *Fix:* concurrency limit, connection pooler, a queue for work that can wait, and a separate limit for the checkout.

**Typical failure: the endless function.** A function saved a resized picture into the same bucket that triggered it, so it triggered itself. *Fix:* separate input and output buckets, a loop check, a concurrency limit and a cost alert.

## Twelve-factor ideas, in practice

The twelve-factor method is a known checklist for apps that move easily between machines. You can paste this short version:

1. One repository or folder for each app, many deployments.
2. All dependencies declared and locked.
3. Settings from the environment, not in code.
4. Databases and queues are replaceable resources, reached by an address.
5. Build, release and run are separate steps.
6. Processes keep nothing important in memory or on local disk.
7. The app offers its service on a port.
8. Grow by adding processes.
9. Start fast, stop cleanly.
10. Development and live are as similar as possible.
11. Logs go to standard output as a stream.
12. Admin tasks run as one-time jobs with the same code.

**Modern additions:** design the API contract first, collect telemetry from day one, and give every process an identity instead of a shared password.

## Infrastructure as code

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Infrastructure as code | Servers and networks described in files | "Create all infrastructure as code. Nothing important may exist only because someone clicked it." |
| Plan / preview | Shows changes before doing them | "Show me the plan, and explain every replace and delete in simple words before applying." |
| State file | The tool's memory of what exists | "Store state remotely, encrypted, with locking. It can contain secrets, so limit who reads it." |
| Module | A reusable piece | "Make a module only after we need the same thing twice." |
| Drift | Reality differs from the files | "Check for drift on a schedule and report it. Do not repair it automatically." |
| Policy as code | Automatic rules for infrastructure | "Fail the check for public storage, open admin ports, or missing encryption and owner tags." |
| Deletion protection | A lock against accidents | "Turn on deletion protection for databases, storage and keys, and keep them in a separate stack." |

**Method: bring a hand-made system under control**
1. List what exists and who uses it. 2. Import one unimportant resource. 3. Reach an empty plan (no difference). 4. Continue group by group, data last. 5. Remove permission to change things by hand, with an emergency exception that is recorded.

## Networking, identity and secrets

```
 Internet -> DNS -> CDN/WAF -> Load balancer      public subnet
                                   |
                              App containers      private subnet
                               |         |
                          Database     Queue      private, no internet
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| VPC / virtual network | Your private network in the cloud | "Put app and database in private subnets. Only the load balancer is public." |
| Subnet and zone | A part of the network in one data centre area | "Spread copies over at least two zones and check that the database does the same." |
| Security group / firewall | Allowed connections | "Allow only named sources and ports. No admin port may be open to the internet." |
| Egress | Traffic that leaves | "Limit outgoing traffic to needed services, and show me what it costs." |
| Private endpoint | Reach a cloud service without the internet | "Use private endpoints for storage and database when data is sensitive or traffic is large." |
| WAF | A filter for typical web attacks | "Add a WAF as an extra layer. It does not replace checks in the code." |
| IAM | Who may do what in the cloud | "Give each service its own identity with only the actions and resources it uses." |
| Workload identity | Short-lived access without stored keys | "Use workload identity or OIDC for apps and pipelines. Do not create long-lived access keys." |
| Break-glass account | An emergency way in | "Create one protected emergency account, test it, and alert everyone when it is used." |
| Secret manager | A safe for passwords | "Read secrets from the secret manager at run time, and describe how to rotate each without a stop." |
| KMS | A service that keeps encryption keys | "Encrypt with managed keys, separate the key admin from the data reader, and log key use." |

**Account structure for larger organisations:** separate accounts, subscriptions or projects for live, test, security logs and shared network. A mistake in one then cannot destroy the others.

## Storage and data services

| Type | Good for | Not good for |
|---|---|---|
| Object storage | Pictures, backups, data files, static sites | Small constant changes inside a file |
| Block storage | A disk for one machine, databases | Sharing between many machines |
| File storage | Several machines share folders | Very high request numbers |
| Local temporary disk | Scratch files, cache | Anything you cannot lose |
| Archive class | Rarely read, long kept | Fast restore. Check retrieval time and fees |

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Storage class / tier | Cheaper storage for rarely used data | "Suggest lifecycle rules by age, including retrieval cost, minimum storage time and restore time." |
| Versioning | Old copies stay after a change | "Turn on versioning for important buckets, and limit how long old versions stay." |
| Object lock | Nobody can delete until a date | "Keep one backup copy that even an administrator cannot delete early." |
| Signed URL | A link that works for a short time | "Upload and download large files directly with short-lived signed URLs after a permission check." |
| Managed service | The provider runs the software | "Prefer a managed database. List what remains our job: schema, indexes, access, restore tests." |
| Lock-in | Leaving becomes hard | "Name what would be hard to move, the exit cost, and whether the benefit is worth it." |

## The same thing in three clouds

Names and features change, so check the official pages. "Similar" does not mean identical: limits, consistency and prices differ.

| Need | AWS | Azure | Google Cloud |
|---|---|---|---|
| Virtual machine | EC2 | Virtual Machines | Compute Engine |
| Simple containers | ECS with Fargate | Container Apps | Cloud Run |
| Kubernetes | EKS | AKS | GKE |
| Functions | Lambda | Functions | Cloud Run functions |
| Object storage | S3 | Blob Storage | Cloud Storage |
| Relational database | RDS, Aurora | Azure SQL, Database for PostgreSQL | Cloud SQL, AlloyDB, Spanner |
| Key-value / document | DynamoDB | Cosmos DB | Firestore, Bigtable |
| Cache | ElastiCache | Managed Redis | Memorystore |
| Queue | SQS | Service Bus, Queue Storage | Cloud Tasks, Pub/Sub |
| Event stream | Kinesis, MSK | Event Hubs | Pub/Sub, managed Kafka |
| Data warehouse | Redshift, Athena | Fabric, Synapse | BigQuery |
| CDN | CloudFront | Front Door | Cloud CDN |
| Identity | IAM | Entra ID, RBAC | Cloud IAM |
| Secrets | Secrets Manager | Key Vault | Secret Manager |
| Monitoring | CloudWatch | Monitor | Cloud Observability |
| AI models | Bedrock, SageMaker AI | Microsoft Foundry | Gemini platform (was Vertex AI) |

## Several zones, regions and clouds

| Design | Protects against | Price you pay | Choose when |
|---|---|---|---|
| One zone | Machine failure only | Lowest | Tests, internal tools |
| Several zones | Loss of one data centre area | Some extra cost | Normal for live systems |
| Backup in another region | Loss of a region, slow return | Storage, practice | Most businesses |
| Warm standby region | Loss of a region, faster return | A small second system | Costly downtime |
| Active in several regions | Loss of a region, far users | Conflicts, much complexity | Global product, expert team |
| Several clouds | Provider or contract risk | Double knowledge | A legal or business demand |

Say: *"Use several zones now. For a region failure, describe backup and restore with a target time. Do not build active-active until we can explain how two regions change the same record."*

Data location is also a legal question. Backups, logs, support access and AI services count too, not only the main database.

## Cost control (FinOps)

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Unit cost | Cost for one customer or order | "Estimate cost per active user at today's size, 10 times and 100 times. Show the formula." |
| Tags | Labels that show who pays | "Tag every resource with owner, app, environment and end date. Refuse untagged ones." |
| Budget alert | A warning about spending | "Set alerts at several levels. Tell me clearly whether they stop spending or only warn." |
| Rightsizing | Machines that fit the real need | "Compare two weeks of real use with the size we pay for, and suggest safe reductions." |
| Commitment | Lower price for a promise of use | "Suggest commitments only for the steady part, after we have measured it." |
| Spot / preemptible | Cheap machines that may vanish | "Use spot machines only for jobs that save progress and can restart." |
| Hidden costs | The parts people forget | "Include traffic out, traffic between zones, NAT, logs, idle disks, snapshots and support." |

**Typical failure: the log bill.** Debug logging was turned on for one bug and stayed on. Storing logs cost more than the servers. *Fix:* log level by setting, sampling for normal requests, short storage time, and an alert on daily volume.

**Worked cost habit.** For each design write: `requests x cost per request + stored GB x price + traffic GB x price + always-on parts`. Take the prices from the official calculator on the day you decide.

## Common mistakes

- Kubernetes for one small app. The team runs the cluster instead of building the product.
- Splitting into many services before the business parts are clear.
- Files stored on a container's local disk, which disappear at the next start.
- One administrator identity used by all services.
- The database is public "only for a moment".
- Backups in the same account with the same administrator, so one stolen key deletes both.
- Autoscaling the app while the database is the real limit.
- No maximum on scaling, so an attack becomes a bill.
- Copying a big company's design without its traffic or its team.
- Believing the provider secures everything. It secures its part. Settings, access, code and data stay your job.

## Ready prompts

```text
Choose the simplest hosting for [project]. Users now: [number], in one year: [number].
Team: [people and skills]. Budget: [amount]. A stop of [time] is acceptable.
Data may be stored in: [countries].
Compare one server, an app platform, managed containers and Kubernetes in a table:
fit, monthly cost from today's official prices, work for us, risk, how to leave later.
Recommend one, and name the measured signal that tells us to move up.
```

```text
Design the cloud architecture for [project] on [provider or "you choose"].
Show a diagram, network zones, identity for each part, where data and secrets live,
backup and restore, scaling limits, and what happens when each part fails.
Everything as infrastructure as code. Show the plan and wait for my yes before applying.
```

```text
Put [app] into containers for development and live use.
Small final image, non-root, locked packages, health checks, clean shutdown,
settings from the environment and no secrets in the image or its history.
Prove it: build it, start it, stop it during a request, and show image size and scan result.
```

```text
Review our cloud setup in [folder or description] for security, reliability and cost.
Check public access, wide permissions, long-lived keys, one-zone parts, missing limits,
untested backups and waste. Sort by harm. Change nothing. Mark what you could not see.
```
