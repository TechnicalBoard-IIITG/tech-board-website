# Homepage delivery

## 1. Design and implementation
- [x] 1.1 Preserve skyline, textile border, poles, type and palette.
- [x] 1.2 Implement responsive navigation, interactive terminal, four club entries, Entropy, event log, Gymkhana directory and contacts. Match the PDF at 1440px. Keep all nine supplied destinations. Mark unknown information as pending.

## 2. Verification and release
- [x] 2.1 Run a post-build TDD loop. Cover command results, errors, text safety, keyboard use, links and mobile overflow in Chromium. Review failures, retest and compare desktop and mobile renders.
- [x] 2.2 Check production builds and browser tests on pull requests and main. Document Vercel preview and production setup, verify available checks and merge through GitHub.
- [x] 2.3 End the footer at the address and publish the verified main build to GitHub Pages for review.
- [x] 2.4 Add shortcuts for all four clubs, use a solid input focus underline and continue the Gymkhana guide line into the footer.

## 3. Homepage motion
- [x] 3.1 Reveal the heading and terminal on entry and brighten the connected guide on scroll. Verify immediate keyboard access, reduced motion and the settled layout on desktop and phone. [Tahoor’s handoff](ANIMATIONS.md) · [Review](review-notes/002-phase-3.md)

## 4. Wired Campus
- [x] 4.1 Move the heading into the skyline and link the four cable nodes to existing club articles. Keep the terminal and guide below the textile.
- [x] 4.2 Check keyboard, touch, motion and responsive layouts. Complete independent review. All 17 Chromium checks passed. Verified phone and tablet label taps, keyboard focus and reduced motion. [Desktop](home-preview.png) · [Phone](review-notes/wired-campus-390.png)

## 5. Next.js and pnpm
- [x] Move the homepage to the App Router and export static HTML with local artwork and fonts.
- [x] Verify the frozen pnpm install and both static builds. All 18 browser tests passed, including navigation with JavaScript disabled. Checked the Pages subpath and Next.js dev server at 390px and 1440px.

- [x] Remove the hero tagline and refresh the design and previews.

## 6. Site identity
- [x] Add a Technical Board monogram to the home link and browser tab. Check both layouts.

## 7. Scroll motion
- [x] Remove the event section and its navigation link. Keep event history in the terminal. Give each club its own cable and update the design.
- [x] Animate headings, paragraphs, ASCII art, lists, terminal and footer. Verified all 20 production tests, desktop and phone scrolling in both directions, and reduced-motion cleanup.

## 8. Campus depth and phone layout
- [x] Split the campus and pole artwork into layers with scroll parallax, and start text reveals inside the viewport.
- [x] Crop the phone artwork without distortion, remove the visible cable names on touch screens and enlarge touch targets. Checked 320px, 390px, 768px and 1440px.
- [x] Flow the club ASCII from one drawing into the next.
- [x] Restyle the terminal as a dark window with the woven border and built-in shortcuts. All 34 Chromium tests passed.
- [ ] Complete independent review and check on a physical phone.

## 9. Campus entrance and cable labels
- [x] Align the hero copy, center the entrance and cable destinations, and connect visible club labels to the cable diamonds.
- [x] Remove the lower arches and reconnect the campus pole braces and transformer leads.
- [x] Tighten the Gymkhana directory, extend the wires to both edges, and center the board lists between masts beyond the guide.
- [x] Extend the directory below the board lists, clear the headings during the pole rise, and settle subsequent club reveals on anchor navigation until scrolling above the destination.
- [x] Verify the production build, all 44 Chromium tests, phone and desktop layouts, and local Firefox preview.

## 10. Campus hero controls
- [x] Remove the top navigation, replace the entrance copy with a down arrow, and hide the cable buttons on phones while keeping the wires visible.
- [x] Verify the production build and all 42 Chromium tests.
- [x] Confirm GitHub About links to the existing Pages URL and check the deployment against main.

## 11. Campus hero spacing
- [x] Trim the empty sky above the wires and raise the artwork, title, and down arrow together.
- [x] Verify the production build and all 44 Chromium tests, and reopen the updated desktop and phone heroes.

