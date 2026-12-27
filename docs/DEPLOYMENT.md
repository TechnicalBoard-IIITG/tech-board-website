# Deploying the site

## GitHub Pages preview

Merges to main run the production build and browser tests before publishing to the [public preview](https://technicalboard-iiitg.github.io/tech-board-website/). The repository's Pages source is GitHub Actions. CI sets `NEXT_PUBLIC_BASE_PATH=/tech-board-website` when exporting for Pages. Local and Vercel builds use the domain root by default.

## College Vercel production

A college administrator must grant the Vercel GitHub integration access to TechnicalBoard-IIITG/tech-board-website. Confirm the project belongs to the college before importing.

1. In the college workspace, import the GitHub repository as a new project. Use the repository root and Node 24. The build settings are tracked in [vercel.json](../vercel.json). Without environment variables this deploys the static site. To edit content online, follow the next section.
2. Confirm the production branch is main and preview deployments are enabled. Importing triggers the initial production deployment. Check the generated URL and asset requests before assigning a college domain.
3. For subsequent changes open a PR, inspect its Vercel preview, and wait for the GitHub Actions verify job. Require this check in the main branch ruleset if available. GitHub Actions runs independently of Vercel. Without branch rules, a direct push can deploy before checks finish.
4. Merge to main to deploy production. Confirm the deployment commit matches GitHub, open the site on a phone and laptop, run `help`, visit each section and check the Gymkhana email.

## Editable site

Set these variables, then deploy:

| Variable | Value |
| --- | --- |
| `SITE_MODE` | `server` |
| `ADMIN_PASSWORD` | A generated password of 12 characters or more. Changing it signs everyone out. |
| `DATABASE_URL` | A hosted libSQL address such as `libsql://name.turso.io`. Vercel has no permanent disk. |
| `DATABASE_AUTH_TOKEN` | The token for that database. |

Give Vercel preview deployments a different database, or a preview edit will change production.

On a college server, run `pnpm build:server` and `pnpm start` behind an HTTPS proxy. Content then lives in `data/site.db`, so back up that folder. The proxy must set `X-Forwarded-For`, which the sign-in limit relies on. Sign-in needs HTTPS. `INSECURE_COOKIES=1` turns that off and is only for local tests. On Vercel the limit is kept per running instance.

If the database cannot be reached, visitors see the built-in content and the error is logged. Rolling back a release does not roll back content. Use “Earlier versions” in `/admin` for that.

## Rollback

For a bad release, use Vercel Instant Rollback to restore the previous working deployment. Revert the faulty change through a PR and confirm the fixed deployment is promoted before resuming automatic releases.
