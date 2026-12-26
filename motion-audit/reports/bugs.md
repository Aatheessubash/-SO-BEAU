# Findings and retests

Windows 11, local production server, fresh browser contexts. Chrome unless indicated. IDs refer to rows in [the test matrix](test-matrix.csv). Each row gives the route, test conditions and raw evidence path. Timestamps and browser versions are in the JSON files. P4 items are discretionary improvements.

## UI-001 · P2 · Bag flight

**Women · 1366×768** · app/store.tsx, app/style.css · Principles 6, 11, 12, 14, 15, 18

Double-click Add and separately press Escape 80 ms after adding. The drawer waited 845 ms and still opened after Escape. Its opening depended on the full animation.

**Implemented fix**  
Save immediately, shorten the arc, separate the 335 ms drawer timer and cancel it on Escape, a competing pointer action or history change.

**Expected result and verification**  
One item per double-click. The drawer opens promptly unless interrupted. Escape leaves the saved quantity intact. Resolved. Regression area — Cart timing / event ordering.

Evidence — before-089, before-092 → after-370, after-373.

## UI-002 · P2 · Bag focus

**Women · 1366×768** · app/shop.tsx, app/store.tsx · Principles 2, 8, 9, 19

Close after Add, then remove the last bag row. Focus returned to the body when the trigger became disabled or the focused row was removed.

**Implemented fix**  
Retain the Add trigger with aria-disabled and an action guard. Move focus to Close before removing a row.

**Expected result and verification**  
Keyboard users resume at Add or stay inside the drawer. Resolved. Regression area — Keyboard navigation.

Evidence — before-091, before-094 → after-372, after-375.

## UI-003 · P2 · Carousel keyboard focus

**Home · 390×844** · app/collections.tsx · Principles 8, 9, 15

Focus Men and press Right. The focused card became hidden from assistive technology as the next card moved in.

**Implemented fix**  
Disable the carousel’s automatic focus scrolling. Explicitly focus the selected link without scrolling when focus was inside the viewport.

**Expected result and verification**  
The visible card receives keyboard focus. External controls retain their focus. Resolved. Regression area — Swipe and keyboard.

Evidence — before-042 → after-323.

## UI-004 · P1 · Competing navigation

**Home · 1366×768** · app/store-link.tsx, app/style.css · Principles 6, 9, 15, 18

Activate Men then About immediately. A delayed push from the exit fade won and sent the user to /men.

**Implemented fix**  
Keep navigation under Next Link and use its pending state for a header progress line.

**Expected result and verification**  
The newer About intent wins. A delayed collection shows progress that clears on arrival. Resolved. Regression area — Route changes, anchors, history.

Evidence — before-095 → after-376.

## UI-005 · P2 · Form validation and review focus

**Home and Men · 390×844** · app/forms.tsx, app/style.css · Principles 6, 8, 9, 19

Submit spaces for the name, correct it, review and edit in both forms. Whitespace errors left focus on Submit. Replacing form content left focus on the body.

**Implemented fix**  
Use native field validity and focus the invalid control. Focus the review heading, then the first input on Edit.

**Expected result and verification**  
A keyboard user can correct, review and edit without searching for the active control. Resolved. Regression area — Contact and shipping previews.

Evidence — before-048, before-050, before-053, before-057, before-059, before-062 → after-329, after-331, after-334, after-338, after-340, after-343.

## UI-006 · P2 · Search feedback

**Home · 1366×768** · app/store.tsx · Principles 6, 10, 16

Type men navy, then an unmatched term. The result list changed without an announced result count. Query state lived on the entire store.

**Implemented fix**  
Give the search panel local state and a polite status containing the count.

**Expected result and verification**  
Filtering exposes a status to assistive technology and avoids rerendering the storefront for each keystroke. Actual speech requires a reader test. Resolved. Regression area — Search and deep links.

Evidence — before-073 → after-354.

## UI-007 · P3 · Navigation hit area

**All storefront routes · 1366×768 and 1920×1080** · app/style.css · Principles 8, 13

Measure the six desktop navigation anchors. Link boxes were 22 px high because the text line defined the target.

**Implemented fix**  
Centre the labels in at least 44 px and reposition the underline.

**Expected result and verification**  
All measured links clear the 24 px check. The 44 px design target is an ergonomic improvement, independent of spacing exemptions. Resolved. Regression area — Header clearance.

Evidence — before-025, before-030, before-035, before-151, before-156, before-161, before-191, before-196, before-201 → after-306, after-311, after-316, after-446, after-451, after-456, after-486, after-491, after-496.

## UI-008 · P3 · Reduced-motion hover

**Men · 1366×768** · app/style.css · Principles 4, 14, 18

Enable reduced motion and hover the first thumbnail. The transition was disabled but the thumbnail still snapped to 104% scale.

**Implemented fix**  
Keep hover and hidden-card transforms neutral under reduced motion.

**Expected result and verification**  
The effective hover transform is the identity matrix. Resolved. Regression area — Product and carousel states.

Evidence — before-096 → after-377.

## UI-009 · P1 · Unavailable or slow variant

**Men · 1366×768 and 390×844** · app/shop.tsx, app/store.tsx, app/style.css · Principles 6, 9, 13, 19

Delay or abort Men-black.webp, choose Black, then select another colour. The old navy photo remained as the background for Black. No busy state identified a slow selection.

**Implemented fix**  
Key the photo by colour, check node lifetime, show a busy label and clear the old photo on failure. Display the colour for failed gallery, search and bag thumbnails.

**Expected result and verification**  
Black is clearly pending or unavailable. A working selection recovers and late loads cannot overwrite it. Resolved. Regression area — Image loading, recovery and zoom.

Evidence — before-097, before-104 → after-378, after-399.

## UI-010 · P4 · Headline stability

**Home · 1366×768** · app/style.css · Principles 9, 17

Load the homepage in a fresh browser context and observe layout-shift sources. The hero copy moved during initial rendering. The likely contributor was a metric mismatch during font swap. The original sample still met the 0.1 budget.

**Implemented fix**  
Size-adjust the local Georgia fallback for both regular and italic text.

**Expected result and verification**  
The measured header region settles with less movement. Font availability can vary by device. Resolved. Regression area — Typography and reflow.

Evidence — before-021, before-147 → after-302, after-442.

## UI-011 · P4 · Scroll work

**Home · 1366×768** · app/store.tsx · Principles 6, 14, 18

Scroll 24 times by three pixels with section geometry instrumentation. The scroll handler read four rectangles per step, totalling 96 reads. This probe saw no React commits during these steps.

**Implemented fix**  
Cache section positions with ResizeObserver and update navigation state only at section boundaries.

**Expected result and verification**  
Zero section geometry calls during the repeated probe. Active links continue to track all four sections. Resolved. Regression area — Resizing and accordion expansion.

Evidence — before-098 → after-393.
