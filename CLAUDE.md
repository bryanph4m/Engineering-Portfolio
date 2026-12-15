# Engineer's Desk — Portfolio

The site is the Wikipedia-style simple view (`src/simple/`), rendering the content
in `src/content/portfolio.js`.

**The 3D desk mode is disconnected (since 2026-12-15).** `src/desk/`,
`src/documents/` and `src/ui/` are no longer imported or built. Do not read,
update, test or profile them, and don't keep desk-only constraints (page fit,
draw calls, desk figures) when changing content, unless the user asks to bring the
desk back. Its performance budget is archived in `tools/perf/BUDGET.md`.

## Content Rules (standing brief — every session follows these)

1. **Single source of truth.** All site content lives in `src/content/portfolio.js`.
   Never hardcode content into `src/simple/`. Make every content change in the
   shared file.
2. **No invented facts.** Projects may only come from real GitHub repos under
   `github.com/bryanph4m` or from the resume — never invent a project or a
   fact that isn't backed by one of those.
3. **The resume is authoritative** for experience, education, and skills:
   `public/assets/Bryan-Pham-Resume.pdf`. If site copy conflicts with it, the resume wins.
4. **LinkedIn is manual by design** — a static link plus manually maintained fields.
   No automated LinkedIn fetching or scraping, ever.
5. **Auto-managed vs manual fields.** Auto-managed project data (refreshed by the
   GitHub sync: language, stars, dates, raw repo description) lives only under a
   project's `github: { … }` sub-object in `portfolio.js`. Everything else —
   `name`, `category`, `summary`, `highlight`, `specs` — is manual editorial copy
   that automated tooling must never overwrite.
6. **Drafts, not deploys.** All content tooling proposes drafts for review: mark
   generated entries with `// REVIEW:` and unknowns with `TODO`. Nothing
   auto-commits, auto-pushes, or auto-deploys.

## Content commands

Three project-scoped slash commands live in `.claude/commands/` (version-controlled,
invoke-only — they never fire autonomously): `/sync-content`, `/draft-project`,
`/check-site`. Usage details are in README.md § "Content commands".
