# softly. — Apology Writing Studio (V2)

**Software Engineering final project • Salim Habib University • Section C3B**

**Team:** Ramza Naz (F25CSC053), Ahmed Raza (F25CSC085), Tabassum Batool (F25CSC091)

Softly is the rebuilt Apology Generator. Users describe what happened, choose a relationship, tone, length, language and delivery format, compare three paragraph-style drafts, edit one, review its six writing elements, preview revision suggestions, and save or print their letter.

## Quick start (Windows)

1. Extract the ZIP. Open the inner `Apology_Studio_V2_FINAL` folder.
2. Install Node.js LTS from https://nodejs.org/ if `node -v` does not work.
3. Double-click `START_WINDOWS.bat`. The browser opens automatically. Or open Command Prompt in the folder and run `npm start`.
4. If needed, open **http://localhost:3000** manually. Leave the black command window open while using the app.
5. To run automated tests: `npm test`.

No `npm install` is necessary: the app uses only built-in Node.js modules.

## What is implemented

- Three distinct paragraph-style drafts: clear/accountable, gentle/thoughtful, repair/next steps.
- Five sample situations, custom recipient, incident, impact and **optional real next step**.
- Relationship: friend, family, teacher, colleague, customer, other.
- Tone: sincere, warm, formal, calm. Length: short, medium, detailed.
- Format: personal text, email, letter, spoken. Language templates: English, Roman Urdu and Urdu script.
- Six-element **heuristic** review: regret, explanation, responsibility, repentance/change, repair, forgiveness/respecting response.
- Revision previews with balanced, warmer, professional or concise emphasis. The original editor text stays unchanged until accepted.
- Copy, browser Print → Save as PDF, local saved-draft create/update/reopen/delete, and in-app reminders (no background notifications).
- Session separation using a random HttpOnly cookie; drafts stored locally in `data/drafts.json` (automatically created, ignored by Git).
- Responsive cream/blush interface, semantic labels, visible focus styles.
- `npm test`: a new **15-test** API/generator suite. See `documentation/02_Test_Report_V2.md` for verified scope and limitations.

## Critical honesty / limitations

The default engine is **offline rule-based**, not a trained generative AI model. Better paragraph flow and three meaningful structures come from transparent writing templates. An optional server-side Anthropic integration exists in `backend/ai-service.js` but needs `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` and was **not tested live** in this package. English input is not automatically translated into Urdu; the selected template language changes its fixed phrases but preserves user-entered facts. Automated writing checks are suggestions, **not evidence of sincerity**. JSON/session storage is educational, not production security or high-load database storage. The project listens on local-only 127.0.0.1; a GitHub link is **not a hosted web app**.

## Core files

```
frontend/index.html          UI forms, preview, editor, review, library
frontend/styles.css          Responsive cream/blush layout
frontend/app.js              Browser interactions and API requests
backend/server.js            HTTP routes, input validation, session cookie, static assets
backend/generator.js         Offline multilingual paragraphs, checklist, revision engine
backend/storage.js           Local JSON CRUD and reminders
backend/ai-service.js        Optional provider with offline fallback
...
testing/app.test.js          15 automated API/generator tests
documentation/01_Current_SRS_V2.docx   Updated SRS — open this FIRST
screenshots/                 Verified UI captures (plus responsive layout capture)
```

## API quick list

- `GET /api/health`, `GET /api/situations`
- `POST /api/generate`, `POST /api/checklist`, `POST /api/improve`
- `GET/POST /api/drafts`, `PUT/DELETE /api/drafts/:id`
- `POST/DELETE /api/drafts/:id/reminder`, `GET /api/reminders/due`

## Upload to GitHub

Upload the **contents of the extracted folder** into the repository root (not only the ZIP file). Preserve `frontend/`, `backend/`, `documentation/`, `testing/`, `screenshots/` and `.github/workflows/`. Do **not** upload `.env`, API keys, or `data/`. Make sure `README.md` and `package.json` are visible at the root. Then run `npm test` and capture the output. This download does not update your GitHub repository automatically.

**GitHub repository to update:** https://github.com/Ahmed-studio-dev/apology-generator-se-project

## Requirements compatibility

The updated `documentation/01_Current_SRS_V2.docx` retains the original **14 functional requirements, 8 non-functional requirements, and 14 user stories**, with clarified V2 thresholds and added optional action input. Older teacher-template reports are preserved under `documentation/archive_v1/` as historical versions, and should not be cited as the current test count.
