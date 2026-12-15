/**
 * The standing check for the project entries: the five-field shape in
 * src/content/portfolio.js.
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
import { projects } from '../src/content/portfolio.js'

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

// ---- report ----
const summary = projects.map((p) => `  ${p.id.padEnd(24)} ${p.status}`).join('\n')
console.log(`${projects.length} projects\n${summary}\n`)
if (problems.length) {
  console.error(`FAIL\n${problems.map((p) => `  - ${p}`).join('\n')}`)
  process.exit(1)
}
console.log('OK — five fields on every project')