## 12. Club pages
- [x] Build a page for each club from the [supplied boards](https://claude.ai/artifact/YTeLZjrFqPC362gCKLogAw): printout, model kit, loss landscape and switchboard. Show unknown names and dates as pending.
- [x] Join the homepage and four pages with one wire, a signal that crosses between documents and a shared footer. Cover links, controls, motion, reduced motion and 320px to 1440px layouts in [browser tests](../tests/clubs.spec.ts).
- [x] Show the same unlabelled cable dots on phones and desktop, with current that always flows. Desktop shows the club name on hover or focus.
- [x] Give every section its own screen. Desktop sections match the window from 1280 by 720 to 1920 by 1080, checked in [browser tests](../tests/fit.spec.ts). Phones start each section on a new screen and let long ones scroll.
- [ ] Add the official GDG logo when the chapter supplies the file.
- [ ] Complete independent review and check on a physical phone.

## 13. Editable content and resources
- [x] Move every name, date, link, event and description into one content model with an admin form at `/admin`. Validate on the server, keep each save as a restorable version and refuse saves that would overwrite another editor. Checked in [browser tests](../tests/admin.spec.ts).
- [x] Keep the static export for GitHub Pages and add a server build for editing.
- [x] Add a resource page and link it from the homepage, terminal and club pages.
- [x] Settle the club drawings and text by the time their section fills the screen.
- [ ] Choose a host and database, set the production password and load confirmed names and dates.

## 14. Board pages
- [x] Build Entropy, Events, Projects and Team from the supplied boards and redesign Resources as the vending machine. Checked in [browser tests](../tests/board.spec.ts).
- [x] Fill Team from the coordinators and roles, Events from the event log and Projects from the admin. Leave unconfirmed events and projects out.
- [ ] Add confirmed projects, photos, coordinators, event dates and Entropy sponsors.

## 15. Event registration
- [x] Let editors open registration for an event, with optional places and closing time, in `/admin`. Older saves and the static export keep working.
- [x] Register a student from the events page with a name and institute email. The database holds the limit and stops repeats. See the [API notes](API.md).
- [x] List and remove registrations at `/admin/registrations`, for signed-in editors only.
- [x] Rename `judge.ts`, which clashed with `Judge.tsx` and broke the build on Windows.
- [x] Verify both builds and the browser tests. 114 of 115 passed in the full run. The homepage reveal test missed its two-second animation window once, then passed six repeats. Two servers sharing one database took 300 simultaneous requests and filled exactly 20 of 20 places. Checked the form by keyboard, on desktop and at 390px and 320px.
- [ ] Check registration against a hosted Turso database and complete independent review.
- [x] Registration needs verified institute sign-in. See section 25.
- [ ] Decide how long to keep student lists.

## 16. Section heights and club poles
- [x] Size every section by its content. This replaces the one-screen sections from step 12. Drawings that must stay in view keep a limit, listed in the [animation guide](ANIMATIONS.md#section-sizing).
- [x] Draw the club strip with the same poles as the Gymkhana directory, with wires clear of the crossarms, diamonds and names.
- [x] Compare every route before and after at 390, 820, 1366, 1440 and 1920px, including a 1600px tall window. All 113 browser tests passed.
- [ ] Complete independent review and check on a physical phone.

## 17. Site navigation, artwork and interactions
- [x] Complete the 12 checks in [issue #14](https://github.com/TechnicalBoard-IIITG/tech-board-website/issues/14) for wire artwork, footer navigation, headings and the Projects, Technocrats and GDG interactions.
- [x] Pass every wire signal behind its pole, rest extra diamonds on the wires and hang each footer diamond from the foot of its pole. Move the homepage pole 40 units left with its wires.
- [x] Give the five board pages their own footer line. It runs from Entropy to Resources and ends with a link home. The club line ends at GDG the same way.
- [x] Space the dotted headings so letters, words and lines stay apart from 320px to 1920px. Capitalize the homepage entry links.
- [x] Raise the Projects building and open its basement door on scroll.
- [x] Drag the robot parts and the switchboard plug by mouse or touch, with the buttons still there. Remove the letter badges.
- [x] Add four switches that recolor the member sockets. Blue, red and green on with yellow off gives the Google colors.
- [x] Seat the plug in its socket before “Join the chapter” opens the chapter page.
- [x] Verify both builds and all 129 browser tests. Viewed the pages at 390, 1440 and 1920px.
- [ ] Complete independent review.
- [ ] Check dragging on a physical phone.

## 18. Wires, footer loop, compiler and resources
- [x] Link nine pages from the homepage wires, move the pole left and the sun right, add birds and list the pages in the intro.
- [x] Remove every wire diamond that is not a link. Close the printer casing. Thread the GDG plug through its ring and let visitors drag it.
- [x] Keep the homepage terminal still while it fades in, which lost clicks on a slow computer.
- [x] Roll the footer poles through one loop of all nine pages.
- [x] Replace the paper folding problem with an editor for nine languages, each with its own draft and paper color.
- [x] Choose and build a self-hosted [compiler runner](BACKEND.md#the-compiler).
- [x] Stack the resources by club, link each club to its group and back, and deliver each group's items down the wire.
- [x] Write the [backend guide](BACKEND.md).
- [x] Verify both builds and all 141 browser tests, which use a labelled stand-in for the runner.
- [x] Check the real runner on Docker Desktop with `runner/check.ts`. All nine languages ran, reported compile errors and reported crashes. It held against endless loops, memory and process bombs, floods of output, network access, reading secrets and 40 runs at once. Then ran all nine from the page in a browser.
- [x] Follow the backend guide on Windows from a clean copy, up to registering, a full event, a closed event and a backup.
- [ ] Choose a separate virtual machine for the runner, and check it on Linux.
- [ ] Complete independent review.

## Later
Tahoor can extend the motion with the optional network diagram or ambient sound. Replace pending announcements and role contacts when supplied. Add future pages to the design and test plan in the same PR.

## 19. Hero, plug and Resources fixes

[Issue 17](https://github.com/TechnicalBoard-IIITG/tech-board-website/issues/17) on `feat/hero-plug-resources`. **Status: merged in PR 18.** Section 20 fixes a scroll fault it brought to light.

- [x] Remove the old design file and every mention of its editor. Git history is unchanged.
- [x] Remove the dark strip across the top of Resources. An empty drawing shared with Technocrats took up a line above the page. Only Resources had it.
- [x] Remove the stray wires on Team. A footer rule had also caught them, which pushed them off centre. The same rule stretched the wire at the top of Technocrats, now fixed. No other page has wires that stop in mid-air.
- [x] Homepage pole further left, clubs on its left wire, board pages on its right wire, with matching gaps. At 48rem and below the nodes are gone and the title is larger. The list under "on the wire" and the club sections reach all nine pages there.
- [x] Smooth scroll for links within every page. Instant with reduced motion, and focus and the address still come from the browser.
- [x] Link home at the end of pages looks like "next on the wire".
- [x] GDG plug starts 70 units outside the socket, lines up as it nears the hole and goes in behind the socket's front edge. Let go early and it slides back out.
- [x] Useful Resources pictures, one per group: growth of common algorithms, an LED circuit, overfitting, where Git keeps work and how to read a contest problem.
- [x] Resources text built from 0s and 1s that run along each group's wire, fall down their column and turn into the text.
- [x] Update the tests, run them all, then refresh `docs/home-preview.png`. All 146 pass on Windows. The home, layout and board page tests (81) also pass in a Linux container.

## 20. Section scroll fault and homepage link wires

On `fix/jump-and-hero-wires`. **Status: done.**

- [x] Fix the failed run on `main`. The browser can drop a native smooth scroll that starts just as another scroll ends, so a click on a section link sometimes did nothing. It failed in most stress runs, and in none of 200 after the change. `pageJump.ts` now does the scrolling on every page, and also keeps early clicks on Programming on course.
- [x] Make links in the homepage terminal clickable while its first lines appear.
- [x] Spread the homepage links over the two middle wires on each side of the pole: three clubs above and one below on the left, two board pages above and three below on the right.
- [x] Run every CI step on Linux. Both builds and all 147 tests pass.
- [x] Open each club's page from its homepage pole link instead of scrolling to its section, on `fix/hero-links-open-pages`.
- [x] Push the GDG plug fully in, so the collar covers a whole oval hole.
- [x] Keep only the footer's woven band at the end of Team.

## 21. Write-ups, contact inbox and editable text

On `feat/writeups-contact-content`, on top of `fix/hero-links-open-pages`. **Status: built and tested.**

GitHub Pages only previews the frontend, and hosting is decided later. There the forms show in full with sending turned off and the reason beside the button. The backend is built and tested locally, with nothing tied to one host.

**Write-ups**
- [x] Table `writeups`. A student sends a title, name, email, topic, summary and either a link or an article. It waits until an editor publishes it.
- [x] Article text is plain text with a few marks: headings, lists, bold, code and links. React draws it, so HTML in it shows as text. Only http and https links work.
- [x] `/writeups` in the board's style: sheets pegged to a wire. An empty wire says so. `/writeups/<id>` shows one article, in the server build only.
- [x] A tenth stop on the wire after Resources, plus the board menu, the homepage list and the terminal. The homepage pole has it too, last on the upper right wire, so that side holds three above and three below.
- [x] `/admin/writeups`: edit, publish, reject, unpublish, delete.

**Contact**
- [x] Table `messages`: who it is for, what it is about, name, email, message, time, handled.
- [x] The letter on Team becomes the one contact form. Every mail link on the site opens it with the club or subject filled in. No address is shown or stored in the text.
- [x] `/admin/messages`: read, mark handled, delete. The site sends no email.

**Both forms**
- [x] Checks on the server, length limits, a limit per network address, a ceiling on what waits, a hidden trap field for bots, and a note on what is stored. Emails appear only in `/admin`.

**Text**
- [x] Add the headings and paragraphs still in code to the editor under one section per page, with today's words as the defaults. Older saves keep working and gain the new fields.
- Stays in code: buttons, form labels, status messages, terminal commands and prompts, drawings and the words inside them, and the toys' own lines (marble, robot, television, eye, faders).

**Finish**
- [x] Tests for sending, publishing, rejecting, permissions, unsafe text, limits and the inbox. Update BACKEND, API, ANIMATIONS and the README. One full run at the end.

## 22. Google sign-in and a limit for write-ups

**Status: built and tested against a stand-in for Google. Real sign-in waits for the board's own Google client.**

- [x] Sending a write-up needs an `@iiitg.ac.in` Google account. Reading stays open. Without the Google settings, sending is off and the form says why.
- [x] One write-up per account in any 72 hours, held in the database. Deleting a write-up does not reset it.
- [x] Editors see the email Google verified. The name on the write-up can still be edited.
- [x] A draft stays in the tab through sign-in, a refusal or a reload.
- [ ] Create the Google client and try a real institute account and a personal one. Steps are in [BACKEND.md](BACKEND.md#set-up-google-sign-in).

## 23. Events and Resources at every screen scale

**Status: built and tested.**

- [x] Test both pages at 19 window sizes, including laptops at 125% to 200% scaling: no wire, pole or roof over words, no wire ending in mid-air, no broken address, no lone menu link.
- [x] Place the pole and wires by the layout instead of scaling them with the window. Words and machine stay side by side from 60rem.
- [x] Menu on phones in two rows of three, on every board page.
- [x] Scatter the homepage links unevenly over five wires.

## 24. Links to Instagram and other sites

**Status: built and tested.**

- [x] Board links in `/admin`, shown on the homepage and Team. Empty until the board adds its confirmed accounts.
- [x] Up to eight links for each club and Entropy. Programming, Mavericks and GDG now show all of theirs, as Technocrats did.

## 25. Student login button

**Status: built and tested against the stand-in for Google.**

- [x] A login at the top right of the homepage and every board page, using the Google sign-in from section 22. It returns to the page it was pressed on.
- [x] Signed in, it shows the student's name, email and a sign-out.
- [x] Event registration only through a logged-in account. The email comes from Google, never from the form.
