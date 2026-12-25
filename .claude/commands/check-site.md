---
description: Read-only consistency and health check of site content — reports a pass/fail checklist, fixes nothing
allowed-tools: Read, Grep, Glob, WebFetch
disable-model-invocation: true
---

# /check-site — read-only consistency & health check

Diagnose and report ONLY. Do not edit, create, or delete any file. If something
fails, describe it precisely so the user can decide the fix.

Run these checks and report each as a ✅/❌ checklist item with specifics:

## 1. Links

- Collect every `href`/URL/path in `src/content/portfolio.js` (contact links, the
  `resume.pdf` path, any `github.url` fields, URLs inside specs).
- Internal paths (e.g. `/assets/…`): verify the file exists under `public/`.
- External URLs: verify they're well-formed; fetch each (WebFetch) and report ones
  that error or 404. Skip LinkedIn fetching per the Content Rules — check its URL
  shape only.
- Simple-mode cross-links: `npm run check:projects` covers the ids used by the Main
  Page (Work by field included) and the Experience table; every `research.entries[].id` and project `id` must be
  unique (they're DOM anchors).

## 2. Resume ↔ site consistency

Read `public/assets/Bryan-Pham-Resume.pdf` and compare with the `resume`, `profile`,
and `projects` exports: experience titles/orgs/dates, education, skills, award
wording, and that every project traces to the resume or a real `bryanph4m` repo.
Report each mismatch as a drift item.

## 3. No hardcoded content outside the shared file

- Grep `src/simple/` for content-shaped string literals: names, orgs, project
  names, claims, dates, URLs. Presentation strings (ARIA labels, UI labels) are
  fine; facts are not. Flag anything factual not read from `src/content/portfolio.js`.
- Known accepted exceptions: the link-preview image tags in `index.html` and the site
  address in `tools/prerender.jsx` (see README).
- The 3D desk (`src/desk/`, `src/documents/`, `src/ui/`) is disconnected: skip it.

## 4. The site reads the shared file

- Confirm `src/simple/SimpleMode.jsx` imports its content from `../content/portfolio`.
- Flag any leftover `// REVIEW:` or `TODO` markers in `portfolio.js` as pending
  review items.

## Output

A single checklist grouped by the four sections above, ✅/❌ per item, with file:line
specifics for every ❌, followed by a one-paragraph verdict. Never apply fixes.
