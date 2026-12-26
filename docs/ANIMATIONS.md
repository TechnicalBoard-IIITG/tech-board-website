# Homepage motion for Tahoor and future agents

Tune the three effects in [homepageMotion.ts](../src/homepageMotion.ts). [App](../src/main.tsx) sets them up in a layout effect. [site.css](../src/site.css) controls the guide and terminal opacity, including keyboard focus.

| Target | Trigger | What to tune |
| --- | --- | --- |
| `.intro h1` | Once when the heading enters the viewport | Starts 8px below its resting position at 55% opacity. Adjust `y`, `opacity`, `duration` (0.42 seconds) or `ease` (`power2.out`). The tween clears its inline transform and opacity when it finishes. |
| `.terminal` | Once when the terminal enters the viewport | `--terminal-opacity` rises from 0.82 to 1 over 0.36 seconds. The terminal stays still. Focus anywhere inside immediately gives it full opacity. |
| Section and footer guides | Each section’s top moves from the viewport bottom to 60% down the viewport | `--guide-opacity` rises from 0.55 to 1 on the existing vertical `::before` line. Adjust the starting opacity or end position. `scrub: true` follows scrolling in either direction. `clamp` keeps the end reachable near the footer. |

The heading and terminal have separate triggers so the stacked phone layout works even when the terminal starts offscreen. The guide stays connected through Gymkhana and the footer.

## Reduced motion

Keep effects inside the `gsap.matchMedia()` callback for `prefers-reduced-motion: no-preference`. Switching to reduced motion reverts the tweens and triggers immediately. CSS defaults to full opacity. The layout effect calls `media.revert()` on unmount.

## Extending the base

Try a shorter heading lift or a softer guide change first. If a new section needs emphasis, try its existing prompt label. Keep the sky, skyline, wires and woven border still. Preserve native scrolling, anchor jumps and immediate access to controls. Update this file with each effect and [Home.fig](Home.fig) when the static design changes.

Run `npm run build` then `npm test`. At 1440px and 390px, scroll both ways, tab into the terminal during entry and run `help`. Check the solid underline and all four `cat` shortcuts. Toggle reduced motion during a reveal and reload with it enabled. Check that the page stays readable and focus stays put.
