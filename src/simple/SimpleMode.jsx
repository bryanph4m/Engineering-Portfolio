import {
  useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore,
} from 'react'
import { flushSync } from 'react-dom'
import {
  mainPage, profile, projects, research, resume, contact, sections, disciplineLabels,
} from '../content/portfolio'
import ContactBooking from './ContactBooking'
import '@fontsource/libertinus-serif/latin-400.css'
import './simple.css'

/**
 * The whole site: a flat, Wikipedia-style reading view.
 *
 * It renders src/content/portfolio.js as encyclopedia-style articles: a left
 * column with the site nav and the article's Contents, a sans-serif article with
 * serif h1/h2, underlined headers and plain blue hyperlinks. The page itself
 * scrolls; the header and the left column are sticky.
 *
 * The build renders every address to static HTML (tools/prerender.jsx), which React
 * then takes over, so the first render must not depend on the browser: no window
 * size, date or saved setting. What does depend on them waits for useHydrated.
 */

/* ------------------------------------------------------------------ */
/* Routes: / is the Main Page, /projects an article, and               */
/* /projects/navless a section of it.                                  */
/* ------------------------------------------------------------------ */
const hrefTo = (section, anchor) =>
  `/${[section === 'main' ? null : section, anchor].filter(Boolean).join('/')}`

// Addresses that have moved, so links saved before then still land. The build
// writes a page at each old address too. (index.html turns #/ links into paths.)
const MOVED = {
  'research/rocket': 'projects/rocket',
  'projects/camera-tracking-drone': 'projects/manta',
  'about/roles': 'about/experience',
  'about/focus': 'about',
}

function parsePath(pathname) {
  const path = pathname.replace(/^\/|\/$/g, '')
  const [section, anchor = null] = (MOVED[path] ?? path).split('/')
  return sections.some((s) => s.id === section) ? { section, anchor } : { section: 'main', anchor: null }
}

/** A link to an article, or to one of its sections. */
const link = (label, section, anchor) => (
  <a className="wiki-link" href={hrefTo(section, anchor)}>{label}</a>
)

// Instant, like Wikipedia. The offset under the sticky header is
// `scroll-padding-top` in simple.css.
function scrollToAnchor(id) {
  const el = id && document.getElementById(id)
  if (el) el.scrollIntoView({ block: 'start' })
  else window.scrollTo(0, 0)
}

const saveScroll = () => window.history.replaceState({ y: window.scrollY }, '')

function land({ anchor }) {
  const y = window.history.state?.y
  if (y == null) scrollToAnchor(anchor)
  else window.scrollTo(0, y)
}

/**
 * The current route, following the address bar, and `go` to change it. Every history entry remembers how
 * far down it was scrolled, so Back, Forward and refresh return to that spot; a
 * link followed or pasted for the first time has none and goes to its section.
 * (The browser can't do this itself: it would scroll before the article changes.)
 */
function useRoute(path) {
  const [route, setRoute] = useState(() => parsePath(path))
  const timer = useRef()
  const follow = () => {
    clearTimeout(timer.current)
    const next = parsePath(window.location.pathname)
    flushSync(() => setRoute(next))
    land(next)
    // Carry on tabbing from the place the link led to.
    const target = document.getElementById(next.anchor) ?? document.querySelector('.wiki__main')
    target.focus({ preventScroll: true })
  }
  const go = (to) => {
    if (to === window.location.pathname) return scrollToAnchor(route.anchor)
    saveScroll()
    window.history.pushState(null, '', to)
    follow()
  }
  useEffect(() => {
    const onScroll = () => {
      clearTimeout(timer.current)
      timer.current = setTimeout(saveScroll, 150)
    }
    window.history.scrollRestoration = 'manual'
    // Show the current address of a page reached by an old one.
    const { pathname, search } = window.location
    const now = hrefTo(route.section, route.anchor)
    if (pathname !== now) window.history.replaceState(window.history.state, '', now + search)
    // A frame later, when the parts that wait for useHydrated are in place too.
    const frame = requestAnimationFrame(() => land(route))
    window.addEventListener('popstate', follow)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer.current)
      window.removeEventListener('popstate', follow)
      window.removeEventListener('scroll', onScroll)
    }
  }, []) // once, for the address the page opened at
  return [route, go]
}

/** False in the prerendered HTML and while React takes it over, then true. */
const useHydrated = () => useSyncExternalStore(() => () => {}, () => true, () => false)

/** Render nodes inline as "x, y, and z" (nodes, not strings). */
function InlineList({ items }) {
  return items.map((node, i) => {
    let sep = ''
    if (i < items.length - 2) sep = ', '
    else if (i === items.length - 2) sep = items.length > 2 ? ', and ' : ' and '
    return (
      <span key={i}>
        {node}
        {sep}
      </span>
    )
  })
}

/** A photo's pixel size as CSS variables, for the sizing rules in simple.css. */
function sizeOf(photo) {
  const [w, h] = __PHOTO_SIZES__[photo.src] ?? [800, 600] // from vite.config.js
  return { w, h, style: { '--w': w, '--h': h } }
}

/**
 * One image and its caption: a bold title, a muted caption and a muted "date ·
 * credit" line, all from a shared photo entry (src/content/portfolio.js). If the
 * file isn't in /public/assets/photos/ yet (or fails to load) the frame shows a
 * labelled placeholder instead of a broken image.
 *
 * Clicking the image opens it expanded (see WikiFigure), so a photo carrying a
 * `link` shows it as a small "↗ site" link in the caption instead of making the
 * image itself the link.
 */
