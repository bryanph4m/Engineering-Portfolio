/**
 * The last step of `npm run build`: writes every address of the site as finished
 * HTML, with its own title, description and canonical link, so search engines, link
 * previews and readers without JavaScript get the text. In a browser, React takes
 * the page over from there (src/main.jsx).
 *
 * `/projects/navless` becomes dist/projects/navless/index.html, which any static
 * host serves at that path. There is no catch-all rewrite to index.html, so nothing
 * here can shadow the booking functions under api/.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import App from '../src/App'
import { PATHS, pageAt } from '../src/simple/SimpleMode'

const SITE = 'https://bryanpham.us'
const template = readFileSync('dist/index.html', 'utf8')
const TITLE = /<title>.*?<\/title>/
const ROOT = '<div id="root"></div>'
if (!TITLE.test(template) || !template.includes(ROOT)) {
  throw new Error('prerender: index.html has no <title> or empty #root to fill in')
}

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

function html(path) {
  const page = pageAt(path)
  const [url, title, description] = [SITE + page.url, page.title, page.description].map(escape)
  const head = `<title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />`
  // Functions, because "$" in a replacement string is special.
  return template
    .replace(TITLE, () => head)
    .replace(ROOT, () => `<div id="root">${renderToString(<App path={path} />)}</div>`)
}

for (const path of PATHS) {
  mkdirSync(`dist${path}`, { recursive: true })
  writeFileSync(`dist${path}/index.html`, html(path))
}
// What the host serves for an address that doesn't exist: the Main Page.
writeFileSync('dist/404.html', html('/'))
console.log(`prerendered ${PATHS.length} pages`)
