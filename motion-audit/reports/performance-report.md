# Performance and motion timing

Windows 11 build 22631. Production Next.js running on loopback. Playwright Chrome 159 and Edge 159, fresh contexts, unthrottled, no physical phones. One load per route, viewport and browser per phase. Tests shared the host with other browser work. Timings are diagnostic samples. No field INP or full-trace TBT claim.

| Observation | Before | After |
|---|---:|---:|
| Bag count updated after scripted Add | 4.3 ms | 8 ms |
| Native bag dialog opened after Add | 845 ms | 373.6 ms |
| Section rectangle reads over 24 scroll steps | 96 | 0 |
| Commits during those steps | 0 | 0 |
| Commits for ten typed characters | 10 | 10 |
| Chrome homepage shift sum at 1366×768 | 0.08270 | 0.00144 |
| Edge homepage shift sum at 1366×768 | 0.08270 | 0.00144 |

The bag timer is 335 ms. The measured opening includes scheduling, before the 260 ms drawer slide finishes. The count response remained fast. Search query state now lives under SearchPanel, keeping the store outside the update path. The instrumentation counts root commits, not individual renders. No reduction in commit count was observed. Event Timing samples include multiple events per interaction and have a 16 ms threshold. The hook and rectangle counter are confined to extra.mjs.

[Load samples](../performance/samples.csv) include provisional LCP, FCP, TTFB, navigation load, bytes, request counts, task durations over 50 ms, JS heap and DOM size through the observation window. The layout observer sums shifts without recent input until about 1.5 seconds after font readiness. This is a lab proxy for CLS. Measured LCP varied. For example, Chrome desktop home increased from 144 to 320 ms and the men's desktop sample from 320 to 600 ms. Host contention, caches and timing variability prevent attribution. All sampled load LCPs remained below 2.5 s. Repeat cold runs in isolation before setting performance budgets.

The hero curtain remains a one-time decorative entrance. Product reveal is 480 ms and colour change 380 ms. The repeatedly used purchase action provides instant feedback, with a 320 ms flight. Delay is independent of animation completion. Motion preferences suppress flight, autoplay, animated reveals and hover magnification. Product zoom remains available by explicit action.
