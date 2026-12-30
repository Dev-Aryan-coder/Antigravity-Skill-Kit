# 21. Business fields: what people forget

Every field has hidden rules. A shop is not only a product list, and a clinic app is not only a calendar. This chapter gives you, for each field, what must exist, what is dangerous, which data and connections matter, and one sentence for your AI. Use it before planning. Laws, medical, financial, tax, safety and employment questions differ by country and change, so a qualified local professional must check them.

## 1. How to learn a new field in one day

1. Talk to someone who does the work. Ask them to show a normal day **and** the worst day.
2. Collect the real papers, spreadsheets and messages they use. They are the hidden specification.
3. Write a word list. The same word can mean different things: "order", "case", "account".
4. Draw the life of the main thing, from created to finished, cancelled and corrected.
5. Ask what may never happen, who gets blamed, and who checks them.
6. Find the calendar: month end, exam time, harvest, holidays.
7. Ask which rule, authority, contract or standard applies, and who can confirm it.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Domain expert | A person who really does the work | Write 15 questions for a [job title] about normal days, exceptions, mistakes and seasons. |
| Ubiquitous language | One shared word list | Make a glossary with one meaning for each word, and use exactly these words in code and screens. |
| State machine | Allowed steps of a thing | Draw all states of [order], who may change each, and what cannot be undone. |
| Business rule | A rule of the field, not of code | List each rule with source, example, exception and the person who confirmed it. |
| Exception path | The unusual case | For every step, ask what happens if it is late, wrong, partial, cancelled or repeated. |
| Compliance | Following laws and standards | List possible legal topics as questions for a local expert. Do not present them as legal advice. |
| Source of truth | The one correct place | For each kind of data, name the system that wins when two systems disagree. |
| Segregation of duties | One person cannot do it all | The person who creates a [payment] must not approve it. Enforce this on the server and test it. |

## 2. Selling and money

### E-commerce
- **Must have:** variants, stock, basket, tax and delivery cost before payment, order states, returns, refunds, search, guest purchase, customer service view.
- **Dangerous:** selling the last item twice, price changes in an open basket, partial delivery, partial refund, discount stacking, fake orders, returns that never go back to stock.
- **Data:** copy product name, price and tax into the order. Keep stock as movements, not only as one number.
- **Connections:** payment, delivery, accounting, stock, marketplaces, email.
- **Large scale:** sale peaks, waiting room, reserved stock with an end time, search index later than database.

### Finance and payments
- **Must have:** double-entry ledger, exact amounts and currency, limits, approval, statement, daily comparison with the bank, corrections by a new entry.
- **Dangerous:** floating point money, repeated transfer, changed history, unclear pending state, fraud, wrong time of the exchange rate.
- **Data:** never edit a booked entry. Record who, why, when and the outside reference.
- **Connections:** banks, card provider, identity check, sanctions check, tax and audit.
- **Large scale:** strict order for each account, end-of-day closing, regulator reports. Licences and rules need an expert before building.

### Real estate
- **Must have:** object, unit, owner, tenant, status, map, visit times, documents, enquiries, contract dates.
- **Dangerous:** false or old listings, double booking of visits, unfair filtering of people, exact address of an occupied home, private documents.
- **Data:** area units, price kind (rent, total, deposit), history, picture rights.
- **Connections:** listing portals, maps, calendar, e-signature, payment, accounting.
- **Large scale:** the same object from many agents, so find duplicates and rank by freshness.

| Field | Say this in your prompt |
|---|---|
| E-commerce | Design the shop with safe stock reservation, server-side price, clear order states, partial refunds and returns. Show what happens when payment succeeds after the reservation ended. |
| Finance | Use an append-only double-entry ledger with whole minor units. Every retry must be safe. Add daily reconciliation, approval by a second person and a list of legal questions. |
| Real estate | Model property, unit, listing, enquiry, visit and contract separately. Hide exact private addresses, expire old listings and log changes of price and status. |

## 3. People and care

### Health
- **Must have:** correct patient, consent, role and reason for access, history of changes, allergies and units shown clearly, emergency information, offline plan.
- **Dangerous:** mixed-up patients, wrong unit or dose, alarm that nobody sees, advice that sounds like a diagnosis, data in notifications.
- **Data:** never overwrite a medical note. Correct it with a new version. Use recognised codes and exchange standards where needed.
- **Connections:** patient record, laboratory, appointments, devices, insurance.
- **Warning:** the software may count as a medical device. A doctor and a regulatory expert must be involved early.

