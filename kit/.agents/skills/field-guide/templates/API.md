# API: <name>

**Base address:** <address>  **Sign-in:** <how>  **Version rule:** <how changes are made>

## Rules for all
- Error form: `{ "code": "...", "message": "...", "requestId": "..." }`
- Lists: maximum <n>, order <field>, next page by <method>
- Limits: <n> requests in <time> for each <user or key>

## <METHOD> <path>
- **Does:** <one sentence>
- **Allowed for:** <role, and which records>
- **Input:**

| Field | Type | Needed | Rule |
|---|---|---|---|

- **Good answer:** <status and example>
- **Errors:**

| Status | Code | When |
|---|---|---|

- **Sent twice:** <what happens>
