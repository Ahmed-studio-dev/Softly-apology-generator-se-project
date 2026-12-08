# Version 2 Testing Report — 08 December 2026

## Automated test result

`npm test`: **15 passed, 0 failed** in the local Node.js test run.

Covers server startup, distinct multi-paragraph generation, repetition/grammar guard rails, length differences, language/format variation, tone/relationship/next step/name changes, invalid input, malformed/oversized JSON, six-element checklist, revision preview and sentence deduplication, revision focus options, presets, session-separated draft CRUD, real reminder-date validation and due retrieval, private-file static blocking.

## Visual/browser preview

The user-interface HTML/CSS were loaded in headless Chromium. JavaScript interactions were exercised via a locally forwarded backend request bridge because the container's browser blocks direct navigation to localhost. Screenshots in `screenshots/01` to `screenshots/04` show the new UI, generated options, editor/review and saved drafts. A 390px mobile layout capture (`screenshots/05`) had a measured document width of 390px (no horizontal overflow). This is useful preview evidence but **not** a substitute for testing real navigation, PDF printing, notifications, accessibility and browser portability on the user's laptop.

## Important scope of verification

No external AI service was called. Clipboard permission and browser Print to PDF were not end-to-end verified. No penetration test or high-load test was performed. The application is a local demonstration and is not certified for public hosting. Review actual apology language before sending because a deterministic template system cannot truly interpret emotional context.
