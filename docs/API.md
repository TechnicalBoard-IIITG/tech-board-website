# Server API

The [backend guide](BACKEND.md) explains how these fit together.

These routes exist only in the server build (`pnpm dev:server` or `pnpm build:server`). Errors return `{ "error": "…" }` with a message that can be shown as is. Writes from another website get 403.

| Route | Who | What it does |
| --- | --- | --- |
| `POST /api/session` | Anyone | Signs in with JSON `{ password }`. Ten wrong tries pause that address for 15 minutes. |
| `DELETE /api/session` | Anyone | Signs out. |
| `GET /api/content` | Anyone | Returns the published content and its version. `?version=n` needs a session. |
| `PUT /api/content` | Editor | Saves `{ content, version }`. Returns 409 when someone else saved first and 422 with `errors` by field. |
| `POST /api/registrations` | Student | Registers for an event. |
| `DELETE /api/registrations` | Editor | Removes `{ event, email }`, or a whole list with `{ event, all: true }`. |
| `POST /api/messages` | Anyone | Sends a message to the board. |
| `PUT /api/messages` | Editor | Marks one handled or new, with `{ id, handled }`. |
| `DELETE /api/messages` | Editor | Deletes `{ id }`. |
| `GET /api/google` | Anyone | Starts Google sign-in for a student. `?from=` is the page to come back to: `home`, a board page, or `register` for the form on `/events`. |
| `GET /api/google/callback` | Google | Finishes it, then goes to that page, or the form on `/writeups`. `?signin=` there says what went wrong. |
| `DELETE /api/google` | Student | Signs the student out. |
| `POST /api/writeups` | Student | Sends a write-up for an editor to read. One every 72 hours. |
| `PUT /api/writeups` | Editor | Saves `{ id, status, writeup }`. `status` is `waiting`, `published`, `rejected` or `unpublished`. |
| `DELETE /api/writeups` | Editor | Deletes `{ id }`. |
| `GET /api/run` | Anyone | Returns `{ ready }`, whether a compiler runner is set up. It does not check that the runner is up. |
| `POST /api/run` | Anyone | Compiles and runs a program. |

## Registering

Send a form body (`application/x-www-form-urlencoded`) with `event` and `name`. The email comes from the Google account, so one in the form is ignored. `event` is the event's `id` in the published content.

| Status | Meaning |
| --- | --- |
| 200 | The student has a place. Registering again also returns 200 and keeps the one place, until the event is full. |
| 409 | The event is full, closed, over or unknown. Once it is full, students who already have a place get this too, with a note that their place is safe. |
| 401 | The student is not logged in. |
| 422 | A field is missing. `errors` names it. |
| 503 | The database could not be reached, so trying again is safe. Also when Google sign-in is not set up. |

An event accepts registrations when it is set to Open, its closing time has not passed and its month is not over. Closing times are in Indian time.

## Messages and write-ups

Both take a form body. No route returns what people sent: editors read it at `/admin/messages` and `/admin/writeups`.

- A message has `to` (a role or club shown on `/team`), `about` (one of the listed subjects), `name`, `email` and `message`, up to 3000 characters.
- A write-up has `title` (120), `author`, `topic`, `summary` (240) and exactly one of `url` (http or https) and `body` (20,000). The email comes from the Google account, so one in the form is ignored.

| Status | Meaning |
| --- | --- |
| 200 | Saved. Also the answer when the hidden `fax` field is filled, but then nothing is saved. |
| 401 | Write-ups only. The student is not signed in. |
| 413 | The whole request is too long. |
| 422 | A field is wrong. `errors` names it. |
| 429 | More than 30 submissions in 10 minutes from this address, or from this account for write-ups. Also when this account sent a write-up in the last 72 hours: then `again` says when the next one can go. |
| 503 | The database could not be reached, too many are already waiting, or Google sign-in is not set up. |

Editor routes return 401 without a session and 404 when the entry is gone.

## Running code

Send JSON with `language`, `source` and optional `input`. Languages are the `id`s in [languages.ts](../src/compiler/languages.ts).

A 200 returns `{ status, stdout, stderr, code, ms }`. `status` is `ok`, `compile` (did not compile), `runtime` (crashed or returned an error code), `time`, `memory` or `output` (printed too much, cut short).

| Status | Meaning |
| --- | --- |
| 413 | The code or input is too long. |
| 422 | Unknown language, or no code. |
| 429 | More than 120 runs in a minute from one address. |
| 502 | The runner did not answer. |
| 503 | No runner is set up, or too many programs are waiting. |

## Rules the database keeps

- `registrations` has the primary key `(event, email)`, so a student has one place per event.
- Counting places and adding the student happen in one write transaction, so simultaneous requests cannot overfill an event.
- An event keeps its `id` when it is renamed, moved or restored from an earlier version. Removing an event from the site keeps its list until an editor deletes it.
- Events with no set limit stop at 5000 registrations.

## Known limits

- The email on a message to the board is typed in and not verified.
- Registration has no limit per address, because everyone on campus Wi-Fi can share one.