function FigureSlide({ photo }) {
  const [failed, setFailed] = useState(!photo.src)
  // The image is a real button so keyboard users can expand it too; the click
  // bubbles up to WikiFigure's handler, which opens the expanded view.
  return (
    <>
      <button
        type="button"
        className={`wiki__figure-zoom${photo.plate ? ' wiki__plate' : ''}`}
        aria-label={`Expand image${photo.title ? `: ${photo.title}` : ''}`}
      >
        {failed ? (
          <div
            className="wiki__figure-ph"
            role="img"
            aria-label={photo.alt || photo.title || 'Photo placeholder'}
          >
            photo
          </div>
        ) : (
          <img
            className="wiki__figure-img"
            src={photo.src}
            alt={photo.alt || photo.caption || photo.title || ''}
            loading="lazy"
            onError={() => setFailed(true)}
          />
        )}
      </button>
      <FigureCaption photo={photo} />
    </>
  )
}

function FigureCaption({ photo, children }) {
  const meta = [photo.date, photo.credit].filter(Boolean).join(' · ')
  return (
    <div className="wiki__figure-cap">
      {photo.title ? <span className="wiki__figure-title">{photo.title}</span> : null}
      {photo.caption ? <span className="wiki__figure-desc">{photo.caption}</span> : null}
      {meta ? <span className="wiki__figure-meta">{meta}</span> : null}
      {photo.link ? (
        <a className="wiki__figure-out" href={photo.link} target="_blank" rel="noopener noreferrer">
          ↗ {new URL(photo.link).host}
        </a>
      ) : null}
      {children}
    </div>
  )
}

/** The ‹ › pair that steps through a figure's slides, or nothing for one slide. */
function Arrows({ n, go, cls }) {
  if (n < 2) return null
  return (
    <>
      <button type="button" className={`${cls} ${cls}--prev`} onClick={() => go(-1)} aria-label="Previous image">‹</button>
      <button type="button" className={`${cls} ${cls}--next`} onClick={() => go(1)} aria-label="Next image">›</button>
    </>
  )
}

/**
 * The expanded view: a native modal <dialog> mounted while it is open. The image
 * fits the window but never goes past 1.5× its own pixels, centred on a stage
 * that keeps a sensible width around a small one. An image with more detail than
 * fits (the drawing sheets) can be switched to 100%, by its button or by clicking
 * the spot to look at, and scrolled there. ←/→ change slides, or scroll at 100%.
 * Clicking the backdrop or pressing Esc closes it.
 */
function Lightbox({ slides, i, go, onClose }) {
  const dialog = useRef(null)
  const scroller = useRef(null)
  // null = fit; [x, y] = 100%, opened on that point of the image (0–1 each way)
  const [zoom, setZoom] = useState(null)
  const cur = slides[i]
  const { w, h, style } = sizeOf(cur)
  const zoomable = w > 1.1 * Math.min(window.innerWidth * 0.94, (window.innerHeight * 0.78 * w) / h)

  useEffect(() => { if (!dialog.current.open) dialog.current.showModal() }, [])
  useEffect(() => { setZoom(null) }, [i])
  useLayoutEffect(() => {
    const el = scroller.current
    if (zoom) el.scrollTo(zoom[0] * el.scrollWidth - el.clientWidth / 2, zoom[1] * el.scrollHeight - el.clientHeight / 2)
  }, [zoom])

  const onKeyDown = (e) => {
    const [x, y] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key] ?? [0, 0]
    if (zoom && (x || y)) {
      e.preventDefault()
      scroller.current.scrollBy(x * 120, y * 120)
    } else if (x && slides.length > 1) go(x)
  }

  return (
    <dialog
      ref={dialog}
      className="wiki__lightbox"
      aria-label={cur.title || 'Expanded image'}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) dialog.current.close() }}
      onKeyDown={onKeyDown}
    >
      <div className={`wiki__lightbox-stage${cur.plate ? ' wiki__plate' : ''}`}>
        <div className="wiki__lightbox-scroll" ref={scroller}>
          <img
            className={`wiki__lightbox-img${zoom ? ' is-full' : ''}${zoomable ? ' is-zoomable' : ''}`}
            style={style}
            src={cur.src}
            alt={cur.alt || cur.caption || cur.title || ''}
            onClick={zoomable ? (e) => {
              const r = e.currentTarget.getBoundingClientRect()
              setZoom(zoom ? null : [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height])
            } : undefined}
          />
        </div>
        <Arrows n={slides.length} go={go} cls="wiki__lightbox-arrow" />
      </div>
      <div className="wiki__lightbox-foot">
        <FigureCaption photo={cur}>
          {slides.length > 1 ? <span className="wiki__figure-meta">{i + 1} / {slides.length}</span> : null}
        </FigureCaption>
        {zoomable ? (
          <button type="button" onClick={() => setZoom(zoom ? null : [0.5, 0.5])}>
            {zoom ? 'Fit' : '100%'}
          </button>
        ) : null}
        <button type="button" onClick={() => dialog.current.close()} aria-label="Close">×</button>
      </div>
    </dialog>
  )
}

/**
 * One figure slot, drawn by its entry's `layout`:
 *   thumb   (default) floated right, text wrapping beside it
 *   wide    unfloated, as wide as the article or the image, whichever is less
 *   gallery every one of its `slides` side by side at one height
 * In the first two an entry with `slides` is a small slideshow, showing one slide
 * at a time with ‹ › buttons. Clicking any image opens the expanded view on it,
 * and closing returns to whichever slide you ended on.
 */
function WikiFigure({ photo, className = `wiki__figure wiki__figure--${photo.layout ?? 'thumb'}` }) {
  const slides = photo.slides?.length ? photo.slides : [photo]
  const n = slides.length
  const gallery = photo.layout === 'gallery'
  const slideshow = n > 1 && !gallery
  const [i, setI] = useState(0)
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const go = (d) => setI((k) => (k + d + n) % n)
  return (
    <figure ref={root} className={className} aria-roledescription={slideshow ? 'slideshow' : undefined}>
      {slides.map((s, k) => (
        <div
          key={k}
          className="wiki__slide"
          style={sizeOf(s).style}
          aria-hidden={slideshow && k !== i ? true : undefined}
          onClick={(e) => { if (!e.target.closest('a')) { setI(k); setOpen(true) } }}
        >
          <FigureSlide photo={s} />
        </div>
      ))}
      {slideshow ? (
        <div className="wiki__slide-nav">
          <Arrows n={n} go={go} cls="wiki__slide-btn" />
          <span aria-live="polite">{i + 1} / {n}</span>
        </div>
      ) : null}
      {open ? (
        <Lightbox
          slides={slides}
          i={i}
          go={go}
          onClose={() => {
            setOpen(false)
            root.current.querySelectorAll('.wiki__figure-zoom')[i].focus()
          }}
        />
      ) : null}
    </figure>
  )
}

