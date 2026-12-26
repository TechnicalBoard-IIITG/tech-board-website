# IIIT Guwahati Technical Board

[![CI](https://github.com/TechnicalBoard-IIITG/tech-board-website/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/TechnicalBoard-IIITG/tech-board-website/actions/workflows/ci.yml)

Explore the four technical clubs, Entropy festival, event log and Students’ Gymkhana directory. Use the navigation links or try `help`, `cat mavericks` and `tree` in the terminal. Commands read local data in the browser.

![Homepage skyline, woven border and interactive club terminal](docs/home-preview.png)

## Run locally

Use Node 24 and npm. No environment variables or backend services are needed.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The site uses React, TypeScript and CSS, with Workbench and IBM Plex Mono served locally.

## Verify changes

```sh
npx playwright install chromium
npm run build
npm test
```

The build type-checks the app and writes production files to `dist/`. Playwright tests the production build. Run `npm run preview` to inspect it manually.

## Maintain the site

- Edit [club data and events](src/content.ts) and [homepage sections](src/main.tsx). Confirm dates and role holders with the board before replacing pending announcements.
- Keep [terminal commands](src/Terminal.tsx) and their help text in sync. Cover new behavior in [browser tests](tests).
- Open [Home.fig](docs/Home.fig) in OpenPencil with Workbench and IBM Plex Mono installed. The 1440 × 5947 desktop frame has seven sections with editable text over artwork extracted from the supplied PDF. Add a named frame for each new page.
- Follow the [plan](docs/PLAN.md) and [agent guide](docs/AGENTS.md). Open a PR for substantial changes. GitHub Actions checks PRs and main. The [deployment guide](docs/DEPLOYMENT.md) covers college-owned Vercel previews, releases and rollback.
