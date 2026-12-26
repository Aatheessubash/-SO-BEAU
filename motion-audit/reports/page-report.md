# Route inventory

| ID | Route | Layout and interactions | Coverage |
|---|---|---|---|
| H | / | Sticky header, skip link, hero links, fit grid and carousel, About and FAQ disclosures, contact preview, footer | Chrome and Edge layout, Chrome mouse, touch and keyboard |
| M | /men | Gallery, five colours, six sizes, quantity, fit switch, two product disclosures, measurement, bag and direct checkout | Chrome and Edge layout, Chrome purchase preview, variant loading, error and recovery |
| W | /women | Shared gallery and purchase flow, query-selected variant, browser history | Chrome and Edge layout, Chrome zoom, sizes, rapid inputs and interruption |
| X | /unknown-fit | Framework 404 with no shopping controls | Chrome and Edge rendering |

The three store routes share mobile navigation, search, policy dialogs, cart, order preview and footer. The two product routes share the same component. Tests exercise shared behaviour on representative routes. The measurement guide is reachable from product options and contact FAQs. No account, server checkout, table, dashboard, sorting or dropdown is implemented.

| Page | Baseline failed assertions | Retest failures | Follow-up failures |
|---|---:|---:|---:|
| H | 9 | 0 | 0 |
| M | 10 | 0 | 0 |
| W | 7 | 0 | 0 |
| X | 0 | 0 | 0 |

Shared issues are deduplicated in bugs.md. See responsive-matrix.csv for exact viewport rows.
