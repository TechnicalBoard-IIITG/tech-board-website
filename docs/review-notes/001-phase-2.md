# Phase 2 homepage review

## Changes and rationale

The homepage reads local club and event data so the terminal works without a server. GitHub Actions builds the app and tests the production files in Chromium. The [deployment guide](../DEPLOYMENT.md) keeps hosting under college control.

## Task 2.1 browser and design checks

Eight post-build characterization tests passed at first run. They cover keyboard navigation, nine destination URLs, terminal shortcuts, literal input, clearing history and layout at 320, 390, 768 and 1440 pixels. They do not check external site availability or other browser engines.

Independent review found low contrast on four Gymkhana club links. A new test failed at 4.277:1 against the WCAG AA minimum of 4.5:1. Darkening the technical column to `#710d25` in CSS and [OpenPencil](../Home.fig) raised contrast to 4.736:1. Re-review approved the fix. The production build and all nine tests passed.

The design reopened with seven sections and 176 editable text layers. Its export was compared with the desktop page. The mobile layout was checked separately.

## Task 2.2 release checks

The initial [PR #1](https://github.com/TechnicalBoard-IIITG/tech-board-website/pull/1) CI run passed. At review time, the final merge and main branch check were pending. No production deployment was attempted.

## Before publishing

Confirm preview ownership in the college Vercel workspace, check the directory links on a phone and verify upcoming dates and coordinator names with the board. Unconfirmed details remain marked “To be announced.”
