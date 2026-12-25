# Engineer's Desk — Portfolio

> **The 3D desk mode is disconnected as of 2026-12-15.** The live site is only the
> Wikipedia-style simple view (`src/simple/`). The desk code below is kept but no
> longer imported, built, or maintained. Everything in this README about the desk
> describes the state as of commit `b56e2b4`, and is out of date from there on.

A personal portfolio rendered as an old mechanical engineer's drafting desk,
viewed from a fixed, isometric-ish angle. Each "page" of the site is a physical
document on the desk — pick one up to read it, flip through a stack of drawings,
set it back down.

Built with **React + React Three Fiber**, **drei**, **@react-spring/three**,
**Zustand**, and **Vite**. Tailwind dresses only the flat UI chrome.

Live at https://bryanpham.us (also https://bryan-pham-portfolio.vercel.app/).

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in /dist, then every page written out as HTML
npm run preview  # serve the build
```

## How it works

- **One Canvas, no routing.** `src/desk/DeskScene.jsx` holds the whole scene;
  focus is internal Zustand state (`src/store/useSceneStore.js`) so Three.js
  never remounts.
- **Interaction.** Idle = fixed wide view with a few degrees of pointer
  parallax (`CameraRig`). Hover lifts a document; click floats it to a readable
  pose in front of the camera; the desk dims behind a vignette. Click away or
  press **Esc** to set it down.
- **Documents.** `src/desk/Document.jsx` interpolates each sheet between its
  resting pose on the desk and the picked-up pose (quaternion slerp). The
  physical "props" (card, clipped stack, blueprint, folded resume, envelope)
  live in `src/desk/props.jsx`.
- **Multi-page stacks** (Projects, Rocketry): a physical sheet rotates about the
  left edge on each turn, with an in-world handwritten `1 / 4` tally. Flip with
  the on-screen arrows, the **←/→** keys, or a swipe.
- **Photo frame album** (`src/desk/PhotoFrame.jsx`): the framed photo is
  interactive too — pick it up like a document, then click the left/right half
  of the picture (or press **←/→**) to page through the album, with a `2 / 5`
  indicator in the HUD. Its photos are data — see "Photo frame album" below.
- **Legible content.** Each document's text is *painted*, not DOM: the page
  painters in `src/documents/content/*` draw onto a canvas that becomes the
  sheet's texture (`src/lib/docTextures.js`). The sheet is the only place content
  renders, which is what lets a page be picked up, tilted and turned as one
  physical object — and it is why a page has a finite resolution, so magnifying
  one has to re-raster it rather than just scale it up (see "Phones" below).

## Phones

The camera's fov is vertical, so a portrait phone frames barely a quarter of the
desk's width at the fixed vantage — the desk simply doesn't fit, and dragging to
orbit isn't available (it fights picking a sheet up). So touch gets its own
input, and both modes get their own render budget.

- **Edge-tap panning** (`src/desk/TouchControls.jsx`, tuned by `CAMERA_PAN` in
  `src/desk/constants.js`). Tapping either screen edge trucks the view sideways
  one step, FNAF-style: camera and look-at target move together, so it's a
  lateral pan, **not** an orbit — the vantage is as fixed as it is on desktop.
  It is deliberately **invisible**: no arrows, no buttons, nothing drawn over the
  scene. `panRange()` derives the clamp per viewport (reach minus what's already
  on screen), so it self-tunes — a landscape phone already frames the whole desk
  and its range collapses to zero, and the pan can never reach past the desk.
  `src/ui/EdgeHint.jsx` shows one line of text, once ever, so it's discoverable.
- **An object always outranks the zone it overlaps.** The envelope, the projects
  stack and the photo frame all sit under a pan zone on a phone. Whatever handles
  a tap says so through `src/desk/tapGuard.js` and the pan stands down. Read that
  file before changing it — the obvious alternative (raycast the tap yourself)
  was tried and is subtly wrong.
- **Swipe** left/right on a focused document to flip, alongside the painted page
  corners and the ←/→ keys. All three ask `pageCountOf()` (`documents/registry.js`)
  so they can't drift.
- **Pinch a focused document** to magnify it for reading, and drag with both
  fingers to move around the magnified sheet (`src/desk/docZoom.js`, tuned by
  `DOC_ZOOM` in `constants.js`). The zoom is anchored at the point between the
  fingers, so the paper stays under them. It resets on every focus change and
  every page turn, so a sheet always opens readable rather than inheriting the
  last one's magnification.

  The three touch gestures are told apart by **finger count**, the only signal
  that is unambiguous the moment a gesture starts: one finger is a tap or a
  swipe, two are a pinch. The instant a second finger lands, the one-finger
  gesture in flight is abandoned rather than completed, so spreading two fingers
  can never also turn a page. Lifting them can't set the document down either —
  two fingers never leave the glass together, so the last one up is an ordinary
  tap as far as r3f is concerned, and `docZoom`'s guard stands it down the same
  way `tapGuard` stands down the edge-tap pan.

  **`DOC_ZOOM.max` is a resolution decision, not a taste one.** A focused sheet
  is ~600 device px on a phone and its texture is rastered at `QUALITY.texScale`
  (640 texels) — about one texel per pixel, so there is nothing spare to magnify
  into. Zooming past that alone would make blurry text bigger, not readable.
  So the focused page is re-rastered at `DETAIL_SCALE` (`lib/docTextures.js`) —
  the same authored coordinate space, a bigger raster, which is exactly the
  mobile `texScale` trick run the other way. Measured on the phone tier: a
  projects sheet goes **486×640 → 971×1280** on pinch and back on release. The
  repaint is deferred to the moment the fingers stop (nobody reads a sheet
  mid-gesture) and the hi-res copy is disposed when the zoom ends, so the ~14 MB
  it costs is only ever resident for the one page being read.
- **Quality tiers** (`src/lib/quality.js`) — the one place "is this a phone?" is
  decided, from a coarse-pointer + small-viewport capability read, never a UA
  sniff. Everything else reads `QUALITY` from there. See the table below.

Measured on the same iPhone-class emulation, before vs after this work: **time to
ready 8.6s → 6.7s (−22%)**, **GPU texture memory 205 MB → 24 MB (−88%)**, **~5 MB
less over the wire**.

| Lever | Desktop | Phone | Why |
| ----- | ------- | ----- | --- |
| Device pixel ratio | 1.5 | **1.25** | Fill-rate is the scene's bottleneck; cost is the square of this. Still above CSS pixels, so focused paper stays readable. |
| MSAA | on | **off** | Disproportionately expensive on tile-based mobile GPUs. |
| Shadow map | 1024² | **512²** | Baked once and frozen (`ShadowBake`), so this buys load time, not frame rate. |
| Procedural textures | 1× | **0.5×** raster | `canvas()` in `lib/textures.js` pre-scales the 2D context, so art stays authored at its design size. |
| Document textures | 1× | **0.5×** raster | `lib/docTextures.js`. The 1280px space stays the *coordinate* system — only the raster shrinks, or every page would re-flow. |
| Photo textures | ≤1600px | **≤768px** | `lib/photoTexture.js`, capped before upload. |
| Anisotropy | 8 | **2** | The desk slab is viewed at a grazing angle. |
| Round props | full | **half** segments | `seg()`; background dressing only, nothing focusable. |

Two things are **not** mobile-specific and help both tiers: photos are deferred
until they're reachable (only page-0 polaroids and the album's first photo load
up front — 2 images instead of 8), and a document's texture skips its
font-swap repaint when the faces are already cached.

### Where the desk's frame time actually goes

Worth knowing before optimising anything here, because the intuitive answer is
wrong and this has now been re-derived more than once:

**The idle desk is not slow.** Measured on an AMD Radeon 860M at 1440×900, it
holds a locked 60fps (16.6ms median) with ~196 draw calls and ~9.3k triangles,
and the app's own JS is ~0ms/frame — the shadow map is baked once and frozen
(`ShadowBake`), nothing re-uploads a texture per frame, and 30 focus/flip/close
cycles leak no geometries, textures, programs or heap. A scene this small is
nowhere near a real GPU's limits, so "the desk lags" is almost never about the
scene's complexity, and shaving draw calls off the clutter buys nothing.

**What people actually feel is the page paint.** Turning to a page for the first
time paints its whole texture synchronously, on the main thread, inside React's
commit — a hitch, not a low frame rate. That cost scales with the number of
pages, which is why it comes back every time the content grows even though
nothing about the rendering changed.

So: if the desk feels bad, measure a page turn, not the idle scene.

Three things inside that paint were found and fixed (all in `lib/docTextures`),
and they are worth knowing because none of them are about drawing more pixels:

- **the per-line auto-fit in `text()`** stepped the font size down 0.5px at a
  time, and every step assigns a new `ctx.font` that misses Chromium's font and
  shaping caches — 71 `measureText` calls cost 0.3ms at a fixed size and 67ms
  when the size changes each time. It now solves for the size directly. This
  alone was 155ms → 11ms on the Projects stack's last sheet;
- **the paper-fibre speckle in `paperBase()`** was thousands of individual
  `fillRect`s per page, and the mobile tier did not reduce them (the count comes
  from the authored page size, `texScale` only shrinks the raster). It is now
  one cached tiling pattern: 6–19ms → ~0.2ms per page;
- **`inkBounds()`** scanned every texel of a half-scale sheet; it now sweeps in
  from the four edges and stops at the ink. Its remaining cost is the
  `getImageData` readback, which is load-time only — see the note in that file
  for what was tried against it and rejected on numbers.

Net: the worst frame during a page flip went from 169ms to 44ms, and the
synchronous paint the desk does before its first frame from 212ms to 150ms
(paired A/B, medians; the mobile tier is 122ms → 42ms and 159ms → 108ms).

The budget those numbers now live under is in `CLAUDE.md` § "Performance
budget", and `tools/perf/` is the harness that produces them.

> **Do not measure this in a headless browser.** Headless Chromium falls back to
> SwiftShader (software rasterisation), where this scene runs at ~4fps and every
> frame is a 300ms "long task" — the app's JS is 1% of wallclock and *everything*
> looks GPU-bound. None of it is real. `browse --headed` uses the actual GPU;
> the numbers above all come from there.

The simple mode's one real mobile branch is the resume: phone browsers have no
inline PDF viewer and fail *silently* on a plugin `<object>` (never falling
through to its own child fallback), so that tier chooses a link card up front
rather than waiting for a fallback the browser will never trigger.

## The simple / Wikipedia mode

The site (`src/simple/`) reads the shared content and reformats it as
encyclopedia articles. How it is put together:

- **The Resume article is the PDF itself.** Rather than re-typing the resume as
  prose, the article embeds `public/assets/Bryan-Pham-Resume.pdf` inline in an
  `<object>`, with an open/download link above it and a real fallback for
  browsers that have no inline PDF viewer. The resume is authoritative, so a
  recruiter reads exactly what they'd get from the download. The desk's folded
  sheet still paints `resume.sections` (Education / Experience / Projects) as
  drafting copy — that data stays the source for the sheet.
- **The Appearance panel**, matching Wikipedia's: a header toggle opens a docked
  panel with **Text** (small/standard/large), **Width** (standard/wide), and
  **Color** (light/dark/automatic). Settings apply immediately and persist in
  `localStorage` under `wiki:appearance`. `automatic` is resolved against
  `prefers-color-scheme` in JS, so the DOM always carries a concrete light/dark.
  All three are `data-` attributes on `<html>`, read by one rule per value in
  `simple.css`. A script in `index.html` sets them before the first paint and
  `useAppearance` keeps them up to date. Dark re-points the `--wiki-*` colour tokens.
- **Layout.** The document is the scroll container. The header, the site nav and
  the article's Contents (in the sidebar, with the current section in bold) are
  sticky; below 800px, or when the hamburger closes the sidebar, Contents becomes
  a collapsed box in the article. The sidebar (220px) and article (880px) are
  centred as one group, and text stops at 39rem so lines stay under 95 characters.
- **Type.** Body text is the system sans stack; only h1, h2 and the wordmark are
  serif, in self-hosted Libertinus Serif 400 (`@fontsource/libertinus-serif`,
  latin subset).
- **Infoboxes.** Every project, research entry and the About article opens with one
  (`Infobox` in `SimpleMode.jsx`): the first entry of its `photos` as the lead image,
  then rows built from existing fields. Only the image's `title` shows as its caption
  there; the full caption is in the expanded view. A project with no photo gets a box
  with no image. When the first entry is a gallery, its first image goes in the infobox
  and the rest show under the text.
- **The Main Page** is the landing page and where the wordmark leads. It is built from
  the `mainPage` export: a welcome strip, a Featured project, Work by field (one row per
  kind of role, with the entries that fit it), Selected work, which is every other entry
  that has a photo, In the news and Did you know. To feature a different project, change
  `mainPage.featured` to its id; the box takes that entry's first two sentences.
- **Addresses.** Every article and section has a real URL: `/projects`, then
  `/projects/navless`, where the last part is the entry's `id`. When an entry moves or
  its `id` changes, add its old address to `MOVED` in `SimpleMode.jsx` so saved links
  still land. Older links, which looked like `/#/projects/navless`, are sent
  on by a script in `index.html`. `useRoute` in `SimpleMode.jsx` follows the address bar
  and remembers how far down each visited page was scrolled, so Back, Forward and refresh
  return to the same spot. The tab title follows the article.
- **Prerendering.** `npm run build` ends by running `tools/prerender.jsx`, which writes
  every address to its own `dist/…/index.html`: the finished article, with that page's
  title, description and canonical link. Search engines, link previews and readers
  without JavaScript get the text, and React takes the page over in a browser. So a
  component's first render can't depend on the window, today's date or a saved setting:
  put that in an effect, in CSS, or behind `useHydrated`. There are no rewrites, so the
  booking functions under `api/` are unaffected. `npm run dev` doesn't prerender.
- **Page previews.** Hovering or tabbing to a link to a project or research entry shows
  a card with its lead image and first sentence (`PagePreview`). Not on touch.
- **The footer's date** is the day the site was built (`__BUILD_DATE__` in
  `vite.config.js`).
- **Figures.** An entry's `layout` picks how it is drawn: `thumb` (the default) floats
  beside the text, `wide` and `gallery` go under it. `plate: true` puts a drawing on a
  light background in both themes. Every image opens an expanded view that never goes
  past 1.5× the file's own pixels and can show a large drawing at 100%. The image sizes
  come from the files at build time (`photoSizes` in `vite.config.js`), so restart the
  dev server after adding a photo.

## Project layout

```
src/
  content/     portfolio.js — the single source of truth for all site content
  desk/        3D scene: Desk, DeskLamp, Clutter, Document, props, camera, DeskScene
               + TouchControls/tapGuard/docZoom (touch input: edge-tap pan,
                 swipe, pinch-to-zoom)
  documents/   registry.js + content/ (desk page painters for About, Projects, …)
  simple/      the flat Wikipedia-style recruiter mode
  ui/          DOM chrome: StartScreen, HudHints, EdgeHint, Loader
  lib/         quality.js (the device tier every render lever reads) + procedural
               canvas textures + page-flow pagination + photo layout/loading
               + perfHook.js (the ?perf=1 profiling handles)
  store/       Zustand scene state
public/assets/ fonts (bundled TTFs) + textures/ (drop-in real photos)
tools/perf/    performance harness — measures the scene against the budget in
               CLAUDE.md; see tools/perf/README.md
```

## Editing the content (the only file you should need)

**All portfolio content lives in one file: `src/content/portfolio.js`.** Both
site modes — the 3D desk and the simple/Wikipedia view — import from it and
own zero copy of their own. To update the site: edit that file, commit, push.
Vercel rebuilds and both modes update together. No cache-busting is needed —
Vite content-hashes every bundle on build.

What each export feeds:

| Export        | Desk mode                                        | Simple mode                   |
| ------------- | ------------------------------------------------ | ----------------------------- |
| `profile`     | start screen, HUD title, About index card        | About article, header brand   |
| `projects`    | the clipped drawing stack (one sheet per entry)  | Projects article sections     |
| `research`    | the blueprint roll (one sheet per `sheets` entry)| Research article sections     |
| `resume`      | the folded resume sheet + PDF link               | the embedded PDF preview      |
| `contact`     | the envelope's addressee links                   | Contact article (lead: `intro`)|
| `gallery`     | the framed photo album (PhotoFrame.jsx)          | —                             |
| `mainPage`    | —                                                | the Main Page                 |
| `sections`    | —                                                | sidebar nav order             |

Notes:

- Content is stored as plain data (strings/arrays), presentation-agnostic.
  The desk's ALL-CAPS drafting look is applied by the painters on the way
  out — store text in natural case.
- `projects[].highlight` is a desk flag: the substring of `summary` its drawing
  sheet circles in red.
- **The About page** is `profile.extended` plus an Experience table built from the
  Experience entries of `resume.sections`. Each job's `work` line links to the project
  or research entry named by its `id`, on the words in `[[double brackets]]`.
- **Projects show in the order of the `projects` array**, rocket first.
- Projects and Research sheets paginate automatically (`src/lib/pageFlow.js`)
  — longer entries flow onto extra flip-pages without touching desk code.
- **Every project has the same five fields** (the rocket is the exception: its text
  stays in its author's own shape, a lead with `sheets`, and the check skips it). Three prose sections in `detail`,
  in this order and with these headings — **Objective** (what it set out to do
  and why), **Approach** (how it was built), **Result** (what it actually
  reached) — plus two small secondary fields, `tools` (a short list) and
  `status` (a short label, or `'TODO'` where the real status genuinely isn't
  knowable). The three sections render as headed prose. The two fields are rows in
  the project's infobox, with `category` as Type and `github.url` as Source. When the
  code is in someone else's repo, put its URL in the manual `source` field instead.
  `role`, `team` and `dates` are optional infobox rows, on research entries too.
  `summary`, the muted line under the heading, states a result or a number.
  `specs` is not rendered. Each `detail` section
  also takes its own `photos: []` in the usual shape, so an Approach or Result
  image travels with that section through pagination.
  `npm run check:projects` fails if a project is missing one of the five, if a
  listed photo isn't there, or if the Main Page or an Experience row points at an
  entry that isn't.
- Page titles and descriptions come from the content too: a project's `summary`, the
  Main Page's `tagline`, and so on (`pageAt` in `SimpleMode.jsx`). The exceptions are
  the site address, in `tools/prerender.jsx`, and the link-preview image tags, in
  `index.html`. That image is `public/assets/og-rocket.jpg`, a 1200×630 crop of
  `rocket-airframe.jpg`: make a new crop if that photo changes.

## Content commands (Claude Code)

Three project-scoped slash commands live in `.claude/commands/`, so they're
version-controlled and travel with the repo. All three produce **reviewable
drafts/reports only** — none of them commits, pushes, or deploys, and none runs
unless you explicitly type it (`disable-model-invocation: true`).

| Command | What it does | When to use it |
| ------- | ------------ | -------------- |
| `/sync-content` | Pulls fresh `bryanph4m` repo metadata, refreshes only the auto-managed `github: {…}` fields in `portfolio.js` (never the editorial copy), then diffs the resume against the site and reports drift. | After pushing new repos or updating the resume PDF. |
| `/draft-project <repo>` | Reads a repo's metadata + README and drafts a project entry in the exact `portfolio.js` shape, inserted under a `// REVIEW:` marker with `TODO`s where info is missing. | When a new repo deserves a spot on the site. |
| `/check-site` | Read-only health check: link validity, resume ↔ site consistency, no hardcoded content outside the shared file, both modes wired to it. Reports a pass/fail checklist, fixes nothing. | Before committing content changes or deploying. |

The standing content rules these follow (single source of truth, resume is
authoritative, no invented projects, manual vs auto-managed fields) live in
`CLAUDE.md`.

## Booking calendar

A small desk calendar prop lets a visitor book a real 30-minute meeting slot,
synced against a connected calendar via Cal.com's free API (no card
required). It's the one part of the site with a real backend: Vercel
serverless functions under `api/`, calling Cal.com and Upstash Redis
directly over `fetch` (no heavy SDKs — see `api/_lib/`).

**Flow:** click the calendar on the desk → pick a bookable day (weekdays,
5–9pm Pacific by default, capped at 7 days out — change this in
`src/content/availability.js`, the single source of truth both the API and
the UI read) → pick an open 30-minute slot (shown in the visitor's own
local time) → name + email → confirm. That reads busy time from Cal.com and
creates the booking there; Cal.com sends its own confirmation email (with
the Zoom link, since that's the event type's location) and, per its
configured Workflow, a reminder before the event — this app sends no email
itself. `slots.js` and `availability.js` stay the one source of truth for
bookable hours — Cal.com is only used for busy-time lookups and holding the
booking (`allowBookingOutOfBounds: true` on booking creation defers to our
own check rather than the event type's own schedule).

**Env vars** (see `.env.example` for the full list): a Cal.com API key +
event type ID + connected-calendar credential/external ID, Upstash Redis
credentials, and an admin secret. Find the calendar credential/external ID
with `CALCOM_API_KEY=... node scripts/list-calcom-calendars.mjs` after
connecting a calendar in Cal.com's settings. In Cal.com's dashboard, set the
event type's location to your Zoom link and add a Workflow with a "before
event" reminder — the free plan can't customize the wording, but it's
enough to replicate the day-of/T-minus-30 reminders.

**Admin.** Cancelling or listing bookings is curl-only for v1 — no dashboard:

```sh
curl -H "x-admin-key: $ADMIN_SECRET" https://<site>/api/bookings
curl -X POST -H "x-admin-key: $ADMIN_SECRET" -H "Content-Type: application/json" \
  -d '{"bookingId":"..."}' https://<site>/api/cancel
```

`api/_lib/slots.js` has the one piece of genuinely branchy logic here (working
hours ∩ freebusy); run its self-check with `node api/_lib/slots.selfcheck.mjs`.

## Photo frame album

The framed photo on the desk is a small, clickable album, driven entirely by
data — no code change needed to add or remove pictures.

1. **Drop your image files** in `public/assets/gallery/`. Anything under
   `public/` is served from the site root, so a file at
   `public/assets/gallery/photo-2.jpg` is referenced as `/assets/gallery/photo-2.jpg`.
2. **List them** in the `gallery.photos` array in `src/content/portfolio.js`.
   Each entry is `{ src, caption? }`:

   ```js
   export const gallery = {
     photos: [
       { src: '/assets/gallery/photo-1.jpg', caption: 'Bryan Pham' },
       { src: '/assets/gallery/photo-2.jpg', caption: 'Launch day, 2026' },
       { src: '/assets/gallery/photo-3.jpg' }, // caption is optional
     ],
   }
   ```

   The **first entry** is the photo shown resting in the frame on the desk; the
   rest appear once you pick the frame up and page through it. Order in the
   array is the order you flip through.
3. **Formats & sizing.** Use `.jpg`, `.png`, or `.webp`. The picture opening is
   **portrait, roughly a 4 : 5 ratio** (e.g. **1200 × 1500 px**). Match that
   aspect so images aren't stretched — anything wider or taller is scaled to
   fill and cropped by the frame. Keep files reasonable (≲ 500 KB each) so the
   scene stays quick to load.
4. **Captions** are optional per photo (the `caption` field). Leave it off and
   the photo simply shows without one.

If a listed file hasn't been added yet, the frame falls back to a painted
"photo goes here" placeholder for that slot, so a missing image never breaks
the scene. (Captions are stored in the data and available to the frame; they
don't render on the picture itself by default.)

## Photos (section figures + polaroids)

Separate from the framed album, individual content **sections** can carry
photos, drawn from one shared list per section so both modes read the same
entries — and each mode presents them its own way.

1. **Drop image files** in `public/assets/photos/` (see that folder's README).
   A file at `public/assets/photos/mlr-launch-day.jpg` is referenced as
   `/assets/photos/mlr-launch-day.jpg`.
2. **List them** in the matching `photos: []` array in
   `src/content/portfolio.js`. Each entry carries everything both modes need:

   ```js
   {
     src:     '/assets/photos/mlr-launch-day.jpg',
     title:   'Launch day',                        // simple mode caption title
     caption: 'The two-stage rocket on the pad.',  // simple mode description
     date:    '2026',                              // optional, muted meta
     credit:  'Mission Launch Rocketry',           // optional attribution
     alt:     'A model rocket on a launch rail.',  // <img> alt text (a11y)
   }
   ```

   The arrays live on `profile.photos` (About), each `projects[i].photos`,
   each `research.entries[i].photos` (entry intro), and each `research.entries[i].sheets[j].photos`.
3. **Simple / Wikipedia mode** puts the first photo of a project, a research entry
   or the About list in that section's infobox, captioned with its title. Every
   other photo is a figure with a **bold title**, a muted caption, a muted
   `date · credit` line, and real `alt` text on the image. Two optional fields change
   how it is drawn: `layout` (`'wide'` or `'gallery'`; leave it out for a floated
   thumbnail) and `plate: true` for anything drawn on white. Both are documented at the
   top of `portfolio.js`.
4. **Desk mode** pins the **bare photo only** to the page as a polaroid — white
   frame, a little tilt, a drop shadow — with *no* title, caption or other text
   anywhere near it. `projects[].photos` and `research.entries[].sheets[].photos` become
   polaroids on a paginated document's pages, and the **first** entry of
   `profile.photos` becomes one on the About index card (reserved at 0.78× — a
   full-size polaroid would swallow a card that small). Any further
   `profile.photos`, and all of `research.entries[].photos`, are simple-mode figures only:
   the card has room for one and the blueprint's intro has room for none.

Desk polaroids **ride the same pagination as the text** (`src/lib/photos.js` +
`src/lib/pageFlow.js`): a photo on an already-full drawing flows onto the next
sheet, several photos on one section stack without overlapping, and the polaroid
is raycast-transparent so a page-flip still works even where one sits near an
edge. As with the album, any not-yet-added file shows a clear placeholder in
both modes rather than breaking.

The index card is the one document that isn't block-flowed (its art is placed at
absolute coordinates), so it reserves its polaroid with `photoSlot` instead: that
returns the footprint **and** the content box narrowed to the column beside it,
which `about.js` paints the roles through — so the same bounding-box measuring
that keeps flowed text off a photo keeps the card's copy off this one. Whatever
size a document reserves, `Polaroids.jsx` builds the mesh from that rect, so the
physical polaroid and the space the text was kept out of can never disagree.

## Swapping in your own material

- **Photos in the frame:** see "Photo frame album" above.
- **Section photos (figures + polaroids):** see "Photos" above and
  `public/assets/photos/README.md`.
- **Textures:** see `public/assets/textures/README.md`.
- **Resume PDF:** replace `public/assets/Bryan-Pham-Resume.pdf`.
- **Words:** edit `src/content/portfolio.js` (see above). Add or remove a
  desk document by editing `src/documents/registry.js` and giving it a
  painter in `src/documents/content/`.
- **Feel of the desk:** camera, lighting poses, and the pickup pose are all in
  `src/desk/constants.js`.
