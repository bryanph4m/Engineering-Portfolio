/**
 * The standing check for the project entries: the five-field shape in
 * src/content/portfolio.js.
 *
 * It also checks that every photo the content lists is really there, and that the
 * Main Page points at entries that exist.
 *
 * Every project carries three prose sections (Objective / Approach / Result)
 * plus two secondary fields (`tools`, `status`). That convention is only worth
 * anything if something fails when it is broken, so this asserts it. The rocket is
 * exempt from the three sections: its author keeps that text in its own shape.
 *
 * (It also checked the 3D desk's flip-page pagination until the desk was
 * disconnected on 2026-12-15; that half is in git history if the desk returns.)
 *
 * Run it with `npm run check:projects`. It builds through Vite for SSR first,
 * because the content modules are Vite modules.
 */
import { mainPage, profile, projects, research, resume } from '../src/content/portfolio.js'

const SECTIONS = ['Objective', 'Approach', 'Result']

const problems = []
const fail = (msg) => problems.push(msg)

// ---- 1. the five-field shape ----
for (const p of projects) {
  const headings = (p.detail ?? []).map((s) => s.heading)
  if (p.id !== 'rocket' && String(headings) !== String(SECTIONS)) {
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
  ...[...projects, ...research.entries]
    .flatMap((e) => [e, ...(e.detail ?? e.sheets ?? [])]).flatMap((s) => slides(s.photos)),
]
for (const { src } of photos) {
  if (!__PHOTO_SIZES__[src]) fail(`${src}: not a PNG or JPEG in public/assets/photos`)
}

// ---- 3. ids that point at an entry, and one [[link]] per linked text ----
const ids = [...projects, ...research.entries].map((e) => e.id)
if (!ids.includes(mainPage.featured)) fail(`mainPage.featured: no entry called '${mainPage.featured}'`)
const jobs = resume.sections.find((s) => s.label === 'Experience').entries
const linked = [...mainPage.fields.flatMap((f) => f.items), ...mainPage.news, ...mainPage.didYouKnow, ...jobs.map((j) => ({ id: j.id, text: j.work }))]
for (const { id, text } of linked) {
  if (!ids.includes(id)) fail(`no entry called '${id}': ${text}`)
  if (!/^[^[\]]*\[\[[^[\]]+\]\][^[\]]*$/.test(text)) fail(`needs exactly one [[link]]: ${text}`)
}

// ---- report ----
const summary = projects.map((p) => `  ${p.id.padEnd(24)} ${p.status}`).join('\n')
console.log(`${projects.length} projects\n${summary}\n`)
if (problems.length) {
  console.error(`FAIL\n${problems.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`OK — five fields on every project, ${photos.length} photos found, Main Page and Experience links resolve`)
