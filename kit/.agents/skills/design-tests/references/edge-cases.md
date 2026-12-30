# Edge cases by kind of work

Read only the sections that match. These are ideas, not a list to finish. Skip what cannot happen here.

## Text
- empty, only spaces, spaces at both ends, one character, exactly the maximum, one more than the maximum
- emoji, Hindi or Arabic, accents, quotes, `<script>`, `%`, `\`, line breaks
- upper and lower case: is `A@x.com` the same as `a@x.com`?
- very long text with no spaces (breaks layouts)

## Numbers and money
- 0, negative, 1, the limit, limit - 1, limit + 1, very large
- decimals: `0.1 + 0.2`, rounding, a split that does not divide evenly
- text instead of a number, `NaN`, a missing value
- division by zero, percentages above 100

## Lists
- empty, one, many, duplicates, already sorted, equal values
- first and last item, last page, a page after the last
- an item deleted while it is being shown

## Dates and time
- midnight, end of month, 29 February, end of year
- user and server in different time zones, clock changes
- exactly at the expiry time, one second before and after
- the clock of the computer is wrong

## Files
- missing, empty, damaged, half written, very large, wrong type with the right extension
- spaces, brackets and non-English letters in the path, Windows and Linux paths
- names that differ only in upper and lower case: the same file on Windows and usually on Mac, two files on Linux
- read-only, open in another program, disk full
- a name such as `../../secret` that leaves the folder

## Saved data
- first use with no data, old data from an earlier version
- the same record twice, a record that belongs to a deleted one
- stopped halfway: is everything saved, or nothing?
- two people or windows saving at the same time: are both changes kept? (both must read the old value before either one saves)

## API and network
- no internet, slow, timeout, 400, 401, 403, 404, 429, 500, empty reply, reply that is not JSON
- the request worked but the reply was lost, so the user sends it again
- replies arriving in a different order than the requests
- server sleeping or starting

## Sign-in and permission
- signed out, expired session, signed out in another tab
- user A opens the link or ID of user B
- a normal user calls an admin or paid action directly, without the button
- error messages that reveal whether an account exists

## Input that attacks
- SQL, HTML and shell characters in every field
- extra fields in a request, such as `"role": "admin"` or `"price": 0`
- secrets in logs, error messages, screenshots and exported files

## Screens
- 360, 768, 1024 and 1440 px, and 200% zoom
- loading, empty, error and full states
- double click, back button, refresh, two tabs, keyboard only
- very long names, a missing picture, light and dark mode

## AI features
- service down, slow, limit reached, empty or cut-off reply
- reply in the wrong format, with extra text around it, or simply wrong
- text inside a document that tries to give the AI instructions
- the same question gives different answers: check the rules, not the exact words
- what is sent out: no secrets or private data
- an AI decision never silently replaces a decision by the user

## Background work and events
- the same event arrives twice, late, or in the wrong order
- the program closes in the middle and starts again
- paused, then resumed: what happens to things from the pause?
- one bad item must not stop the others

## Payments
- pressed twice, failed, cancelled, paid but the page closed
- the price changed while the page was open
- refund, partial refund, wrong currency
- use only the provider's test mode