### Education
- **Must have:** school, course, class, role, term, enrolment, task, submission, grade, feedback, parent access where allowed.
- **Dangerous:** children's data, grades visible to others, lost submission near the deadline, cheating claims made only by AI, unfair access for people with a disability.
- **Data:** time of submission from the server, versions, extra time, attendance by session.
- **Connections:** school directory, learning system, video meeting, calendar, e-books.
- **Large scale:** everybody starts the exam at the same minute. Save answers locally and on the server often.

### Human resources and hiring
- **Must have:** person, position, manager over time, contract, leave, approval, document expiry, joining and leaving steps.
- **Dangerous:** salary visible to the wrong manager, unfair automatic selection, data kept too long, access after leaving, wrong leave in part-time work.
- **Data:** use effective dates, because a new salary starts on a day and the old one remains history.
- **Connections:** payroll, identity, calendar, time clock, recruitment sites.
- **Large scale:** many countries, calendars and labour rules. Keep local rules separate and dated.

### Social networks and communities
- **Must have:** report, block, mute, privacy choice, moderation queue, appeal, account deletion, protection for young people.
- **Dangerous:** harassment, illegal content, spam, fake accounts, private location, a harmful ranking goal.
- **Data:** visibility rule for each post, edit history, report evidence, deletion also in search and copies.
- **Connections:** media storage, notifications, moderation tools, identity check.
- **Large scale:** one famous person has millions of followers. Do not write every post into every list at once.

| Field | Say this in your prompt |
|---|---|
| Health | Treat this as safety-critical. Show patient identity and units at each step, keep an access and change log, never give a diagnosis, and list points for a clinician and regulatory expert. |
| Education | Protect student data by class and role. Save exam answers every few seconds, handle connection loss and extra time, and let a teacher make every final decision. |
| HR | Store salary, manager and contract with start and end dates. Give access by relationship and purpose. AI may sort documents, but may not decide about people. |
| Social | Build block, report, moderation and appeal before public posting. Apply visibility in feeds, search, notifications, exports and caches, and test it with blocked users. |

## 4. Moving, booking and food

### Logistics and delivery
- **Must have:** shipment, parcel, stop, driver, vehicle, route, scan, proof of delivery, failed delivery, return, live status.
- **Dangerous:** no network in a cellar, wrong address, time windows, two scans, driver safety, following a person outside work.
- **Data:** events with device time and server time. The status is calculated from events.
- **Connections:** maps, carriers, warehouse, customs, scanner, customer messages.
- **Large scale:** route planning is a hard calculation. Use a known solver, a time limit and manual changes.

### Travel and booking
- **Must have:** availability, short hold, confirmation, change, cancellation rules, time zones, several travellers, voucher.
- **Dangerous:** double booking, price changed during checkout, daylight saving, one part of a trip confirmed and another failed, wrong name.
- **Data:** save the exact rules and price shown at booking. Store local time together with its zone.
- **Connections:** hotel or flight suppliers, channel manager, payment, maps, email.
- **Large scale:** suppliers are slow or wrong. Search from a cache, but confirm live before payment.

### Restaurants and food
- **Must have:** menu by time, options, allergens, kitchen screen, table, order state, sold out, split bill, tips, opening hours.
- **Dangerous:** wrong allergen, order accepted when closed, lost printer connection, price option with a wrong sign, food waiting too long.
- **Data:** the menu version used by each order. Recipe and stock units need clear conversion.
- **Connections:** cash system, kitchen printer, delivery platforms, payment, accounting.
- **Large scale:** many branches with own prices and stock. A branch must still work without internet.

### Events and tickets
- **Must have:** event, session, seat or amount, hold, ticket, check-in, refund, transfer, waiting list, changed date.
- **Dangerous:** a rush at the sale start, copied tickets, no network at the door, crowd limits, cancelled event.
- **Data:** a ticket is not only a QR picture. The server needs its state and history.
- **Connections:** payment, seat map, scanner, email, calendar, access control.
- **Large scale:** fair queue, limits for each buyer, offline check-in with later comparison.

