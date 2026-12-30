# Backend guide

How the server side works, how to run it on your own machine, and how to test it. [API.md](API.md) lists each route and status code. [DEPLOYMENT.md](DEPLOYMENT.md) covers putting it online.

## What it does

- Lets board members edit the site's text, events and links at `/admin`, with a history of every save.
- Registers students for events and lets signed-in editors see and remove them.
- Takes write-ups from students and publishes the ones an editor approves, at `/writeups`.
- Keeps the messages people send to the board or a club, for editors to read at `/admin/messages`.
- Runs programs written in the editor on `/programming`, inside a separate locked-down container.

It does not send email, so editors answer messages from their own. It also does not verify the email on a message to the board, have separate editor accounts, or store any code people run.

## How it connects

```mermaid
flowchart LR
  page[Page in the browser] -->|form, JSON| api[API routes, Next.js]
  admin["/admin"] --> api
  api --> store[src/content] --> db[(SQLite file or Turso)]
  page -.->|text shown on load| store
  api -->|key, private address| runner[runner, go-judge in Docker]
  runner --> box[One sealed box per program]
```

One codebase makes two builds. Files ending in `.server.ts` or `.server.tsx` exist only in the server build.

| | `pnpm build` | `pnpm build:server` |
| --- | --- | --- |
| Result | Plain files in `out/`, for GitHub Pages | A Node server in `.next-server/` |
| Text | Built in, from `src/content/defaults.ts` | Latest save in the database |
| `/admin`, registration, Run | No | Yes. Registration also needs [Google sign-in](#set-up-google-sign-in), and Run needs a runner. |
| Contact and write-up forms | Shown, with sending off and the reason beside the button | Yes. Write-ups also need [Google sign-in](#set-up-google-sign-in). |
| One page for each article | No | Yes |

## What happens when

**Someone opens a page.** `getContent()` reads the newest save. If the database cannot be reached, the page shows the built-in text and the server logs “Could not read saved content”.

**A student registers.**
1. The student logs in with an `@iiitg.ac.in` Google account. The form on `/events` then posts `event` and `name` to `/api/registrations`.
2. The route checks that the request came from this site, the student is logged in, the fields are valid and the event is open.
3. One database transaction adds the student only if a place is left.
4. Registering twice keeps one place. Once the event is full, everyone is told so, with a note that an earlier place is safe.

**An editor signs in.** The password is compared in constant time with `ADMIN_PASSWORD`. A match sets a signed cookie for 12 hours that scripts cannot read. Ten wrong tries pause that address for 15 minutes.

**An editor saves.** The server checks every field, then adds a new version. If someone else saved first, the save is refused with 409 and nothing is lost.

**An editor opens `/admin/registrations`.** The page lists students by event and can remove one or a whole list. A list stays reachable after its event is removed from the site.

**A student logs in.** The button at the top of the homepage and board pages goes to Google and comes back to the same page. It then shows the student's name, with a way to sign out. Registering for an event and sending a write-up need it. The button is left out of the static site and of a live server without Google's settings. `pnpm dev:server` shows it anyway and says what is missing.

**A student sends a write-up.**
1. The student signs in with an `@iiitg.ac.in` Google account. What they typed before that stays in the browser tab.
2. The form on `/writeups` posts to `/api/writeups` with either a link or an article.
3. The route checks the origin, the sign-in, size, fields and the hidden trap field.
4. One database transaction takes the account's turn and saves the write-up as `waiting`. An account gets one turn in any 72 hours. A form with mistakes takes none. Rejecting or deleting a write-up does not give the turn back.
5. An editor reads it at `/admin/writeups`, can correct any field, then publishes or rejects it. Published ones can be edited, unpublished or deleted.

**Someone writes to the board.** The letter on `/team` posts to `/api/messages` after the same checks. Links such as “Write to us” on a club page open it with the club and subject already chosen. Editors mark each message handled or delete it.

**Someone presses Run.** See [the compiler](#the-compiler).

## What is in the editor and what is in code

Editable: names, coordinators, events, links, resources, projects, contacts, and every page's headings, paragraphs and search description. Each page has its own entry in `/admin`. Links to Instagram and other sites sit in three places there: each club, Entropy, and “Board links” under Homepage and contact. Each holds up to eight, http and https only, and an empty list shows nothing.

In code: buttons, form labels, messages such as “Sending…”, terminal commands and prompts, drawings and the words inside them, and the lines the toys say (marble, robot, television, eye and faders). They belong to how something works, and changing one without the other would break it.

## Database

The server creates any missing table when it connects. Tables are only ever added, so an older database keeps its text and registrations, and text saved before a field existed gets that field's built-in words.

| Table | Columns | Rule |
| --- | --- | --- |
| `revisions` | `version`, `saved_at`, `content` (all the text as JSON) | `version` is unique, so two people cannot save over each other |
| `registrations` | `event`, `email`, `name`, `created_at` | One row for each event and email |
| `messages` | `id`, `recipient`, `about`, `name`, `email`, `message`, `created_at`, `handled` | At most 5000 kept |
| `writeups` | `id`, `status`, `title`, `author`, `email`, `topic`, `summary`, `url`, `body`, `created_at`, `published_at` | `status` is `waiting`, `published`, `rejected` or `unpublished`. At most 500 that are not published. |
| `writeup_turns` | `account`, `writeup`, `sent_at` | One row for each account that sent a write-up in the last 72 hours. |

An event takes registrations when it is set to Open, its closing time has not passed (Indian time) and its month is not over. Events with no limit stop at 5000.

## Settings

Put these in `.env.local` for local work. Never commit it.

| Name | Needed | Meaning |
| --- | --- | --- |
| `ADMIN_PASSWORD` | For `/admin` | 12 characters or more. Changing it signs everyone out. |
| `DATABASE_URL` | On Vercel | `libsql://…` or `file:path`. Defaults to `file:data/site.db`. |
| `DATABASE_AUTH_TOKEN` | With Turso | The database token. |
| `COMPILER_URL` | For Run | Where the runner listens, such as `http://127.0.0.1:5050`. |
| `COMPILER_KEY` | For Run | The same key as in `runner/.env`. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | For registration and write-ups | From [Google Cloud](#set-up-google-sign-in). Changing the secret signs students out. |
| `SITE_URL` | For registration and write-ups | The address people use, such as `https://board.example`. HTTPS, except on `localhost`. |
| `SITE_MODE` | On Vercel | `server`. The scripts set it for you elsewhere. |
| `INSECURE_COOKIES` | Tests only | `1` lets sign-in work over plain HTTP. Never set it on a real site. |
| `NEXT_PUBLIC_BASE_PATH` | GitHub Pages | The folder the site is served from. |

## Security and student data

- Browsers send their origin with every write, and the routes refuse other sites.
- The sign-in limit trusts the last address in `X-Forwarded-For`, so the server must sit behind a proxy that sets it.
- The database and its backups hold student names and emails. Limit who can open them, delete a list when its event is over, and delete old backups too.
- The contact and write-up forms each say what is kept and why. Write-ups and registrations sent before Google sign-in was added show an email someone typed, not a verified one. Emails appear only in `/admin`. The query behind the public pages never reads them.
- An article is plain text with a few marks. `src/board/Article.tsx` turns it into React elements, so HTML shows as text, and only http and https links become links.
- Students sign in with the authorization code flow, with state, nonce and PKCE. The server checks the token's signature, issuer, audience, expiry and nonce. It then needs a verified email, and both the token's `hd` and the email's domain to be exactly `iiitg.ac.in`. Subdomains are refused.
- The student cookie lasts 2 hours and has its own name and key, so it never opens `/admin`. Google's tokens are not kept. The limit uses Google's account number, which stays the same when an email changes.
- The table behind the limit holds only that number, a write-up id and a time. Rows older than 72 hours go when the next write-up arrives.
- The contact form takes 30 submissions from one address in 10 minutes, because a whole campus can share one. Write-ups count by account instead, so students on one Wi-Fi do not block each other. Bots that fill the hidden field are told it worked, and nothing is saved.
- Everyone who edits shares one password, so the site cannot say who made a change.

## Where things are

| Path | What |
| --- | --- |
| `src/student.ts` | Google sign-in for students |
| `src/app/api/*/route.server.ts` | The routes: `session`, `google`, `content`, `registrations`, `messages`, `writeups`, `run` |
| `src/app/admin/` and `src/admin/` | The admin pages, form, and sign-in in `session.ts` |
| `src/content/store.ts` | Database connection, saves and versions |
| `src/content/registrations.ts` | Adding, listing and removing students |
| `src/content/messages.ts`, `writeups.ts` | The inbox and the write-ups |
| `src/content/pages.ts` | Built-in headings and paragraphs of each page |
| `src/admin/requests.ts` | The checks both public forms share, and those for editors |
| `src/board/SendForm.tsx` | What both public forms share in the browser |
| `src/content/fields.ts` | Every editable field and its checks |
| `src/compiler/languages.ts` | Languages, colors and starter programs |
| `src/compiler/run.ts` | How each language compiles, limits, the queue |
| `src/clubs/Compiler.tsx` | The editor |
| `runner/` | The runner's Docker files |
| `tests/admin.spec.ts`, `registration.spec.ts`, `inbox.spec.ts`, `writeups.spec.ts`, `compiler.spec.ts` | Tests |
| `tests/google.mjs` | The stand-in for Google, loaded into the test server only |

## Build and run it locally

You need Git, [Node 24](https://nodejs.org/en/download) and pnpm. Docker is only for Run.

1. **Install.**
   ```sh
   pnpm install --frozen-lockfile
   ```
   On Windows, run this once first, because the server scripts use Unix shell syntax:
   ```powershell
   pnpm config set script-shell "C:\Program Files\Git\bin\bash.exe"
   ```
2. **Add settings.** Copy `.env.example` to `.env.local` and set `ADMIN_PASSWORD`.
3. **Start it.** `pnpm dev:server`, then open `http://localhost:3001/admin` and sign in.
4. **Create an event.** In `/admin`, open Events, add one in this month or later, set Registration to Open and Places to 2, then save.
5. **Register.** [Set up Google sign-in](#set-up-google-sign-in), open `http://localhost:3001/events`, log in and register. Without the setup, the form says registration is off.
6. **Check the rules.**
   - The same account again: still accepted, still one row at `/admin/registrations`.
   - A second address: accepted. A third: refused, because the event is full.
   - Set Registration to Closed and save: the form is gone.

Commands for the finished build:

```sh
pnpm build:server
pnpm start --port 3000
```

Sign-in on a finished build needs HTTPS. For a quick local look, start it with `INSECURE_COOKIES=1`.

## Run the automated tests

```sh
pnpm exec playwright install chromium
pnpm build
pnpm build:server
pnpm test
```

Both builds must exist first. The tests use their own ports, password and an empty temporary database, so your data is safe. To run one file, use `pnpm test tests/registration.spec.ts`. The compiler tests use a labelled stand-in for the runner. [Test the real one](#test-the-real-runner) separately.

## Set up Google sign-in

Without this, there is no student login, nobody can register for events, and `/writeups` shows the form with sending off. Someone with an `@iiitg.ac.in` account does this once in the [Google Cloud console](https://console.cloud.google.com):

1. Create a project, inside the institute's organization if you can.
2. Open **Google Auth Platform** and fill in the app name and contact emails.
3. Under **Audience**, choose **Internal** so only institute accounts can sign in. It appears only for a project in the institute's organization, so ask its Google Workspace admin if it is missing. With **External**, publish the app, because testing allows only 100 listed people. The site still refuses other accounts.
4. Under **Data Access**, add only `openid`, `userinfo.email` and `userinfo.profile`.
5. Under **Clients**, create a client of type **Web application**. Add these authorized redirect URIs exactly:
   - `https://your-site/api/google/callback`
   - `http://localhost:3001/api/google/callback` for `pnpm dev:server`
6. Copy the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The secret is shown once. Keep it out of Git and chat.
7. Set `SITE_URL` to the address people use, without a path: `http://localhost:3001` locally. Restart the server.
8. Sign in on `/writeups` with an institute account, then with a personal one. The second must be refused.

If student addresses have a subdomain, such as `@students.iiitg.ac.in`, they are refused too. Change `domain` in `src/student.ts` only after checking what the institute uses.

The automated tests never contact Google. `tests/google.mjs` answers in its place, and the site has no setting that turns it on.

## Back up and restore

Local or college server, with `sqlite3` installed:

```sh
sqlite3 data/site.db ".backup backup.db"
```

To restore, stop the site, copy `backup.db` over `data/site.db`, delete `data/site.db-wal` and `data/site.db-shm` if they exist, then start it. For Turso, use the dump command in the [deployment guide](DEPLOYMENT.md#looking-after-it).

## The compiler

### Why this runner

We run [go-judge](https://github.com/criyle/go-judge), an open-source (MIT) sandbox built for programming judges, on a machine the board controls. It costs nothing, needs no account and gets regular releases.

| Option | Why not |
| --- | --- |
| Judge0 | Its last stable release is from April 2024 and asks for an older Linux setting (cgroup v1). Its compilers are old. |
| Piston | Its public service stopped being open in February 2026. Hosting it needs a fully privileged container. |
| Hosted services | They need an account, and student code would leave the college. |
| WebAssembly in the browser | No single, small option covers all nine languages. |

### Languages

C, C++, Go, Rust, Python, Java, TypeScript, C# and x86-64 Assembly. To add one, install it in `runner/Dockerfile`, add how it compiles to `run.ts` and its name, colors and starter to `languages.ts`.

### What happens to a program

1. The editor posts the language, code and input to `/api/run`.
2. The route checks the size and language. At most 4 programs run at once and 20 wait. After that people are asked to try again.
3. The runner compiles the code in one box and runs it in a second. Each box is thrown away.
4. The answer comes back as plain text. The code is never stored or logged.

### Limits

| | Compiling | Running |
| --- | --- | --- |
| Processor time | 10 s | 3 s |
| Total time | 15 s | 6 s |
| Memory | 512 MB | 256 MB |
| Processes and threads | 64 | 64 |
| Text printed | 64 KB each for output and errors | the same |

Code can be 50,000 characters and input 10,000. One network address gets 120 runs a minute, high enough for a full lab. The whole container has 4 processors and 2.5 GB.

### What a program can reach

Each box has its own empty network, its own process list, read-only system files and two small folders that vanish afterwards. It runs as an ordinary user with a filter on system calls. It cannot see the site, the database or the runner's key.

**The trade-off:** building these boxes needs strong rights. The container is not run with `--privileged`, but it has `SYS_ADMIN` and Docker's own filters are off, so a bug in go-judge or Linux could let a program take over the machine. **Put the runner on a separate virtual machine that holds nothing else.** Do not run it beside the site's database. Keep that machine updated.

### Start the runner

It needs a 64-bit Intel or AMD machine with Docker, cgroup v2 (normal on Ubuntu 22.04 and later), about 3 GB of free memory and 10 GB of disk. The finished image takes about 3 GB. The first build also downloads the compilers' own images, so allow time for it.

```sh
cd runner
cp .env.example .env        # then set COMPILER_KEY, e.g. from: openssl rand -hex 32
docker compose up -d --build
docker compose ps           # wait for "healthy"
```

Put the same key and `COMPILER_URL=http://127.0.0.1:5050` in the site's settings and restart the site. Run turns on.

| Task | Command, in `runner/` |
| --- | --- |
| Is it well? | `docker compose ps` |
| Logs | `docker compose logs --tail 50` |
| Stop | `docker compose down` |
| Update | Change the versions in `Dockerfile`, then `docker compose up -d --build` |
| Remove everything | `docker compose down --rmi local` |

The port opens on the same machine only. If the site is elsewhere, including on Vercel, put the runner behind HTTPS and set `COMPILER_URL` to that address. The key is then the only guard, so also limit which addresses may connect where you can.

### Test the real runner

With the runner started and the key in your shell:

```sh
COMPILER_URL=http://127.0.0.1:5050 COMPILER_KEY=your-key node runner/check.ts
```

It runs every language and a set of hostile programs, and stops if the limits are not active. Run it after every update, and never against a machine you care about.

## Known limits

- The email on a message to the board is typed in and not verified. Registrations and write-ups use the Google account's.
- The sign-in pause, form limit, run limit and run queue are counted inside one server process. Several processes each keep their own count.
- Pressing Run does not stop when someone leaves the page. The program ends by itself within its limits.
- The runner is proven on Docker Desktop for Windows only, and never behind HTTPS on another machine. The Linux and macOS steps here have not been run. See the [plan](PLAN.md) for what is still unchecked.

## Common problems

| What you see | Fix |
| --- | --- |
| `'SITE_MODE' is not recognized` | Set pnpm's script shell, step 1. |
| Port 3001, 4173, 4174 or 4175 is in use | Stop the other copy of the site or tests. |
| “Set ADMIN_PASSWORD…” | It is missing or under 12 characters. Restart after changing it. |
| Sign-in works, then asks again | You are on plain HTTP with a finished build. |
| Tests cannot find a build | Run both builds first. |
| “The compiler is switched off” | `COMPILER_URL` or `COMPILER_KEY` is missing. |
| “The compiler is offline” | The runner is stopped, or the keys differ. |
| The runner keeps restarting | `docker compose logs`. “cgroup” means Docker is using cgroup v1. |
