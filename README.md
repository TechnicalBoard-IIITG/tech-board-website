# IIIT Guwahati Technical Board

[![CI](https://github.com/TechnicalBoard-IIITG/tech-board-website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/TechnicalBoard-IIITG/tech-board-website/actions/workflows/ci.yml)

Explore the four technical clubs, Entropy festival and Students’ Gymkhana directory. Use the navigation links or try `help`, `events`, `cat mavericks` and `tree` in the terminal. Commands read local data in the browser. Every page links to the next along one wire.

![Homepage skyline, woven border and interactive club terminal](docs/home-preview.png)

## Run locally

Use Node 24 and pnpm. The public pages need no environment variables or backend services.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the URL printed by Next.js. The site uses React, TypeScript and CSS, with Workbench and IBM Plex Mono served locally.

## Edit content

`/admin` changes names, coordinators, event queues, links, resource cards, headings and other text without touching code. Copy `.env.example` to `.env.local`, set `ADMIN_PASSWORD`, then run:

```sh
pnpm dev:server
```

On Windows, first run `pnpm config set script-shell "C:\Program Files\Git\bin\bash.exe"`, because the server scripts use shell syntax.

Open `http://localhost:3001/admin`. Saves appear on the next page load, and earlier versions can be restored. The GitHub Pages preview is static, so it has no admin and always shows the [built-in content](src/content/defaults.ts). See the [deployment guide](docs/DEPLOYMENT.md) to host the editable site.

## Event registration

In `/admin`, open Events and set an event's Registration to Open. You can also set the number of places and a closing time. The events page then shows a form to students logged in with an `@iiitg.ac.in` Google account, which needs [Google sign-in](docs/BACKEND.md#set-up-google-sign-in). Signed-in editors see and remove registrations at `/admin/registrations`. The static preview has no registration. See the [API notes](docs/API.md) for the rules and limits.

## Write-ups and messages

Students sign in with an IIITG Google account and send a link or an article from `/writeups`, one every 3 days. It appears once an editor publishes it at `/admin/writeups`. The letter on `/team` is the site's contact form, and its messages arrive at `/admin/messages`. The site shows no email address and sends no email. The static preview shows both forms with sending turned off.

## Run code

The editor on `/programming` takes nine languages. Run works only on the server build with the [compiler runner](docs/BACKEND.md#the-compiler) started.

The [backend guide](docs/BACKEND.md) covers how everything connects, and how to build and test it.

## Verify changes

```sh
pnpm exec playwright install chromium
pnpm build
pnpm build:server
pnpm test
```

`pnpm build` type-checks the app and writes the static site to `out/`. `pnpm build:server` builds the version with `/admin`. Playwright tests both. Run `pnpm preview` to inspect it manually.

## Maintain the site

- Change text in `/admin`, or edit the [built-in content](src/content/defaults.ts). To add an editable field, update its [type](src/content/index.ts), default and [form field](src/content/fields.ts). Edit [homepage sections](src/app/page.tsx) in code. Confirm dates and role holders with the board before replacing pending announcements.
- Edit the club and board pages in [src/app](src/app). Their drawings, controls and styles are in [src/clubs](src/clubs) and [src/board](src/board).
- Keep [terminal commands](src/Terminal.tsx) and their help text in sync. Cover new behavior in [browser tests](tests).
- Follow the [plan](docs/PLAN.md) and [agent guide](docs/AGENTS.md). Open a PR for substantial changes. GitHub Actions checks PRs and main. The [deployment guide](docs/DEPLOYMENT.md) covers college-owned Vercel previews, releases and rollback.
