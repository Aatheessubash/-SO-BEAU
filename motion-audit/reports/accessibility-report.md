# Keyboard and accessibility

DOM and Playwright observations on Chrome. Edge received the layout and heading checks. These checks do not certify WCAG conformance.

- Skip link reaches main. Tab and reverse Tab moved between the guide controls. Escape interrupted the opening menu. Returning from Add and removing the last item retained a useful focus target.
- Mobile arrow keys now move focus to the active link and pause autoplay. Reduced motion retains manual previous and next. Checked thumbnail hover with both no transform and an equivalent identity matrix accepted.
- Search count is exposed via a status region. Both preview forms handle invalid phone and email, required and space-only values, retain edits and focus the review heading.
- Keyboard focus and status work relates to WCAG 2.4.3, 3.3.1 and 4.1.3. Desktop target sizes increased from 22 to 44 CSS pixels. Spacing exceptions mean the earlier measurement alone does not establish a WCAG 2.5.8 failure.
- Tested reflow to 320 px and a 640 px viewport with enlarged root text. Physical screen readers, full contrast analysis, magnifier behaviour and browser-level zoom were not tested. No axe dependency was installed.
- See UI-002, UI-003, UI-005 through UI-009 and the [matrix](test-matrix.csv).
