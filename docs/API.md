# Server API

The [backend guide](BACKEND.md) explains how these fit together.

These routes exist only in the server build (`pnpm dev:server` or `pnpm build:server`). Errors return `{ "error": "…" }` with a message that can be shown as is. Writes from another website get 403.

| Route | Who | What it does |
| --- | --- | --- |
| `POST /api/session` | Anyone | Signs in with JSON `{ password }`. Ten wrong tries pause that address for 15 minutes. |
| `DELETE /api/session` | Anyone | Signs out. |
| `GET /api/content` | Anyone | Returns the published content and its version. `?version=n` needs a session. |
| `PUT /api/content` | Editor | Saves `{ content, version }`. Returns 409 when someone else saved first and 422 with `errors` by field. |
| `POST /api/registrations` | Anyone | Registers for an event. |
| `DELETE /api/registrations` | Editor | Removes `{ event, email }`, or a whole list with `{ event, all: true }`. |
| `GET /api/run` | Anyone | Returns `{ ready }`, whether a compiler runner is set up. It does not check that the runner is up. |
| `POST /api/run` | Anyone | Compiles and runs a program. |

## Registering

Send a form body (`application/x-www-form-urlencoded`) with `event`, `name` and `email`. `event` is the event's `id` in the published content.

| Status | Meaning |
| --- | --- |
| 200 | The student has a place. Registering again also returns 200 and keeps the one place, until the event is full. |
| 409 | The event is full, closed, over or unknown. Once it is full, students who already have a place get this too, with a note that their place is safe. |
| 422 | A field is missing or the email does not end in `@iiitg.ac.in`. `errors` names the field. |
| 503 | The database could not be reached. Trying again is safe. |

An event accepts registrations when it is set to Open, its closing time has not passed and its month is not over. Closing times are in Indian time.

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

- Emails are not verified, so a student could enter someone else's address. An editor can remove the entry. Verified sign-in needs an institute Google or email account for the site.
- Registration has no limit per address, because everyone on campus Wi-Fi can share one.
