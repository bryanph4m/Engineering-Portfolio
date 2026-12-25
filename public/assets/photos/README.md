# Section photos (figures + polaroids)

Drop the photos that attach to content sections here, then list them in the
matching `photos: []` array in `src/content/portfolio.js`.

- A file at `public/assets/photos/mlr-launch-day.jpg` is referenced as
  `/assets/photos/mlr-launch-day.jpg` (everything under `public/` is served
  from the site root).
- Formats: `.jpg` or `.png` (the build reads their pixel sizes; it can't read
  other formats). Keep each file ≲ 500 KB.
- The desk polaroids crop to a **portrait ~4 : 5** opening (e.g. **1000 × 1250
  px**) — match that aspect so the polaroid photo isn't stretched. Simple-mode
  figures show the whole image at its own aspect, so any shape works there.

> Every file in this folder now fits the budget above — the three originals that
> did not (`mlr-team.jpg`, `mlr-launch-day.jpg`, `bryan-portrait.jpg`, together
> ~5.2 MB) were re-encoded to fit within 1000 × 1250, cutting the folder from
> ~6.2 MB to ~1.9 MB. The pre-encode originals are **not** in this repo; keep
> them wherever the photos are archived, since what lives here is now lossy.
>
> Anything dropped in later should be exported to fit **1000 × 1250** and ≲ 500 KB
> before it is committed. That is enough for a floated figure (280 CSS px) or a
> gallery image. A `layout: 'wide'` figure is up to 880 CSS px across, so export
> those, and drawings people will read at 100%, up to 2000 px wide.
>
> The desk also downscales every photo to a tier-appropriate cap before it
> reaches the GPU (`src/lib/photoTexture.js`), so *memory* is handled regardless.
> Only the download and decode scale with what's in this folder — that half is
> fixed here or not at all.

Each photo is one entry shared by both site modes, but used differently:

```js
{
  src:     '/assets/photos/mlr-launch-day.jpg', // path under /public
  title:   'Launch day',                        // simple mode: bold caption lead-in
  caption: 'The two-stage rocket on the pad.',  // simple mode: figure description
  date:    '2026',                              // simple mode: optional, muted
  credit:  'Mission Launch Rocketry',           // simple mode: optional attribution
  alt:     'A model rocket on a launch rail.',  // simple mode: <img> alt text (a11y)
  layout:  'wide',                              // simple mode: optional, see portfolio.js
  plate:   true,                                // simple mode: optional, for drawings on white
}
```

Where to list them:

| Array in `portfolio.js`      | Simple mode (Wikipedia figure) | Desk mode (polaroid)            |
| ---------------------------- | ------------------------------ | ------------------------------- |
| `profile.photos`             | About article                  | — (index card has no room)      |
| `projects[i].photos`         | that project's section         | pinned to the drawing's page(s) |
| `research.photos`            | Research article intro         | — (article-level only)          |
| `research.sheets[i].photos`  | that sheet's subsection        | pinned to the blueprint sheet   |

Desk mode pulls **only the image** — the polaroid never shows the title,
caption, date or credit. Those appear only on the simple-mode figure. Desk
polaroids ride the same pagination as the text: a photo on an already-full page
flows onto the next sheet, and multiple photos on one section stack without
overlapping.

Until a listed file exists (or if one fails to load), **both modes show a clear
placeholder** in its place — a painted "photo goes here" polaroid on the desk,
a hatched placeholder box in the Wikipedia figure — so a not-yet-added image
never breaks either view.

See the repo README's "Photos" section for the full walkthrough.
