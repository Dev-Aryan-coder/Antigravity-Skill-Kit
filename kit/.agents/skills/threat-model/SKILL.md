---
name: threat-model
description: Finds out how a system could be misused or attacked and plans the protection before and after building. Use for sign-in, money, private data, admin areas, uploads, public APIs, AI agents, or when the user asks about security design, threats or cybersecurity.
---

# Threat model

Defence only, for systems the user owns or is clearly allowed to test. Read `.agents/skills/check-app/references/security.md` and chapter 18 of the `field-guide` skill.

1. **What is worth protecting?** Data, money, accounts, reputation, availability. What is the harm for real people?
2. **Draw the flow:** people, screens, services, stores, outside parties. Mark every line where trust changes.
3. **At each line ask six things (STRIDE):** can someone pretend to be another, change data, deny what they did, see what is private, stop the service, or get more rights?
4. **Add misuse without hacking:** a jealous ex-partner, a dishonest employee, a bored student, fake accounts, someone who creates huge costs.
5. **Rate** each: likely (1 to 3) x harm (1 to 3). Start with 6 and 9.
6. **For each choose:** remove the feature or data, prevent, limit the damage, notice it, or accept it (the user decides, in writing).
7. **Turn every protection into a need** (N1, N2 ...) with a test: "Signed in as A, reading B's invoice returns 404 and is logged."
8. **Plan the bad day:** who notices, how to lock an account, replace a key, restore data, and tell people.

Save with the template `.agents/skills/field-guide/templates/THREAT-MODEL.md`. Tell the user in simple words the three most serious risks. Say that this does not replace a professional security test for money, health or large amounts of private data.