/** The photos of a list that float beside the text (`thumb`)... */
function Thumbs({ photos }) {
  return photos?.filter((p) => !p.layout).map((p, i) => <WikiFigure key={i} photo={p} />)
}

/** ...and the ones that sit under it (`wide` and `gallery`). */
function Below({ photos }) {
  return photos?.filter((p) => p.layout).map((p, i) => <WikiFigure key={i} photo={p} />)
}

/** An entry's infobox image: its first photo, or the first of a gallery... */
const leadPhoto = (photos) => (photos?.[0]?.layout === 'gallery' ? photos[0].slides[0] : photos?.[0])

/** ...and the photos left to show under the text, without that one. */
function restOf([first, ...rest] = []) {
  const slides = first?.layout === 'gallery' ? first.slides.slice(1) : []
  return slides.length ? [{ ...first, slides }, ...rest] : rest
}

/** The first `n` sentences of a paragraph, word for word. */
const sentences = (text, n) => text.split(/(?<=[.!?]) (?=[A-Z])/).slice(0, n).join(' ')

/** What the Main Page and the page previews need of every project and research
 *  entry, by id: `intro` is its first full paragraph, `opening` where it starts. */
const ENTRIES = new Map([
  ...projects.map((p) => ({ ...p, section: 'projects' })),
  ...research.entries.map((e) => ({ ...e, section: 'research' })),
].map((e) => {
  const intro = e.detail?.[0].body[0] ?? e.extended[0]
  const photo = e.photos[0]?.slides?.[0] ?? e.photos[0]
  return [e.id, { ...e, name: e.name ?? e.title, intro, opening: e.detail ? intro : e.lead, photo }]
}))

/** A link to an entry, saying its name unless told otherwise. */
const entryLink = (id, label = ENTRIES.get(id).name) => link(label, ENTRIES.get(id).section, id)

/** Text whose [[double brackets]] mark the words that link to entry `id`. */
function linkedText(text, id) {
  const [before, label, after] = text.split(/\[\[|\]\]/)
  return <>{before}{entryLink(id, label)}{after}</>
}

/**
 * The body shared by a research entry and each of its blueprint sheets: meta
 * line, lead (plus the entry's credit), bullet notes, then the long-form prose
 * the desk never reads. Every field is optional.
 */
function ResearchBody({ s }) {
  return (
    <>
      {s.sub ? <p className="wiki__meta">{s.sub}</p> : null}
      {s.lead ? <p>{s.lead}{s.credit ? ` ${s.credit}` : null}</p> : null}
      {s.notes?.length ? (
        <ul className="wiki__list">
          {s.notes.map((n, i) => <li key={i}>{n}</li>)}
        </ul>
      ) : null}
      {s.extended?.length ? (
        <div className="wiki__extended">
          {s.extended.map((para, i) => <p key={i}>{para}</p>)}
        </div>
      ) : null}
    </>
  )
}

/**
 * Wikipedia's infobox: a tinted title band, the lead image, then label/value
 * rows. `rows` is `[label, value]` pairs; a row with no value is left out, and so
 * is the image when an entry has none. The lead image is an ordinary WikiFigure,
 * so it keeps its slideshow and expanded view. Only its title fits as a caption
 * here (simple.css hides the rest); the full caption is in the expanded view.
 */
