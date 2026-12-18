# Independent QA Report Analysis — 17 Dec 2026 (Zain order 23:43 PKT)

Report audited: ToolForgeHub_Full_QA_Report_2026-12-17.md (8 batches, 121 tools).
Every finding verified against our code/queue before accepting.

## Verdict counts
- New valid, FIXED in source tonight: 7 finding groups (BUG-001, 005/011, 006, 009, 010, SEC-001, A11Y-001)
- Already queued/planned: SEC-003 CSP (Domain-Day headers), PERF-001 bundle splitting (Stage A/B done, further splitting queued), tax-year tools (observation list), UX-004 13 server-step tools (honest notices, build-or-badge queued)
- Already fixed before report snapshot reached us: UX-001 internal homepage copy (removed 17 Dec evening, Fri sync)
- Not valid: PRIV-001 (cdnjs already disclosed in privacy page, verified in code)
- Queued new low items: SEC-002 pdf.worker integrity/self-host, BUG-003 character counter segmenter, BUG-004 scanned-PDF OCR wording, UX-002 image OCR worker reuse, QA-001 empty-catch audit, BUG-008 unused helpers, UX-005 running-pace disclaimer, DOC-001 README count

## Fixes done (source, three-layer retest 94/94, verify 121/121, Fri 16:00 sync bundle)
1. BUG-001 dedupe prototype data loss: Set/Map; class sweep clean elsewhere.
2. BUG-010 pregnancy due date: worse than reported (wrong output box + undefined var, no result shown); now own slug, correct output, brief fixed.
3. BUG-006 AI token counters: fallback labelled estimate + warning in report, 25 languages.
4. BUG-009 tokenizer retry: promise reset on failure, subpath-unsafe fallback removed.
5. BUG-005/011 strict numeric parsing: shared tfhParseNum, 92 user-input sites, 39 tool files; 100abc rejected, 1,000 accepted; tokens label swap, pages decimal, fractional requests rejected, <$0.0001 display.
6. SEC-001 window.open noopener; also fixed share blocked-detection false toast on every share.
7. A11Y-001 skip-to-main link all 138 pages, 25 languages.

## Honest limits
jsdom retest only; real-phone/Safari/share-sheet unverified. type=number fields blank commas in browser; input-type sweep queued as separate decision. CSP + pdf.worker integrity queued, not rushed. Nothing live until Fri 16:00 sync + Zain Approve tap.