| Field | Say this in your prompt |
|---|---|
| Logistics | Design an offline-first driver app. Store scans as events, accept repeated and late events, show conflicts to a dispatcher, and collect location only during work with clear notice. |
| Travel | Build search, hold, confirm and cancel as separate states. Recheck price and availability before payment, and give a recovery path when only one part of the trip is confirmed. |
| Food | Make allergens required and visible, version the menu, stop orders after closing or when sold out, and keep the kitchen working during an internet failure. |
| Events | Sell a limited number of tickets without overselling. Use timed holds, a fair waiting queue, protected ticket codes and offline check-in. Test 10,000 people at the same start. |

## 5. Companies, state and law

### SaaS for businesses
- **Must have:** organisation, members, invitations, roles, billing, limits, audit log, export, API, company sign-in, support access with permission.
- **Dangerous:** data of another customer, the last admin leaves, downgrade above the new limit, invitation to the wrong organisation, special code for one customer.
- **Data:** tenant ID everywhere: row, file, cache, job, search and log.
- **Connections:** identity provider, billing, webhooks, CRM, data warehouse.
- **Large scale:** one very large customer slows all others. Add fair limits, separate queues and perhaps separate storage.

### Government and non-profit
- **Must have:** access for everyone, simple language, several languages, paper or phone alternative, clear reason for a decision, appeal, records.
- **Dangerous:** excluding people without a smartphone, automatic refusal, unclear consent, changed rules during a request, political misuse.
- **Data:** the rule version used for each decision. Keep only as long as allowed. Open data must not reveal people.
- **Connections:** registers, identity, payment, letters, archive.
- **For non-profits:** purpose of a donation, receipts, volunteers, and safe data about vulnerable people.
- **Large scale:** long life, public buying rules, open standards and an exit from suppliers.

### Legal work
- **Must have:** client, matter, party, conflict check, deadline, document version, time record, permission wall, retention and legal hold.
- **Dangerous:** missed deadline, invented source from AI, wrong recipient, secret comments in an exported file, deletion during a dispute.
- **Data:** original file unchanged, version, author, time and source of each quote.
- **Connections:** court systems, e-signature, email, calendar, accounting.
- **Warning:** calculated deadlines need checking by a lawyer. AI text is a draft with verified sources.

| Field | Say this in your prompt |
|---|---|
| SaaS / B2B | Design multi-tenancy first. Take the tenant from the verified session, protect it in database, files, cache, search and jobs, and write tests for cross-customer access, last admin and downgrade. |
| Government, non-profit | Make every step usable with keyboard, screen reader, old phone and simple language. Save the rule version and reason for each decision, and offer a human contact and an appeal. |
| Legal | Keep originals and versions, check conflicts before opening a matter, separate confidential teams, and require a source link for every AI statement. Mark deadlines as needing lawyer review. |

## 6. Machines, land, media and play

### Manufacturing and connected devices
- **Must have:** device identity, order, batch or serial number, material, quality check, stop reason, maintenance, alarm, local control.
- **Dangerous:** remote command moves a machine near a person, wrong sensor, old software, factory network open to the internet, time differences.
- **Data:** measurement with unit, device time, quality mark. Trace each finished part back to its material.
- **Connections:** machine controllers, stock and planning systems, sensors, dashboards.
- **Large scale:** collect near the machine and continue without the cloud. Safety functions stay in certified local systems.

### Agriculture
- **Must have:** farm, field with border, crop, season, work, weather, material used, harvest, animal or batch, offline use.
- **Dangerous:** no network, bright sun and gloves, wrong area unit, wrong treatment, weather for the wrong place, advice given as certain.
- **Data:** place, season and method of measuring. A field's border can change each year.
- **Connections:** weather, satellite pictures, sensors, machines, market prices, official reports.
- **Large scale:** poor devices and languages matter more than advanced graphics. An agronomist checks advice.

### Media and publishing
- **Must have:** draft, review, publish time, correction, author, rights, tags, captions, search, archive, paid access.
- **Dangerous:** publishing too early, no right to use a picture, deepfake, leaked preview link, paid text visible in page code, defamation.
- **Data:** original and created sizes, licence with country and end date, version history.
- **Connections:** storage, video processing, content network, advertising, newsletters, search.
- **Large scale:** breaking news creates peaks. Serve from cache and make urgent corrections clear it quickly.