function Infobox({ title, photo, rows, className = '' }) {
  return (
    <aside className={`wiki__infobox ${className}`} aria-label={title}>
      <div className="wiki__infobox-title">{title}</div>
      {photo ? <WikiFigure photo={photo} className="wiki__infobox-figure" /> : null}
      <table className="wiki__infobox-rows">
        <tbody>
          {rows.filter(([, value]) => value).map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </aside>
  )
}

/** A link that opens in a new tab, or the mail client. */
function OutLink({ href, children }) {
  return (
    <a
      className="wiki-link"
      href={href}
      target={href.startsWith('mailto:') ? undefined : '_blank'}
      rel="noopener noreferrer"
    >
      {children}
    </a>
  )
}

/** "owner/repo", linked, or nothing. */
const repoLink = (url) => url && <OutLink href={url}>{new URL(url).pathname.slice(1)}</OutLink>

/**
 * The resume, embedded inline — simple mode's whole Resume article.
 *
 * This view deliberately shows the real PDF rather than a re-typed transcript:
 * the resume file (public/assets/Bryan-Pham-Resume.pdf, `resume.pdf` in the
 * shared content) is authoritative, so a recruiter reads exactly what they'd get
 * from the download instead of a copy that can drift from it. The desk mode is
 * unaffected — its folded resume sheet still paints `resume.sections` verbatim
 * (src/documents/content/resume.js), so that data stays the single source for
 * the sheet.
 *
 * `<object>` (not `<iframe>`) so browsers with no inline PDF viewer render the
 * children as a real fallback instead of a blank box; the download link above
 * the frame is always there regardless.
 *
 * Phones get a link card instead. iOS Safari and Android Chrome have no inline PDF
 * viewer and refuse *silently*, painting an empty box without falling through to
 * the children, so the choice can't be left to the browser. Both are in the page
 * and simple.css shows one (`wiki__phone-only`, `wiki__not-phone`): the static HTML
 * is the same file for every device. A hidden `<object>` doesn't load its PDF.
 */
function ResumePreview() {
  return (
    <>
      <div className="wiki__pdf wiki__phone-only">
        <div className="wiki__pdf-fallback">
          <p>The resume is a PDF. Phone browsers open it in their own viewer.</p>
          <a className="wiki__download" href={resume.pdf} target="_blank" rel="noopener noreferrer">
            Open resume (PDF) ↗
          </a>
        </div>
      </div>
      <div className="wiki__pdf wiki__not-phone">
        <object
          className="wiki__pdf-frame"
          data={`${resume.pdf}#view=FitH`}
          type="application/pdf"
          aria-label={`${resume.name}, resume (PDF)`}
        >
          <div className="wiki__pdf-fallback">
            <p>This browser can&rsquo;t display the PDF inline.</p>
            <a className="wiki__download" href={resume.pdf} target="_blank" rel="noopener noreferrer">
              Download resume (PDF) ↗
            </a>
          </div>
        </object>
      </div>
    </>
  )
}

/** The booking calendar, which starts from today's date and so isn't in the
 *  prerendered page. */
function Booking() {
  return useHydrated() ? <ContactBooking /> : null
}

/**
 * A project or research entry as an article section: its infobox, then either its
 * muted summary and Objective / Approach / Result, or, for an entry written as a
 * lead with `sheets`, that. A row with no value is left out.
 */
function entrySection(e) {
  const name = e.name ?? e.title
  return {
    id: e.id,
    heading: name,
    description: e.summary ?? e.lead,
    infobox: {
      title: name,
      photo: leadPhoto(e.photos),
      rows: [
        ['Type', e.category],
        ['My role', e.role],
        ['Team', e.team],
        ['Institution', e.program],
        ['Dates', e.dates],
        ['Status', e.status],
        ['Tools', e.tools?.join(', ')],
        ['Source', repoLink(e.source ?? e.github?.url)],
      ],
    },
    photos: restOf(e.photos),
    render: () => (e.detail ? (
      <>
        <p className="wiki__meta">{e.summary}</p>
        {e.detail.map((sec, i) => (
          <div key={i}>
            {sec.heading ? <h3 className="wiki__h3">{sec.heading}</h3> : null}
            <Thumbs photos={sec.photos} />
            {sec.body.map((para, j) => <p key={j}>{para}</p>)}
            <Below photos={sec.photos} />
          </div>
        ))}
      </>
    ) : (
      <>
        <ResearchBody s={e} />
        {e.sheets?.map((s) => (
          <div key={s.id}>
            <h3 className="wiki__h3">{s.title}</h3>
            <Thumbs photos={s.photos} />
            <ResearchBody s={s} />
            <Below photos={s.photos} />
          </div>
        ))}
      </>
    )),
  }
}

/** The resume's jobs, for the About article's table. */
const EXPERIENCE = resume.sections.find((s) => s.label === 'Experience').entries

/**
 * Article definitions, keyed by section id. Every string here comes straight from
 * the shared portfolio data. An article's `description`, or a section's own, is what
 * search results and link previews show under its title.
 */
function buildArticles() {
  return {
    about: {
      title: 'About',
      description: sentences(profile.extended[0], 2),
      extended: profile.extended,
      infobox: {
        title: profile.name,
        photo: profile.photos[0],
        className: 'wiki__infobox--portrait',
        rows: [
          ['Education', resume.sections.find((s) => s.label === 'Education').entries.map((e) => (
            <div key={e.title}>
              {e.title}
              <div className="wiki__infobox-sub">{e.sub}</div>
            </div>
          ))],
          ['Seeking', profile.seeking],
          ['Location', profile.location],
          ['Fields', <span className="wiki__infobox-fields">{disciplineLabels.join(', ')}</span>],
          ['Links', contact.links.map((l, i) => (
            <span key={l.kind}>
              {i ? ' · ' : null}
              <OutLink href={l.href}>{l.kind}</OutLink>
            </span>
          ))],
        ],
      },
      subsections: [
        {
          id: 'experience',
          heading: 'Experience',
          description: `${EXPERIENCE.map((e) => `${e.role}, ${e.org}`).join('. ')}.`,
          render: () => (
            <table className="wiki__table">
              <thead>
                <tr><th>Role</th><th>Organization</th><th>Dates</th><th>Work</th></tr>
              </thead>
              <tbody>
                {EXPERIENCE.map((e) => (
                  <tr key={e.id}>
                    <th scope="row">{e.role}</th>
                    <td>{e.org}</td>
                    {/* Breaks only after the dash, never inside "June 2026". */}
                    <td>{e.dates.replace(/ (?=[\d–])/g, '\u00a0')}</td>
                    <td>{linkedText(e.work, e.id)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ),
        },
      ],
    },

    projects: {
      title: 'Projects',
      description: `Projects by ${profile.name}: ${projects.map((p) => p.name ?? p.title).join(', ')}.`,
      lead: (
        <p>
          Selected hardware and software projects. Jump to{' '}
          <InlineList items={projects.map((p) => entryLink(p.id))} />.
        </p>
      ),
      subsections: projects.map(entrySection),
    },

    research: {
      title: 'Research',
      description: `Research by ${profile.name}: ${research.entries.map((e) => e.title).join(', ')}.`,
      lead: (
        <p>
          Research and lab work. Jump to{' '}
          <InlineList items={research.entries.map((e) => entryLink(e.id))} />.
        </p>
      ),
      subsections: research.entries.map(entrySection),
    },

    // The resume PDF, embedded — this article IS the preview. It carries no
    // subsections: the Education / Experience / Projects / Skills breakdown is
    // in the PDF itself, so re-typing it here would only be a second copy that
    // can drift from the authoritative file. Desk mode still renders those
    // sections from `resume.sections` on its folded sheet.
    resume: {
      title: 'Resume',
      description: `The full resume for ${resume.name}.`,
      // "shown below" is only true where the PDF actually embeds, and phones have
      // the download link on their card (ResumePreview).
      lead: (
        <>
          <p>
            The full resume for <strong>{resume.name}</strong>
            <span className="wiki__not-phone">, shown below</span>.
          </p>
          <p className="wiki__not-phone">
            <a
              className="wiki__download"
              href={resume.pdf}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open or download the PDF ↗
            </a>
          </p>
        </>
      ),
      body: () => <ResumePreview />,
      subsections: [],
    },

    contact: {
      title: 'Contact',
      description: contact.intro,
      // Simple-mode-only lead copy; see `contact.intro` in portfolio.js. The
      // desk's envelope never reads it.
      lead: <p>{contact.intro}</p>,
      subsections: [
        {
          id: 'contact-links',
          heading: 'Contact details',
          render: () => (
            <ul className="wiki__list wiki__contacts">
              {contact.links.map((l, i) => (
                <li key={i}>
                  <span className="wiki__contact-kind">{l.kind}</span>
                  <OutLink href={l.href}>{l.label}</OutLink>
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: 'book-a-meeting',
          heading: 'Book a meeting',
          render: () => <Booking />,
        },
      ],
    },
  }
}

const ARTICLES = buildArticles()

/** Every address there is, old ones included: the build writes a page for each. */
export const PATHS = [
  '/',
  ...Object.entries(ARTICLES).flatMap(([section, a]) => (
    [null, ...a.subsections.map((s) => s.id)].map((anchor) => hrefTo(section, anchor))
  )),
  ...Object.keys(MOVED).map((old) => `/${old}`),
]

/** What a page says about itself to browsers, search engines and link previews. */
export function pageAt(path) {
  const { section, anchor } = parsePath(path)
  const article = ARTICLES[section] // none for 'main', which is MainPage
  const part = article?.subsections.find((s) => s.id === anchor)
  const heading = part?.heading ?? article?.title
  return {
    url: hrefTo(section, anchor),
    title: heading ? `${heading} - ${profile.name}` : `${profile.name} - Portfolio`,
    description: part?.description ?? article?.description ?? mainPage.tagline,
  }
}

/** The words in a piece of content, for the search index. */
const NOT_TEXT = ['id', 'section', 'src', 'link', 'source', 'github', 'layout', 'focus', 'specs', 'dwg', 'intro', 'opening', 'photo']
function textOf(v) {
  if (typeof v === 'string') return v.replace(/\[\[|\]\]/g, '')
  if (!v || typeof v !== 'object') return ''
  return Object.entries(v).filter(([k]) => !NOT_TEXT.includes(k)).map(([, x]) => textOf(x)).join(' ')
}

// Flat search index over every section and subsection. Built once — it only
// depends on the static content.
const SEARCH_INDEX = [
  ...[...ENTRIES.values()].map((e) => (
    { section: e.section, anchor: e.id, label: e.name, text: textOf(e) }
  )),
  { section: 'about', anchor: 'experience', label: 'Experience', text: textOf(EXPERIENCE) },
  {
    section: 'about', anchor: null, label: 'About',
    text: `${profile.name} ${profile.location} ${profile.seeking} ${profile.extended.join(' ')} ${disciplineLabels.join(' ')}`,
  },
  // The Resume article is the embedded PDF, so it has no subsections to index.
  // Its one entry still searches the resume's own words (the section labels and
  // entries desk mode paints) so a query like "SolidWorks" or "Skills" lands on
  // the preview — the document that actually answers it.
  {
    section: 'resume', anchor: null, label: 'Resume (PDF)',
    text: textOf(resume.sections),
  },
  {
    section: 'contact', anchor: 'contact-links', label: 'Contact',
    text: `${contact.intro} ${contact.links.map((l) => `${l.kind} ${l.label}`).join(' ')}`,
  },
  {
    section: 'contact', anchor: 'book-a-meeting', label: 'Book a meeting',
    text: 'book a meeting schedule calendar call',
  },
].map((e, i) => ({ ...e, key: i, haystack: `${e.label} ${e.text}`.toLowerCase() }))

/* ------------------------------------------------------------------ */
/* Appearance settings — SIMPLE MODE ONLY                              */
/* ------------------------------------------------------------------ */
/**
 * Wikipedia's Appearance panel: text size, content width, and colour mode,
 * applied live and remembered across reloads.
 *
 * The settings are data attributes on <html>, and simple.css has one rule per
 * value. A script in index.html sets them before the first paint, because the
 * prerendered page shows before React runs; this keeps them up to date after that.
 */
const APPEARANCE_KEY = 'wiki:appearance'
const APPEARANCE_DEFAULTS = { text: 'standard', width: 'standard', color: 'automatic' }
// value → label, in the order Wikipedia lists them.
const APPEARANCE_OPTIONS = {
  text: [['small', 'Small'], ['standard', 'Standard'], ['large', 'Large']],
  width: [['standard', 'Standard'], ['wide', 'Wide']],
  color: [['automatic', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']],
}

/** Read saved settings, keeping only values the CSS actually has a rule for —
 *  a stale or hand-edited entry falls back to the default for that field
 *  instead of wedging the view into an unstyled state. */
function loadAppearance() {
  try {
    const saved = JSON.parse(localStorage.getItem(APPEARANCE_KEY) ?? 'null')
    const next = { ...APPEARANCE_DEFAULTS }
    for (const key of Object.keys(APPEARANCE_DEFAULTS)) {
      if (APPEARANCE_OPTIONS[key].some(([v]) => v === saved?.[key])) next[key] = saved[key]
    }
    return next
  } catch {
    return APPEARANCE_DEFAULTS // storage blocked or unparseable — use defaults
  }
}

function useAppearance() {
  const [appearance, setAppearance] = useState(loadAppearance)
  // The OS preference, tracked live so 'Automatic' resolves to a real theme and
  // follows a system change without a reload.
  const [systemDark, setSystemDark] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches,
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = (e) => setSystemDark(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(APPEARANCE_KEY, JSON.stringify(appearance))
    } catch {
      // Storage unavailable (private mode / blocked cookies). The settings still
      // apply for this session; only persistence is lost.
    }
  }, [appearance])

  const set = (key, value) => setAppearance((a) => ({ ...a, [key]: value }))
  // 'automatic' is stored as the preference but never applied as-is — the DOM
  // always carries a concrete light/dark so the CSS needs no media query.
  const resolvedColor =
    appearance.color === 'automatic' ? (systemDark ? 'dark' : 'light') : appearance.color
  useEffect(() => {
    Object.assign(document.documentElement.dataset, {
      textSize: appearance.text, width: appearance.width, color: resolvedColor,
    })
  }, [appearance, resolvedColor])

  return { appearance, set }
}

// An appearance/contrast glyph on the WikimediaUI 20×20 grid: a ring with its
// right half filled, the standard "theme" mark.
function AppearanceIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path fill="currentColor" d="M10 2a8 8 0 0 1 0 16z" />
    </svg>
  )
}

/** The docked Appearance panel. Each control writes straight to state, so the
 *  change lands on the next render — no apply button, no reload. */
function AppearancePanel({ appearance, set }) {
  const group = (key, legend) => (
    <fieldset className="wiki__appearance-group">
      <legend className="wiki__appearance-legend">{legend}</legend>
      {APPEARANCE_OPTIONS[key].map(([value, label]) => (
        <label className="wiki__appearance-opt" key={value}>
          <input
            type="radio"
            name={`wiki-appearance-${key}`}
            value={value}
            checked={appearance[key] === value}
            onChange={() => set(key, value)}
          />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  )
  return (
    <aside className="wiki__appearance" aria-label="Appearance">
      <div className="wiki__appearance-inner">
        <p className="wiki__appearance-title">Appearance</p>
        {group('text', 'Text')}
        {group('width', 'Width')}
        {group('color', 'Color')}
      </div>
    </aside>
  )
}

// WikimediaUI "menu" icon — the exact three-bar glyph Vector 2022 uses for
// its main-menu toggle (20×20, bars at y = 3 / 9 / 15).
function MenuIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path fill="currentColor" d="M1 3v2h18V3zm0 6v2h18V9zm0 6v2h18v-2z" />
    </svg>
  )
}

// WikimediaUI "search" magnifying glass (20×20).
function SearchIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path
        fill="currentColor"
        d="M7.5 13c3.04 0 5.5-2.46 5.5-5.5S10.54 2 7.5 2 2 4.46 2 7.5 4.46 13 7.5 13zm4.55.46A7.43 7.43 0 0 1 7.5 15C3.36 15 0 11.64 0 7.5S3.36 0 7.5 0C11.64 0 15 3.36 15 7.5c0 1.71-.57 3.29-1.54 4.55l6.49 6.49-1.41 1.41-6.49-6.49z"
      />
    </svg>
  )
}

/** Quiet links in the slot Wikipedia gives its Donate / Create account / Log in
 *  cluster. Resume is first because phones keep only that one. */
function TopLinks() {
  const links = [{ kind: 'Resume', href: resume.pdf }, ...[...contact.links].reverse()]
  return (
    <nav className="wiki__top-links" aria-label="Resume and profiles">
      {links.map((l) => (
        <OutLink key={l.kind} href={l.href}>{l.kind}</OutLink>
      ))}
    </nav>
  )
}

/**
 * The article's Contents, with the section being read marked as current. The
 * state lives here so scrolling re-renders this list and nothing else.
 */
function Toc({ items, section, anchor }) {
  const [current, setCurrent] = useState(null) // null = above the first section
  const update = useCallback(() => {
    const topOf = (id) => document.getElementById(id)?.getBoundingClientRect().top
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    if (atEnd) {
      // The last sections may be too short to reach the top of the window, so
      // position can't tell them apart: trust the address while it is in view.
      setCurrent(topOf(anchor) >= 0 ? anchor : window.scrollY > 0 ? items.at(-1).id : null)
      return
    }
    const line = window.scrollY > 0 ? window.innerHeight / 4 : 0
    setCurrent(items.findLast((it) => topOf(it.id) <= line)?.id ?? null)
  }, [items, anchor])
  useEffect(() => {
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update])

  return (
    <ul className="wiki__toc-list">
      {[{ id: null, heading: '(Top)' }, ...items].map((it) => (
        <li key={it.heading}>
          <a href={hrefTo(section, it.id)} aria-current={current === it.id ? 'true' : undefined}>
            {it.heading}
          </a>
        </li>
      ))}
    </ul>
  )
}

function PhotoImg({ photo, className }) {
  return (
    <span className={`${className}${photo.plate ? ' wiki__plate' : ''}`} style={sizeOf(photo).style}>
      <img src={photo.src} alt={photo.alt} style={{ objectPosition: photo.focus }} />
    </span>
  )
}

/**
 * The landing page, laid out like Wikipedia's: a welcome strip, then bordered
 * boxes under tinted bands. Driven by `mainPage` in portfolio.js.
 */
function MainPage() {
  const box = (name, heading, body) => (
    <section className={`wiki__mp-box wiki__mp-box--${name}`}>
      <h2>{heading}</h2>
      {body}
    </section>
  )
  const items = (list) => (
    <ul className="wiki__list wiki__mp-items">
      {list.map(({ id, text }) => <li key={text}>{linkedText(text, id)}</li>)}
    </ul>
  )
  const featured = ENTRIES.get(mainPage.featured)
  const selected = [...ENTRIES.values()].filter((e) => e.photo && e !== featured)
  return (
    <article className="wiki__article wiki__mp">
      <header className="wiki__mp-welcome">
        <div>
          <h1>{profile.name}</h1>
          <p>{mainPage.tagline}</p>
        </div>
        <ul>
          {sections.filter((s) => ['projects', 'research', 'resume'].includes(s.id)).map((s) => (
            <li key={s.id}>{link(s.title, s.id)}</li>
          ))}
        </ul>
      </header>
      {box('featured', 'Featured project', (
        <>
          {featured.photo ? entryLink(featured.id, <PhotoImg photo={featured.photo} className="wiki__mp-photo" />) : null}
          <p>
            <strong>{entryLink(featured.id)}</strong>
            <br />
            {sentences(featured.intro, 2)} ({entryLink(featured.id, 'Full article...')})
          </p>
        </>
      ))}
      {box('fields', 'Work by field', (
        <dl>
          {mainPage.fields.map(({ field, items: list }) => (
            <div key={field}>
              <dt>{field}</dt>
              {list.map(({ id, text }) => <dd key={text}>{linkedText(text, id)}</dd>)}
            </div>
          ))}
        </dl>
      ))}
      {box('work', 'Selected work', (
        <div className="wiki__mp-gallery">
          {selected.map((e) => (
            <div key={e.id} style={sizeOf(e.photo).style}>
              {entryLink(e.id, <><PhotoImg photo={e.photo} className="wiki__mp-thumb" />{e.name}</>)}
            </div>
          ))}
        </div>
      ))}
      {box('news', 'In the news', items(mainPage.news))}
      {box('dyk', 'Did you know...', items(mainPage.didYouKnow))}
    </article>
  )
}

/**
 * Wikipedia's page previews: resting the mouse on a link to a project or research
 * entry, or reaching it with the keyboard, shows a card with its picture and first
 * sentence. One listener serves every such link. The card can be hovered, and goes
 * away on Esc, on a click, or when the pointer or focus moves on. Contents and
 * search results are lists to scan, and the featured photo already has its text
 * beside it, so those get none.
 */
const PREVIEWED = 'a[href^="/projects/"], a[href^="/research/"]'
const NOT_PREVIEWED = '.wiki__toc-list, .wiki__results, .wiki__mp-box--featured > a'
const PREVIEW_W = 320 // matches .wiki__preview

function PagePreview() {
  const [shown, setShown] = useState(null) // { a, entry, style }
  const card = useRef(null)

  useEffect(() => {
    let timer
    let current = null
    const show = (a, y) => {
      const entry = ENTRIES.get(a.pathname.split('/').at(-1))
      if (!entry || !a.isConnected) return
      // A link broken over two lines has two boxes: use the one being pointed at.
      const boxes = [...a.getClientRects()]
      const r = boxes.find((b) => y >= b.top && y <= b.bottom) ?? boxes[0]
      const above = window.innerHeight - r.bottom < 340 && r.top > window.innerHeight - r.bottom
      current = a
      setShown({
        a,
        entry,
        style: {
          left: Math.max(8, Math.min(r.left, document.documentElement.clientWidth - PREVIEW_W - 8)),
          top: window.scrollY + (above ? r.top - 8 : r.bottom + 8),
          transform: above ? 'translateY(-100%)' : undefined,
        },
      })
    }
    const hide = () => {
      clearTimeout(timer)
      current = null
      setShown(null)
    }
    const linkAt = (el) => {
      const a = el.closest?.(PREVIEWED)
      return a && !a.closest(NOT_PREVIEWED) ? a : null
    }
    const onOver = (e) => {
      if (e.pointerType === 'touch') return
      clearTimeout(timer)
      const a = linkAt(e.target)
      if ((a && a === current) || card.current?.contains(e.target)) return
      if (a) timer = setTimeout(show, 300, a, e.clientY)
      else if (current) timer = setTimeout(hide, 200)
    }
    const onFocus = (e) => {
      const a = linkAt(e.target)
      hide()
      if (a?.matches(':focus-visible')) timer = setTimeout(show, 300, a)
    }
    const onKey = (e) => { if (e.key === 'Escape') hide() }
    const on = { pointerover: onOver, focusin: onFocus, focusout: hide, keydown: onKey, click: hide }
    for (const type in on) document.addEventListener(type, on[type])
    return () => {
      clearTimeout(timer)
      for (const type in on) document.removeEventListener(type, on[type])
    }
  }, [])

  useEffect(() => {
    shown?.a.setAttribute('aria-describedby', 'wiki-preview')
    return () => shown?.a.removeAttribute('aria-describedby')
  }, [shown])

  if (!shown) return null
  const { entry, style } = shown
  return (
    <div className="wiki__preview" id="wiki-preview" role="tooltip" ref={card} style={style}>
      {entry.photo ? <PhotoImg photo={entry.photo} className="wiki__preview-photo" /> : null}
      <p>
        <strong>{entry.name}</strong>
        <span>{sentences(entry.opening, 1)}</span>
      </p>
    </div>
  )
}

function Article({ article, section, anchor }) {
  return (
    <article className="wiki__article">
      <h1 className="wiki__title">{article.title}</h1>
      {article.subsections.length > 1 ? (
        <details className="wiki__toc-box">
          <summary>Contents</summary>
          <Toc items={article.subsections} section={section} anchor={anchor} />
        </details>
      ) : null}
      {article.infobox ? <Infobox {...article.infobox} /> : null}
      {article.lead ? <div className="wiki__lead">{article.lead}</div> : null}
      {/* Optional longer-form body prose (simple mode only). Renders after the
          lead like a Wikipedia intro; absent or empty just leaves the lead. */}
      {article.extended?.length ? (
        <div className="wiki__extended">
          {article.extended.map((para, i) => <p key={i}>{para}</p>)}
        </div>
      ) : null}
      {/* Optional custom article body (the Resume article's embedded PDF), shown
          between the prose and any subsections. Most articles omit it. */}
      {article.body?.()}
      {article.subsections.map((s) => (
        <section key={s.id} id={s.id} className="wiki__section" tabIndex={-1}>
          <h2 className="wiki__h2">{s.heading}</h2>
          {s.infobox ? <Infobox {...s.infobox} /> : null}
          {s.render()}
          <Below photos={s.photos} />
        </section>
      ))}
    </article>
  )
}

export default function SimpleMode({ path }) {
  const [{ section: active, anchor }, go] = useRoute(path)
  const [query, setQuery] = useState('')
  const [resultsOpen, setResultsOpen] = useState(false)
  // Sidebar visibility, toggled by the header hamburger the way Wikipedia's
  // main-menu button works: open by default on desktop, closed on narrow
  // screens where the hamburger is the primary way into the nav. simple.css does
  // the same by itself until the window's width is known here (null).
  const [navOpen, setNavOpen] = useState(null)
  useEffect(() => setNavOpen(window.matchMedia('(min-width: 800px)').matches), [])
  // Below Wikipedia's 1120px header breakpoint the search bar collapses to an
  // icon-only button; tapping it expands search across the whole bar.
  const [searchOpen, setSearchOpen] = useState(false)
  // Appearance panel: closed until the header toggle opens it, like Wikipedia's.
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const { appearance, set: setAppearance } = useAppearance()
  const searchInputRef = useRef(null)

  // Focus the input when the collapsed (mobile) search expands.
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const closeSearch = () => {
    setResultsOpen(false)
    setSearchOpen(false)
  }

  const article = ARTICLES[active] // none for 'main', which is MainPage
  const { title } = pageAt(hrefTo(active, anchor))
  useEffect(() => { document.title = title }, [title])

  // Follow internal links without a page load, unless they were asked to open in
  // a new tab or window.
  const onClick = (e) => {
    const a = e.target.closest('a[href^="/"]')
    if (!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    go(a.pathname)
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return SEARCH_INDEX.filter((e) => e.haystack.includes(q)).slice(0, 8)
  }, [query])

  return (
    <div
      className={`wiki${navOpen == null ? '' : navOpen ? ' wiki--nav-open' : ' wiki--nav-closed'}${searchOpen ? ' wiki--search-open' : ''}${appearanceOpen ? ' wiki--appearance-open' : ''}`}
      onClick={onClick}
    >
      {/*
        Header replicating Wikipedia's Vector 2022 top bar structure:
        [hamburger][wordmark + tagline][search input + Search button] ... [right slot]
        with the branding swapped for this portfolio and the Donate/Create
        account/Log in cluster replaced by the resume and profile links.
      */}
      <header className="wiki__top">
        <button
          type="button"
          className="wiki__menu"
          aria-label="Main menu"
          aria-expanded={navOpen ?? undefined}
          title="Main menu"
          onClick={() => setNavOpen((v) => !v)}
        >
          <MenuIcon />
        </button>

        <a className="wiki__brand" href={hrefTo('main')}>
          <span className="wiki__brand-name">{profile.name}</span>
          <span className="wiki__brand-tag">engineering portfolio</span>
        </a>

        {/* Enter or the button opens the first result. Clicks inside keep the focus
            in the input, so it only closes when focus really leaves. */}
        <form
          className="wiki__search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault()
            const first = e.currentTarget.querySelector('.wiki__result')
            if (first) first.click()
            else searchInputRef.current.focus()
          }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) closeSearch() }}
          onKeyDown={(e) => { if (e.key === 'Escape') { setQuery(''); closeSearch() } }}
        >
          <div className="wiki__search-field">
            <span className="wiki__search-icon"><SearchIcon /></span>
            <input
              ref={searchInputRef}
              className="wiki__search-input"
              type="search"
              placeholder={`Search ${profile.name}`}
              aria-label={`Search ${profile.name}`}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setResultsOpen(true) }}
              onFocus={() => setResultsOpen(true)}
            />
          </div>
          <button
            type="submit"
            className="wiki__search-btn"
            onMouseDown={(e) => e.preventDefault()}
          >
            Search
          </button>
          {resultsOpen && query.trim().length >= 2 && (
            results.length ? (
              <ul className="wiki__results">
                {results.map((r) => (
                  <li key={r.key}>
                    <a
                      className="wiki__result"
                      href={hrefTo(r.section, r.anchor)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => { setQuery(''); closeSearch() }}
                    >
                      <span className="wiki__result-label">{r.label}</span>{' '}
                      <span className="wiki__result-in">in {r.section}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="wiki__results">
                <p className="wiki__results-empty">No matches for &ldquo;{query.trim()}&rdquo;.</p>
              </div>
            )
          )}
        </form>

        {/* Icon-only search toggle, shown below the 1120px header breakpoint
            exactly where Wikipedia collapses its search box. */}
        <button
          type="button"
          className="wiki__search-toggle"
          aria-label="Search"
          onClick={() => setSearchOpen(true)}
        >
          <SearchIcon />
        </button>

        {/* Appearance toggle, in Wikipedia's slot: the last control before the
            top-right cluster. Shows and hides the docked panel. */}
        <button
          type="button"
          className="wiki__appearance-toggle"
          aria-label="Appearance"
          aria-expanded={appearanceOpen}
          title="Appearance"
          onClick={() => setAppearanceOpen((v) => !v)}
        >
          <AppearanceIcon />
        </button>

        <TopLinks />
      </header>

      <div className="wiki__side">
        <nav aria-label="Site">
          <p className="wiki__nav-head">Navigation</p>
          <ul className="wiki__nav">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  className={`wiki__nav-link${active === s.id ? ' is-active' : ''}`}
                  aria-current={active === s.id ? 'page' : undefined}
                  href={hrefTo(s.id)}
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {article?.subsections.length > 1 ? (
          <nav aria-label="Contents">
            <p className="wiki__nav-head">Contents</p>
            <Toc items={article.subsections} section={active} anchor={anchor} />
          </nav>
        ) : null}
      </div>

      <main className="wiki__main" tabIndex={-1}>
        {article ? <Article article={article} section={active} anchor={anchor} /> : <MainPage />}
      </main>

      <footer className="wiki__foot">This site was last updated on {__BUILD_DATE__}.</footer>

      {appearanceOpen && <AppearancePanel appearance={appearance} set={setAppearance} />}
      <PagePreview />
    </div>
  )
}
