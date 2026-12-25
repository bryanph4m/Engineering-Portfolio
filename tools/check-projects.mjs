/**
 * The standing check for the project entries: the five-field shape in
 * src/content/portfolio.js.
 *
 * It also checks that every photo the content lists is really there, and that the
 * Main Page points at entries that exist.
 *
 * Every project carries three prose sections (Objective / Approach / Result)
 * plus two secondary fields (`tools`, `status`). That convention is only worth
 * anything if something fails when it is broken, so this asserts it.
 *
 * (It also checked the 3D desk's flip-page pagination until the desk was
 * disconnected on 2026-12-15; that half is in git history if the desk returns.)
 *
 * Run it with `npm run check:projects`. It builds through Vite for SSR first,
 * because the content modules are Vite modules.
 */
import { mainPage, profile, projects, research } from '../src/content/portfolio.js'

const SECTIONS = ['Objective', 'Approach', 'Result']

const problems = []
const fail = (msg) => problems.push(msg)

// ---- 1. the five-field shape ----
for (const p of projects) {
  const headings = (p.detail ?? []).map((s) => s.heading)
  if (String(headings) !== String(SECTIONS)) {
    fail(`${p.id}: detail headings are [${headings}], expected [${SECTIONS}]`)
  }
  for (const sec of p.detail ?? []) {
    if (!sec.body?.length || sec.body.some((b) => !b?.trim())) {
      fail(`${p.id} · ${sec.heading}: empty body`)
    }
  }
  if (!p.tools?.length) fail(`${p.id}: no tools listed`)
  if (!p.status?.trim()) fail(`${p.id}: no status`)
}

// ---- 2. every listed photo is a real file with a readable size ----
const slides = (list) => (list ?? []).flatMap((p) => p.slides ?? [p])
const photos = [
  ...slides(profile.photos),
  ...projects.flatMap((p) => [p, ...p.detail]).flatMap((s) => slides(s.photos)),
  ...research.entries.flatMap((e) => [e, ...(e.sheets ?? [])]).flatMap((s) => slides(s.photos)),
]
for (const { src } of photos) {
  if (!__PHOTO_SIZES__[src]) fail(`${src}: not a PNG or JPEG in public/assets/photos`)
}

// ---- 3. the Main Page's ids, and one [[link]] per news item and hook ----
const ids = [...projects, ...research.entries].map((e) => e.id)
if (!ids.includes(mainPage.featured)) fail(`mainPage.featured: no entry called '${mainPage.featured}'`)
for (const { id, text } of [...mainPage.news, ...mainPage.didYouKnow]) {
  if (!ids.includes(id)) fail(`mainPage: no entry called '${id}'`)
  if (!/^[^[\]]*\[\[[^[\]]+\]\][^[\]]*$/.test(text)) fail(`mainPage: needs exactly one [[link]]: ${text}`)
}

// ---- report ----
const summary = projects.map((p) => `  ${p.id.padEnd(24)} ${p.status}`).join('\n')
console.log(`${projects.length} projects\n${summary}\n`)
if (problems.length) {
  console.error(`FAIL\n${problems.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`OK — five fields on every project, ${photos.length} photos found, Main Page links resolve`)