### Games
- **Must have:** tutorial, saving, settings, pause, controls, access options, matching, reconnect, reports, fair purchases.
- **Dangerous:** cheating when the device decides the result, lost progress, toxic chat, spending by children, one update that splits players.
- **Data:** the server owns money, items and rankings. Keep a history of item changes.
- **Connections:** platform accounts, stores, voice, crash reports, analytics.
- **Large scale:** servers by region, version matching, season start peaks, economy simulation before release.

| Field | Say this in your prompt |
|---|---|
| Manufacturing, IoT | Separate monitoring from control. Keep safety local, sign device updates, buffer data offline, record units and data quality, and require an authorised person for each remote command. |
| Agriculture | Build for offline use, old phones, sunlight and local languages. Store field borders by season, show the source and age of weather data, and mark advice as needing an expert. |
| Media | Create an editing flow with rights, review, scheduled publishing, visible corrections and fast cache clearing. Protect previews and paid content on the server. |
| Gaming | Let the server decide results, items and rankings. Add reconnect, saved progress, reporting and spending limits, and test with slow, lost and changed network messages. |

## 7. Decide what to build and what to buy

| Choose | When | Avoid when |
|---|---|---|
| Existing product | Your process is common | It cannot export data or meet a must-have rule |
| Existing product plus small extension | One part makes you special | The extension changes its inner logic |
| Own system | The process is your advantage | You only dislike the other product's design |
| Certified specialist | Payment, identity, medical, payroll, safety | The supplier cannot show proof or an exit |
| Manual work first | Few cases, rules still unclear | Mistakes can harm people |

## 8. Questions that work in every field

| Topic | Question |
|---|---|
| Correction | How is a mistake corrected without hiding history? |
| Time | From when is a rule, price or role valid? |
| Partial | What if only a part is delivered, paid or approved? |
| Responsibility | Who may decide, and who checks? |
| Season | When is ten times more work normal? |
| Offline | How does work continue without the system? |
| Exit | How does a customer, employee or supplier leave? |
| Proof | What will an auditor, customer or judge ask to see? |
| Harm | Who is hurt if this is wrong, and can it be undone? |

## 9. Typical failure cases

| Field | What happened | Fix |
|---|---|---|
| Shop | Refund returned the full amount after a discount | Save the discount for each item, and calculate from the order copy |
| Finance | A timeout caused a second transfer | One key for each transfer, ask the bank for status before repeating |
| Health | Two patients with the same name were mixed up | Second identifier, clear warning, confirm before a change |
| School | Server stopped at the exam start | Load test, local saving, different start times, paper plan |
| Travel | Guest arrived one day late | Store local date and zone, test night and clock changes |
| SaaS | A former employee still had access | One offboarding flow for sessions, keys and shares |
| Factory | A sensor sent zero after breaking | Separate "zero" from "no valid value", alarm for silence |
| Media | A corrected article remained wrong in caches | Clear by article ID, and check from several places |

## Common mistakes
- Building from the wish list of the manager without watching the workers.
- Using one word for several different things.
- Changing history instead of adding a correction.
- Planning only the normal day.
- Giving AI the final decision about a person's health, money, job, grade or rights.
- Asking the legal expert one week before release.
- Copying a competitor's screen without its hidden processes.
- Forgetting import, training, support and the move away from the old system.

## Ready prompts

```text
I want to build [product] for [field] in [country]. Act as a careful business
analyst. List users, main journey, states, exceptions, seasons, must-never
rules, data, connections and legal topics for an expert. Mark every guess.
Then give me the 12 most important questions for a person who does this work.
```

```text
Here is how the work is done today: [notes, forms, spreadsheet columns]. Draw
the process with states. Find missing steps, double work, unclear words and
exceptions. Propose the smallest useful first version and what should stay
manual for now.
```

```text
Attack this [field] plan as an experienced worker, an auditor, a support agent
and a dishonest user. Give each one's five strongest problems with a real
situation. Join duplicates, order by harm, and add requirements and tests.
```

```text
Compare buying, extending and building for [process]. Use official product
pages for facts and dates. Compare must-have rules, data export, cost over
three years, risk, time and exit. Say what you could not confirm.
```
