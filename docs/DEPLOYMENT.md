# Deployment guide

The site runs in one of two ways. The [backend guide](BACKEND.md) explains the parts and how to try them on your own machine.

| | Static preview | Editable site |
| --- | --- | --- |
| Pages | All | All |
| `/admin` editing | No | Yes |
| Event registration | No | Yes |
| Run in the code editor | No | With a [runner](BACKEND.md#start-the-runner) |
| Content | [Built-in defaults](../src/content/defaults.ts) | Database |
| Build | `pnpm build` | `pnpm build:server` |
| Host | GitHub Pages, already running | Vercel and Turso, or a college server |

**Use Vercel and Turso unless the college wants everything on its own machine.** There is no server to maintain. Follow [Option A](#option-a-vercel-and-turso) or [Option B](#option-b-college-server), then the [launch checklist](#launch-checklist).

## Static preview

GitHub Actions tests every merge to `main`, then publishes the [public preview](https://technicalboard-iiitg.github.io/tech-board-website/). Nothing needs setting up. Changes made in `/admin` never appear here.

## Settings

| Variable | Needed | Value |
| --- | --- | --- |
| `SITE_MODE` | On Vercel | `server`. The `pnpm build:server` and `pnpm start` scripts set it themselves. |
| `ADMIN_PASSWORD` | Always | 12 characters or more. Generate one with `openssl rand -base64 18`. |
| `DATABASE_URL` | On Vercel | `libsql://…` for Turso. A server defaults to the file `data/site.db`. |
| `DATABASE_AUTH_TOKEN` | With Turso | The database token. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SITE_URL` | For write-ups | [Google sign-in](BACKEND.md#set-up-google-sign-in) for students. Without all three, sending write-ups stays off. |
| `COMPILER_URL`, `COMPILER_KEY` | For Run | The address and key of the [compiler runner](BACKEND.md#start-the-runner). Without both, Run stays off. |

Everyone who edits shares the one password. Keep it in the board's password manager and never in Git, chat or a pull request.

## Option A: Vercel and Turso

You need an account on each service that belongs to the board or college, so access survives when students graduate. Vercel's free Hobby plan is for personal or non-commercial use. Check that it suits the college, or use a Pro team.

### 1. Create the database

Install the [Turso CLI](https://docs.turso.tech/cli/introduction), then run:

```sh
turso auth login
turso db create techboard
turso db show techboard --url
turso db tokens create techboard
```

Turso picks the region closest to you. Keep the URL and token for step 3. The site creates its own tables on first use.

### 2. Import the project

1. In Vercel, add a new project and import `TechnicalBoard-IIITG/tech-board-website`. An owner of the GitHub organization may have to approve the Vercel app.
2. Leave the build settings alone. They come from [vercel.json](../vercel.json).
3. Do not deploy until the variables in step 3 are in place. If you already did, redeploy afterwards.

### 3. Add the settings

Add `SITE_MODE`, `ADMIN_PASSWORD`, `DATABASE_URL` and `DATABASE_AUTH_TOKEN` as environment variables. Store the password and token as secrets.

**Tick Production only.** Pull request previews then build the static site and cannot touch real content.

Under Settings, Build and Deployment, set the Node.js version to 24.x to match CI. Variables and the Node version apply only to new deployments, so redeploy after any change.

### 4. Deploy and check

Deploy, then open `/admin` on the generated address and sign in. If `/admin` is missing, `SITE_MODE` was not set for that deployment.

### 5. Add the college domain

In the project, open Settings, Domains and add the address, such as `techboard.iiitg.ac.in`. Vercel shows the CNAME record to create. Send that exact record to whoever runs the college DNS. HTTPS starts once the record is live.

### Updates

Merging to `main` deploys production. Turn on branch protection that requires the `verify` check, because Vercel does not wait for GitHub Actions.

## Option B: College server

These steps suit Ubuntu or Debian with systemd. You need a domain pointing at the server, ports 80 and 443 open, and about 1 GB of free disk. Building needs more memory than running, which takes about 200 MB.

### 1. Install

Install Git, [Node 24](https://nodejs.org/en/download), [Caddy](https://caddyserver.com/docs/install) and `sqlite3`. Then:

```sh
sudo corepack enable || sudo npm install -g pnpm
sudo useradd --system --create-home --home-dir /srv/techboard --shell /bin/bash techboard
sudo -u techboard git clone https://github.com/TechnicalBoard-IIITG/tech-board-website /srv/techboard/site
sudo -iu techboard sh -c 'cd site && pnpm install --frozen-lockfile && pnpm build:server'
```

### 2. Add the settings

Create `/etc/techboard.env`:

```sh
ADMIN_PASSWORD=your-generated-password
DATABASE_URL=file:/srv/techboard/data/site.db
```

```sh
sudo chmod 600 /etc/techboard.env
```

The database sits outside the checkout, so updating the code cannot remove it.

### 3. Run it as a service

Create `/etc/systemd/system/techboard.service`:

```ini
[Unit]
Description=Technical Board website
After=network.target

[Service]
User=techboard
WorkingDirectory=/srv/techboard/site
EnvironmentFile=/etc/techboard.env
ExecStart=/usr/bin/env pnpm start --hostname 127.0.0.1 --port 3000
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

```sh
sudo systemctl daemon-reload
sudo systemctl enable --now techboard
curl -I http://127.0.0.1:3000
```

Keep `--hostname 127.0.0.1`. The sign-in limit trusts the address reported by the proxy, so nobody should reach port 3000 directly.

### 4. Add HTTPS

Put this in `/etc/caddy/Caddyfile` with the real domain, then run `sudo systemctl reload caddy`:

```caddy
techboard.iiitg.ac.in {
	encode
	reverse_proxy 127.0.0.1:3000
}
```

Caddy gets and renews the certificate. Sign-in works only over HTTPS. With another proxy, pass the original `Host` and set `X-Forwarded-For`.

### 5. Back up the content

Run this daily from the `techboard` user's crontab and copy the files to another machine:

```sh
mkdir -p ~/backups && sqlite3 ~/data/site.db ".backup $HOME/backups/site-$(date +\%F).db"
```

To restore, stop the service, copy a backup over `/srv/techboard/data/site.db` and start it again.

### Updates

```sh
sudo -iu techboard sh -c 'cd site && git pull --ff-only && pnpm install --frozen-lockfile && pnpm build:server'
sudo systemctl restart techboard
```

## Compiler runner

Optional for both options. Vercel cannot host it, because it needs Docker. Use a separate virtual machine that holds nothing else, follow the [backend guide](BACKEND.md#start-the-runner), and read [what a program can reach](BACKEND.md#what-a-program-can-reach) first.

## Launch checklist

- [ ] Sign in at `/admin`, change one line, save, and see it on the site.
- [ ] Restore the earlier version from “Earlier versions”.
- [ ] Open registration for a test event, register from a phone, then delete the list at `/admin/registrations`.
- [ ] Replace “To be announced” with confirmed names, dates and links. Fill in projects and photos.
- [ ] Open every page on a phone and a laptop.
- [ ] Send a test message to the contact address.
- [ ] Store the password where next year's board can find it.
- [ ] Point the GitHub repository's website link at the new address.

## Looking after it

**Back up Turso** before big edits: `turso db shell techboard .dump > techboard.sql`. `/admin` also lists the last 20 saves.

**Protect student data.** The database and every backup hold the names and emails of registered students, and of everyone who sent a message or write-up. Limit who can open them, delete each list at `/admin/registrations` once the event is over, and delete old backups.

**Change the password** when the board changes: update `ADMIN_PASSWORD`, then redeploy or restart. Everyone is signed out.

**Undo a bad release.** On Vercel, use Instant Rollback on the project overview. On a server, check out the last good commit, rebuild and restart. Then revert the change through a pull request. Content is separate from code, so a rollback does not change it.

## Troubleshooting

| What you see | Cause and fix |
| --- | --- |
| `/admin` is not found | The static site is deployed. Set `SITE_MODE=server` and redeploy. |
| “Set ADMIN_PASSWORD…” | It is missing or shorter than 12 characters. |
| “Set DATABASE_URL…” | Vercel has no database address. |
| Sign-in succeeds, then asks again | The page is on plain HTTP. Use HTTPS. |
| “Sign in from this site” or “Save from this site” | The proxy is changing the `Host` header. Pass the original. |
| “Too many tries” | Ten wrong passwords. Wait 15 minutes, or restart the server. |
| “Someone else saved…” | Copy your changes, reload the page and enter them again. |
| Pages show old built-in text | The database cannot be reached. Check the logs for “Could not read saved content”, then the URL and token. |
