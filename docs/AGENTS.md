# Working on the IIITG Technical Board site

Use Node 24 and pnpm. Run `pnpm install --frozen-lockfile`, `pnpm exec playwright install chromium`, then `pnpm dev`. Before review run `pnpm build` and `pnpm test`. Inspect desktop at 1440px, a narrow phone and keyboard navigation against the design. Check commands and anchor targets with JavaScript enabled.

Keep React and TypeScript in src, static art in public, browser tests in tests and design files in docs. Add a failing user-facing test before a fix. Verify the failure, implement the smallest fix, rerun the suite and request independent review. Use current-session workers with inherited settings for the TDD loop. Keep test and implementation edits separate.

Update the OpenPencil .fig alongside visual changes. Add a named frame per new page, keep copy editable, reopen the file and compare its export with the rendered route. Keep the supplied design reference distinct from current content. Use confirmed dates, coordinators and public links only. Keep terminal commands local and render input as text.

For this initial build the maintainer authorized frequent commits and pushes, branches for substantial work, PR creation and merging after checks. Respect branch protection. Do not bypass required reviews. Future agents should confirm publishing authority for their session. Keep credentials out of Git.

Tahoor owns later motion work. Read [ANIMATIONS.md](ANIMATIONS.md) before changing motion and document each effect there. Preserve functional keyboard access and static artwork when adding GSAP ScrollTrigger or React Three Fiber. Defer Express until a server feature is scoped.

Use StackPad-style commit subjects. Start with a capitalized verb, name the change plainly and omit type prefixes.
