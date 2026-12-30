# Homepage motion

[HomepageMotion](../src/homepageMotion.ts) runs GSAP ScrollTrigger and SplitText after hydration. The [stylesheet](../src/site.css) handles cable signals, article arrivals and focus. Links within a page scroll with [pageJump](../src/pageJump.ts).

## Text and artwork

The character formations on [s1d labs](https://labs.s1d.me/) inspired the flowing club art. This implementation uses the site's original ASCII and ordinary HTML text.

- On entry, the title rises letter by letter and the down arrow fades in. The ten cable links fade in sequence on wide screens. Returning from below the header replays the sequence.
- Text waits until it is 10–14% inside the viewport. `onEnter()` sets that line and caps it just before the end of the page, so the footer always finishes. Scrolling back above a block resets it.
- Section titles rise by character and paragraphs by word, from fully transparent. Each sequence runs on its own clock, even when scrolling stops.
- Prompts type themselves out with a stepped `clip-path`. Club divider lines draw from the left as the article scrolls in.
- `flowArtwork()` turns text into other text. Letters of “four clubs” stream down to form the first ASCII drawing, and each drawing streams into the next. Characters switch from the source glyph to their own halfway. They pass behind the club text and dim further on narrow screens. The word entropy drops its decaying copies straight down. Each flow starts at the bottom of the viewport and ends just before the drawing reaches its resting place, set by `restLine()`, so no drawing is left half formed when the section fills the screen. It reverses on upward scroll. Whitespace preserves the original columns.
- Club names, the Entropy heading, announcement and address lift 32px. Festival activities, directory entries and contact rows arrive 70ms apart. Interactive rows fade in place. Focus restores full opacity immediately.
- The terminal brightens from 15% to full opacity over 0.8 seconds. It does not move, because a link that moves between press and release loses the click. New output prints line by line with a stepped `clip-path`.
- Section and footer guides brighten from 55% opacity to full as the section top moves from the bottom to 60% of the viewport. The scrub reverses on upward scroll.

## Campus depth

The header is drawn in code in [page.tsx](../src/app/page.tsx), in units of a 1440 × 957 picture. The hills, city and street are image layers from the original artwork. The sun sits right of the pole. Each layer continues behind the one in front, so movement never opens a gap.

- On load the sun rises over two seconds while the hills and city settle and the birds fly in. These tweens use `yPercent`.
- While the header scrolls away, `depths` sets how far each layer sinks. The sun travels furthest and sets behind the hills. The street, pole and wires stay still. These tweens use `y`, so both effects can overlap.
- The birds climb to the right, the title fades and the woven border slides by exactly one pattern repeat.
- The Gymkhana poles rise 14px until the directory top reaches 35% of the viewport. The short rise keeps the wires above the board headings.

Birds glide on the right of the pole and others sit on its wires. Keep both clear of the links and the sun.

## Campus cables

The links are scattered unevenly over the wires on purpose. Clubs are on two wires on the left. Board pages are on three wires on the right. `linkWires` in [page.tsx](../src/app/page.tsx) sets the wires and where each link sits. At 48rem and below there is no room for both sides, so all ten are hidden and the list under “on the wire” leads there instead. `along()` places each link on its curve. Each link opens its page. Names are always visible, and each link has a 44px target. Only links get a diamond. Never put one on a wire as decoration.

The `signal` keyframes move crimson dashes from each diamond to the pole without stopping. The dash pattern repeats every 1.8 seconds, so the loop has no seam. Hover or keyboard focus enlarges the diamond and lights its whole cable. Overhead wires on the club pages repeat their pulse too. Reduced motion stops the current. The down arrow and the club links in the terminal and the Gymkhana list scroll with `pageJump.ts`, described below. The intro or club copy lands in the center of the viewport. Use the top edge for content taller than the viewport and for the Clubs section heading. The destination article plays `receive` for 0.55 seconds along the guide and `arrival` for 0.65 seconds on its heading. With reduced motion, the same destination appears immediately and the static highlight remains.

Jumping to Clubs or a club holds the destination and following reveals at their finished frames, including ASCII art and dividers. Once the destination leaves the bottom of the viewport on an upward scroll, the regular reveals replay on the next pass.

## Club pages

Each page tells one story: a signal runs along the overhead wire into the machine and starts it. Load entrances are CSS in each club's stylesheet under [src/clubs](../src/clubs). Scroll effects are GSAP in [clubMotion.ts](../src/clubs/clubMotion.ts). Both run only without reduced motion.

- **Between pages:** links load real documents. [transitions.css](../src/transitions.css) opts into cross-document view transitions, so the old page slides up and the next follows it. Returning home reverses the direction. Browsers without support follow the link normally.
- **Shared footer:** the woven band slides, the live stretch of cable draws towards the next stop and a pulse repeats along it. All ten pages form one loop, from Programming to Write-ups and round again. Five poles show, or three on a phone, with this page in the middle. `roll()` slides the strip from the page you came from, for at most two poles.
- **Programming:** paper feeds out of the printer and the banner prints by row. Text prints by column and program output prints by row. Choosing a language fades the paper to its color in 0.35 seconds, through the registered `--band` and `--tone` properties. The printer lamp turns amber while a program runs.
- **Technocrats:** the title sprays on and two parts snap off the frame. Steps assemble on scroll. A complete robot wakes, nods and waves. Parts follow the pointer while dragged, with only their own target showing, and spring to the robot or back to where they started.
- **Mavericks:** contours spread from the global minimum, then a marble rolls. The route card marble follows the scroll.
- **GDG:** overhead plugs drop in, sockets ring and the visitor's cord connects. The plug can be dragged and snaps to the socket under it, or swings back. The four desk switches slide and fade the member sockets to another palette. The gamosa plug waits outside its socket. Push it in, or press “Join the chapter”, and it lines up with the hole, goes in until its collar covers the hole and stays for 0.6 seconds before [LineIn](../src/clubs/LineIn.tsx) follows the link. Let go less than a third of the way in and it slides back out.
- **Links within a page:** [pageJump](../src/pageJump.ts) scrolls to the target in 0.8 seconds, on the homepage too. It follows a target that is still moving, and stops when the visitor scrolls, presses a key or clicks. Native smooth scrolling is not used, because the browser can drop it when it starts just as another scroll ends. Opening a page part way down, and the back button, stay instant.

The programming sheet moves during load, so ScrollTrigger refreshes when `feed` ends. Marble and cord timers check reduced motion before starting.

## Board pages

Shared motion lives in `board()` in `clubMotion.ts` and at the end of `board.css`. Prompts type, headings rise letter by letter and lists marked `data-stagger` arrive in order.

- **Entropy:** 1,000 or so squares drift from their letter to a fixed random place. The seed is fixed so the server and browser draw the same word.
- **Events:** the static redraws every 90 ms and pauses offscreen. Each empty month brings the figure closer.
- **Projects:** lights fade per floor and reveal blinds, some with someone behind them. The basement door swings open about its left jamb when it scrolls into view and closes when it leaves the bottom of the window.
- **Team:** the eye follows the pointer and blinks every five seconds. Cameras sway on the wire.
- **Write-ups:** the three sheets in the header sway from their pegs. The cards below stay still, so their links are easy to press.
- **Resources:** the chosen item falls into the hatch. Each group arrives as 0s and 1s, once, in about two seconds. They run along the group's wire, drop down their column and turn into the characters of the text. They are drawn on a canvas over the real text, which is only transparent until then, so links work and screen readers can read it throughout. Keyboard focus finishes a group at once, and a search or a new window size finishes them all.

The woven band on Events, Projects and Resources is generated from the current choice by `weave.tsx`. With reduced motion everything still works but changes at once.

## Section sizing

Each section is as tall as its content. Do not give sections a viewport height. On club and board pages `--pad` sets the space above and below, from 56px on phones to 100px on wide screens. The homepage uses 5.5rem on desktop, 4rem on tablets and 3rem on phones, and its text scales with the window height above 56rem.

These heights still follow the window, so a whole drawing stays in view while you use it:

- The homepage campus and the Mavericks map, which are never taller than their artwork.
- The robot kit, the GDG switchboard, the television, the team monitor and the resource machine.
- The Entropy sliders and the woven strip under its title.

The homepage terminal, the program output and the marble status keep a fixed or minimum height so new text does not move the page.

## Poles

`Poles.tsx` draws the masts and three wires for both the Gymkhana directory and the club strip at the foot of each page. Wires start at the crossarms and hang below them. In the strip each pole ends on the top tip of its page's diamond, and the red stretch and its pulse follow the top wire behind the masts.

`Overhead.tsx` draws the pole on Events and Resources. It stands in the gap between the words and the machine at a fixed size, so window size and display scaling never move it onto the text. Below 60rem the page stacks and the pole is hidden.

In every scene draw wires first, then `.pulse`, then the pole, so signals pass behind shafts, crossarms and braces. The homepage pole is its own `data-layer="pole"` above the cable signals.

## Reduced motion

Keep effects inside the `gsap.matchMedia()` callback for `prefers-reduced-motion: no-preference`. Switching to reduced motion reverts the tweens and triggers immediately. CSS defaults to full opacity. The layout effect calls `media.revert()` on unmount.

## Extending the base

Keep the sky, street and wires still, because the cable links sit on them. Preserve the address, history and focus of links within the page, and immediate access to controls. Update this file with each effect.

Run `pnpm build` then `pnpm test`. At 1440px and 390px, scroll both ways, tab into the terminal during entry and run `help`. Check the solid underline and all four `cat` shortcuts. Toggle reduced motion during a reveal and reload with it enabled. Check that the page stays readable and focus stays put.
