# Ready parts: messages, files, search, background work
The names are starting points, not a fixed list. Check maintenance, licence, price and the current way of use before choosing.

## Email
Sending: Resend, Postmark, Amazon SES, Brevo, SendGrid. Library for normal mail servers: Nodemailer, or the one of the framework. Layout: React Email, MJML.
**Traps:** own domain with SPF, DKIM and DMARC, or it lands in spam. Send in a background job. Handle returned mail. Unsubscribe link for advertising. In tests catch all mail with Mailpit, so that no real person gets one. Names from users can contain harmful text.

## Push, SMS and chat apps
Push: Firebase Cloud Messaging, Apple through it or directly, Web Push for browsers. SMS: Twilio, Vonage, MSG91 in India. Discord, Telegram, Slack, WhatsApp: only their official interfaces.
**Traps:** SMS cost money and are misused by robots, so set a limit per number, country and day. Push addresses expire. Ask for permission at a sensible moment. No private content on a locked screen.

## Uploads and files
Storage: Amazon S3, Cloudflare R2, Supabase Storage, or MinIO-like own storage. Large files go directly from the browser to the storage with a short-lived signed address. Upload parts: Uppy, tus. Pictures: sharp, Pillow, or an image service.
**Traps:** check the real content, not only the ending. Limit size and number. Own file name, never the user's. Do not serve foreign HTML or SVG from your main address. Private files need a permission check for every download. Remove location data from photos. Clean up files that belong to nothing.

## Search
Up to some 100,000 rows: text search of PostgreSQL. With typing errors, filters and speed: Meilisearch, Typesense. Very large or logs: OpenSearch, Elasticsearch. By meaning: pgvector together with normal search.
**Traps:** results must respect permissions. Deleted things must disappear from search too. Show something helpful for "nothing found". Test in the user's language.

## Background work
Same database, simple: pg-boss, Graphile Worker, Django Tasks, Laravel queue on the database, Solid Queue. With Redis: BullMQ, Celery, Dramatiq, Sidekiq. Java: JobRunr, Quartz. .NET: Hangfire, Quartz.NET. Long processes with many steps: Temporal, Inngest.
**Traps:** every job can run twice. Limit repeats, and keep failed ones visible. Pass the id, not the whole record. Time plans run in a time zone. With several servers it must run only once.

## Live updates
One direction: server-sent events. Both directions: WebSocket, Socket.IO, SignalR, Phoenix Channels. As a service: Ably, Pusher. Writing together: Yjs, Automerge.
**Traps:** after a break load the missed things again. Check permission per room, also later. Several servers need a shared messenger. Asking every 30 seconds is often enough and much simpler.

## PDF, Excel, Word
See the `make-documents` skill.

## Texts for several languages
i18next, next-intl, Vue I18n, FormatJS, gettext, or the tools of the platform. Numbers, money and dates with the built-in `Intl`.
**Traps:** never put sentences together from pieces. Plural rules differ. Text can become 40% longer. Writing from right to left. Missing translation shows a fallback, not a key. Test one long and one right-to-left language early.

## AI functions
See `build-ai-feature`.
