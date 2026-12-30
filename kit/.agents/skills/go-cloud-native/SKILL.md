---
name: go-cloud-native
description: Plans and builds software for the cloud with containers, serverless or managed services, infrastructure as code, pipelines, monitoring and cost limits. Use when the user mentions cloud, AWS, Azure, Google Cloud, Docker, Kubernetes, serverless, CI/CD or scaling a live system.
---

# Go cloud native

Read chapters 10, 11 and 12 of the `field-guide` skill, and `.agents/skills/check-app/references/release.md`.

1. **Is it needed?** Compare: simple app hosting, one server, serverless, containers on a managed platform, Kubernetes. Take the first one that meets the needs. Kubernetes needs a team that can run it.
2. **Make the program ready:** settings from the environment, no important files on local disk, no memory needed between requests, logs to output, health address, clean stop, safe to start twice.
3. **Package it:** small image, fixed base version, not running as administrator, no secrets inside. Build once, and use the same package in test and live.
4. **Describe the infrastructure as code** in git. No changes by hand that nobody can repeat. Keep state files private.
5. **Rights:** a separate identity for each part with only what it needs. Short-lived access instead of saved keys. Database not reachable from the internet.
6. **Pipeline:** check -> test -> build -> scan -> test system -> the user's yes -> live -> check -> way back.
7. **See it:** logs, numbers and traces with one request ID. A few alerts that a person must act on.
8. **Cost:** calculate from current official prices with a link beside each price, set budgets, alerts and hard limits where they exist. A budget alert does not stop spending. Plan how everything is switched off.
9. **Disaster:** how much data may be lost, how long may it be down? Choose the backup from that, and restore once as a trial.

Never create, change or delete paid cloud things without a clear yes that names what and the expected cost. The user signs in and enters secrets.
