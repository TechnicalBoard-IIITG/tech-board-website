# Homepage motion

[HomepageMotion](../src/homepageMotion.ts) runs GSAP ScrollTrigger and SplitText after hydration. The [stylesheet](../src/site.css) handles cable signals, article arrivals and focus. The site uses native scroll and fragment links.

## Text and artwork

The character formations on [s1d labs](https://labs.s1d.me/) inspired the scattered club art. This implementation uses the site's original ASCII and ordinary HTML text.

- On entry, the navigation and four cable links fade in sequence. The institute name lifts, the title rises letter by letter, and the entrance link brightens. Returning from below the header replays the sequence.
- Section titles rise by character and paragraphs by word. Each sequence starts at the viewport edge and finishes on its own clock, even when scrolling stops. Scrolling back above a block resets it.
- Club ASCII and the trailing Entropy letters gather from scattered positions with a 0.35-second scrub between the viewport bottom and 55% of its height. Scrolling upward reverses the movement. Whitespace preserves the original columns.
- Prompts, club names, the Entropy heading, announcement and address lift 22px. Festival activities, directory entries and contact rows arrive 65ms apart. Interactive rows fade in place. Focus restores full opacity immediately.
- The terminal brightens from 45% to full opacity over 0.65 seconds. Shortcuts fade in when they enter the viewport. The terminal stays usable throughout.
- Section and footer guides brighten from 55% opacity to full as the section top moves from the bottom to 60% of the viewport. The scrub reverses on upward scroll.

## Campus cables

The header in [page.tsx](../src/app/page.tsx) pairs each club link with a path in the 1440 × 957 artwork coordinate system. Each diamond sits on a separate wire. The fourth wire is a static SVG curve. The phone crop uses the same coordinates. The link and its label share a target. Touch screens show the names continuously.

Hover or keyboard focus highlights the cable. The `signal` keyframes move a short crimson dash towards the pole in 0.65 seconds. Following a link uses the browser’s native fragment navigation. The destination article plays `receive` for 0.55 seconds along the guide and `arrival` for 0.65 seconds on its heading. These CSS animations run only with `prefers-reduced-motion: no-preference`. Reduced motion keeps the static highlight and visible focus.

## Reduced motion

Keep effects inside the `gsap.matchMedia()` callback for `prefers-reduced-motion: no-preference`. Switching to reduced motion reverts the tweens and triggers immediately. CSS defaults to full opacity. The layout effect calls `media.revert()` on unmount.

## Extending the base

Keep the sky, skyline, wires and woven border still. Preserve native scrolling, anchor jumps and immediate access to controls. Update this file with each effect and [Home.fig](Home.fig) when the static design changes.

Run `pnpm build` then `pnpm test`. At 1440px and 390px, scroll both ways, tab into the terminal during entry and run `help`. Check the solid underline and all four `cat` shortcuts. Toggle reduced motion during a reveal and reload with it enabled. Check that the page stays readable and focus stays put.
