# Homepage motion

[HomepageMotion](../src/homepageMotion.ts) runs GSAP ScrollTrigger and SplitText after hydration. The [stylesheet](../src/site.css) handles cable signals, article arrivals and focus. The site uses native scroll and fragment links.

## Text and artwork

The character formations on [s1d labs](https://labs.s1d.me/) inspired the flowing club art. This implementation uses the site's original ASCII and ordinary HTML text.

- On entry, the title rises letter by letter and the down arrow fades in. The four cable dots fade in sequence. Returning from below the header replays the sequence.
- Text waits until it is 10–14% inside the viewport. `onEnter()` sets that line and caps it just before the end of the page, so the footer always finishes. Scrolling back above a block resets it.
- Section titles rise by character and paragraphs by word, from fully transparent. Each sequence runs on its own clock, even when scrolling stops.
- Prompts type themselves out with a stepped `clip-path`. Club divider lines draw from the left as the article scrolls in.
- `flowArtwork()` turns text into other text. Letters of “four clubs” stream down to form the first ASCII drawing, and each drawing streams into the next. Characters switch from the source glyph to their own halfway. They pass behind the club text and dim further on narrow screens. The word entropy drops its decaying copies straight down. Each flow starts at the bottom of the viewport and ends just before the drawing reaches its resting place, set by `restLine()`, so no drawing is left half formed when the section fills the screen. It reverses on upward scroll. Whitespace preserves the original columns.
- Club names, the Entropy heading, announcement and address lift 32px. Festival activities, directory entries and contact rows arrive 70ms apart. Interactive rows fade in place. Focus restores full opacity immediately.
- The terminal brightens from 15% to full opacity over 0.8 seconds. It does not move, because a link that moves between press and release loses the click. New output prints line by line with a stepped `clip-path`.
- Section and footer guides brighten from 55% opacity to full as the section top moves from the bottom to 60% of the viewport. The scrub reverses on upward scroll.

## Campus depth

The header stacks transparent layers cut from [campus.png](../public/campus.png): sun, birds, two hill ranges, city and street, over a repeating sky texture. Each layer continues behind the one in front, so movement never opens a gap. Their positions live in [site.css](../src/site.css) as percentages of the 1440 × 957 artwork.

- On load the sun rises over two seconds while the hills and city settle and the birds fly in. These tweens use `yPercent`.
- While the header scrolls away, `depths` sets how far each layer sinks. The sun travels furthest and sets behind the hills. The street, pole and wires stay still. The pole stands 40 artwork units left of where campus.png draws it, and the wires on both sides are stretched to meet it. These tweens use `y`, so both effects can overlap.
- The birds climb to the right, the title fades and the woven border slides by exactly one pattern repeat.
- The Gymkhana poles rise 14px until the directory top reaches 35% of the viewport. The short rise keeps the wires above the board headings.

The campus street layer masks the two lower wire arches. The pole braces meet the mast and two leads run from the top crossarm to the hanging transformer. Gymkhana’s wires run edge to edge. Its masts and centered columns sit beyond the guide.

The campus trims empty sky above the wires. The artwork and title move up by the same amount, keeping the title below the wires and the desktop buttons on their original cables. Below 42rem the artwork also crops around the pole at its true proportions, with the sun moved clear of the two-line title.

## Campus cables

The header in [page.tsx](../src/app/page.tsx) pairs each club link with a path in the 1440 × 957 artwork coordinate system. Each diamond sits on a separate wire at every width, with no visible name at rest. Hover or keyboard focus shows the name on devices with a pointer. Its link keeps an accessible name and a 44px target. At 42rem and below, a second position on the same wire keeps each diamond inside the cropped view.

The `signal` keyframes move crimson dashes from each diamond to the pole without stopping. The dash pattern repeats every 1.8 seconds, so the loop has no seam. Hover or keyboard focus enlarges the diamond and lights its whole cable. Overhead wires on the club pages repeat their pulse too. Reduced motion stops the current. The down arrow and internal club links use smooth native fragment navigation. The intro or club copy lands in the center of the viewport. Use the top edge for content taller than the viewport and for the Clubs section heading. The destination article plays `receive` for 0.55 seconds along the guide and `arrival` for 0.65 seconds on its heading. With reduced motion, the same destination appears immediately and the static highlight remains.

Jumping to Clubs or a club holds the destination and following reveals at their finished frames, including ASCII art and dividers. Once the destination leaves the bottom of the viewport on an upward scroll, the regular reveals replay on the next pass.

## Club pages

Each page tells one story: the crimson signal lands on the overhead wire, runs into the machine and starts it. Load entrances are CSS in each club's stylesheet under [src/clubs](../src/clubs). Scroll effects are GSAP in [clubMotion.ts](../src/clubs/clubMotion.ts). Both run only without reduced motion.

- **Between pages:** links load real documents. [transitions.css](../src/transitions.css) opts into cross-document view transitions, so the old page slides up and the next follows it. Returning home reverses the direction. [SignalHandoff](../src/clubs/SignalHandoff.tsx) gives the clicked link's diamond the `signal` name on `pageswap`, and it flies to the wire on the next page. Browsers without support follow the link normally.
- **Shared footer:** the woven band slides, the live stretch of cable draws towards the next stop and a pulse repeats along it. The clubs run from Programming to GDG and the board pages from Entropy to Resources. The last stop has no live stretch and links home instead.
- **Programming:** paper feeds out of the printer and the banner prints by row. Strips unfold crease by crease, text prints by column and the judge types its example once.
- **Technocrats:** the title sprays on and two parts snap off the frame. Steps assemble on scroll. A complete robot wakes, nods and waves. Parts follow the pointer while dragged, with only their own target showing, and spring to the robot or back to where they started.
- **Mavericks:** contours spread from the global minimum, then a marble rolls. The route card marble follows the scroll.
- **GDG:** overhead plugs drop in, sockets ring and the visitor's cord connects. The plug can be dragged and snaps to the socket under it, or swings back. The four desk switches slide and fade the member sockets to another palette. Scrolling pushes the gamosa plug towards its socket. Pressing “Join the chapter” seats its tip for 0.6 seconds before [LineIn](../src/clubs/LineIn.tsx) follows the link.

The programming sheet moves during load, so ScrollTrigger refreshes when `feed` ends. Judge, marble and cord timers check reduced motion before starting.

## Board pages

Shared motion lives in `board()` in `clubMotion.ts` and at the end of `board.css`. Prompts type, headings rise letter by letter and lists marked `data-stagger` arrive in order.

- **Entropy:** 1,000 or so squares drift from their letter to a fixed random place. The seed is fixed so the server and browser draw the same word.
- **Events:** the static redraws every 90 ms and pauses offscreen. Each empty month brings the figure closer.
- **Projects:** lights fade per floor and reveal blinds, some with someone behind them. The basement door swings open about its left jamb when it scrolls into view and closes when it leaves the bottom of the window.
- **Team:** the eye follows the pointer and blinks every five seconds. Cameras sway on the wire.
- **Resources:** the chosen item falls into the hatch.

The woven band on Events, Projects, Team and Resources is generated from the current choice by `weave.tsx`. With reduced motion everything still works but changes at once.

## Section sizing

Each section is as tall as its content. Do not give sections a viewport height. On club and board pages `--pad` sets the space above and below, from 56px on phones to 100px on wide screens. The homepage uses 5.5rem on desktop, 4rem on tablets and 3rem on phones, and its text scales with the window height above 56rem.

These heights still follow the window, so a whole drawing stays in view while you use it:

- The homepage campus and the Mavericks map, which are never taller than their artwork.
- The robot kit, the GDG switchboard, the television, the team monitor and the resource machine.
- The Entropy sliders and the woven strip under its title.

The homepage terminal, the judge log and the marble status keep a fixed or minimum height so new text does not move the page.

## Poles

`Poles.tsx` draws the masts and three wires for both the Gymkhana directory and the club strip at the foot of each page. Wires start at the crossarms and hang below them. In the strip each pole ends on the top tip of its page's diamond, and the red stretch and its pulse follow the top wire behind the masts.

In every scene draw wires first, then `.pulse`, then the pole, so signals pass behind shafts, crossarms and braces. The homepage pole is its own `data-layer="pole"` above the cable signals. `WireNode` puts a still diamond on a wire. Take its position from the curve, and keep it clear of poles, headings and the edge of the screen.

## Reduced motion

Keep effects inside the `gsap.matchMedia()` callback for `prefers-reduced-motion: no-preference`. Switching to reduced motion reverts the tweens and triggers immediately. CSS defaults to full opacity. The layout effect calls `media.revert()` on unmount.

## Extending the base

Keep the sky, street and wires still, because the cable links sit on them. Preserve native fragment navigation and immediate access to controls. Update this file with each effect and [Home.fig](Home.fig) when the static design changes.

Run `pnpm build` then `pnpm test`. At 1440px and 390px, scroll both ways, tab into the terminal during entry and run `help`. Check the solid underline and all four `cat` shortcuts. Toggle reduced motion during a reveal and reload with it enabled. Check that the page stays readable and focus stays put.
