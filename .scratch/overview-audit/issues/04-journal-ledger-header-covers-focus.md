# Journal ledger header covers a focused row

Status: needs-triage
Type: task

Found while building [S7](../state.md). The page scrollport now reserves the site header (`scroll-padding-block-start` in `apps/next/src/app/styles.css`), so a focused Journal row never lands under it. The ledger's own sticky column header (`apps/next/src/client/journal/ledger.css:53-60`, `.journal-ledger .jr-head`, a 40px row pinned at `--ledger-sticky-top` under the site header) can still cover the top of a focused row, for example after arrow-key navigation upward. The overlap predates the audit and was out of its scope.

Acceptance: moving focus up through the ledger by keyboard, and jumping to a row by link, leaves the focused row fully below the sticky column header at desktop and phone widths; sorting and selection are unchanged. Record the rule in ADR 0013 ("Journal list, URL and detail sheet").
