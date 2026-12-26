# Phase 3 homepage motion review

The heading lifts slightly and the terminal brightens as each enters view. Separate triggers follow their stacked layout on phones. Scrolling adjusts the existing guide’s brightness while keeping it connected.

## Task 3.1 verification

Both new tests failed on the baseline because the intro and guide stayed at full opacity. After implementation, `npm run build` succeeded and all 15 Chromium tests passed. Running `help` preserved input focus and the solid underline.

With reduced motion enabled, full-page screenshots at 1440px and 390px matched the baseline byte for byte. Phone checks used browser emulation. Physical device behavior remains unverified.

Independent review approved the changes without findings.

## Handoff

The PR stays in draft for Tahoor. See the [animation guide](../ANIMATIONS.md) for tuning controls, reduced motion and extension ideas.
