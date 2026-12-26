# SO BEAU · Motion and interaction audit

**Result** — 11 findings addressed across the shared storefront, including nine usability defects and two performance refinements. The initial run recorded 26 failed assertions in 281 checks. All 281 matched checks passed on retest, plus 14 follow-up checks. Counts include test repetitions across layouts, routes and browsers.

The largest change is in the shopping bag. It started opening in 374 ms versus 845 ms in the initial Chrome run. The selected product still flies to the bag. Escape cancels the drawer while preserving the saved item. A failed photo no longer leaves the previous colour on display.

[Findings and fixes](bugs.md) · [Test matrix](test-matrix.csv) · [Routes](page-report.md) · [Performance](performance-report.md) · [Accessibility](accessibility-report.md) · [Screenshots](visual-evidence.md) · [Release checks](fix-roadmap.md) · [Scorecard](scorecard.md)

## Review of all 19 principles

| # | Principle | Decision and evidence |
|---|---|---|
| 1 | Easing | Retained eased entrances and the bag arc. Used shorter eased colour and gallery reveals. |
| 2 | Origin awareness | Bag feedback travels from Add to the header. The shared drawer retains a consistent right edge and returns focus to its trigger. |
| 3 | Staggering | Kept sequential headline, menu and swatch entrances. Search results remain immediate on each keystroke. |
| 4 | Squash and stretch | Retained light press and size feedback. Removed thumbnail magnification under reduced motion. |
| 5 | Rubber banding | Tested swipe and wrap. Infinite looping has no end-stop to resist. Kept native scrolling in drawers. |
| 6 | Doherty threshold | Count feedback took 8 ms. Drawer opening began under 400 ms. |
| 7 | Anticipation | Button press and a pending route line signal intent without a blocking page fade. |
| 8 | Fitts’s law | Increased desktop link hit height to 44 px and checked header clearance. |
| 9 | Continuity | Kept variant choice between fits, repaired focus, protected against wrong photos and reduced hero shifts. |
| 10 | Hick’s law | Kept two fit choices, five colours and six sizes. Search gives a result count. |
| 11 | Follow-through | Kept a brief bag ripple and shortened the product flight. |
| 12 | Arcs | Independent horizontal and vertical easing retains a curved path to the bag. |
| 13 | Distinctiveness | Kept cobalt primary actions and outlined Buy Now. Added actionable failure feedback. |
| 14 | Timing | Repetitive actions mostly use 100–500 ms. Longer landing motion is decorative and does not block navigation. |
| 15 | Interruptibility | Checked competing routes, Escape during opening, rapid colour changes and search during bag flight. |
| 16 | Secondary action | The timer is independent of decorative motion. Selection cues and live feedback support the main action. |
| 17 | Depth | Kept the modal backdrop, floating photo and flat content hierarchy. Checked screenshots and sticky positioning. |
| 18 | Frequency | Removed the forced route delay, scoped search updates, and eliminated repeated section measurements on scroll. |
| 19 | Peak-end | Review and Edit restore logical focus. Confirmation states preserve the existing demo wording. |

## Scope and reproducibility

Chrome and Edge 159 on Windows, local production build. All three routes and the missing-route view were rendered. Playwright used temporary profiles and synthetic preview data. No payment, outbound contact or deployment. Browser layout and interaction checks were sampled as described in the matrix. A follow-up thumbnail fallback was verified separately after the main layout pass. Product image assertions compare the resolved pathname because the browser may normalise the URL. The hover check accepts a computed identity transform.

Run the production server on port 3077 and execute the scripts from the repository root, for example `node motion-audit/flows.mjs verification`. Use layout.mjs with verification chrome or verification msedge, then extra.mjs and final.mjs with verification. Use a new label to preserve evidence. Additional repository suites test.mjs, test-mobile.mjs, test-collections.mjs and test-carousel.mjs passed separately. Their assertions are outside the matrix count.

**Limits** — no real transactions, physical devices, screen readers, non-Chromium engines or field metrics. The site has no dashboard, table, sort control or dropdown. These are recorded separately from executed checks.
