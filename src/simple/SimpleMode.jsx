import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  mainPage, profile, projects, research, resume, contact, sections, disciplineLabels,
} from '../content/portfolio'
import { IS_MOBILE } from '../lib/quality'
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
 */

/** "a, b, and c" for prose. */
function andList(a) {
  if (a.length === 0) return ''
  if (a.length === 1) return a[0]
  if (a.length === 2) return `${a[0]} and ${a[1]}`
  return `${a.slice(0, -1).join(', ')}, and ${a[a.length - 1]}`
}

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

/** An entry's infobox image: its first photo, or the first of a gallery, which
 *  then also shows in full below the text. */
const leadPhoto = (photos) => (photos?.[0]?.layout === 'gallery' ? photos[0].slides[0] : photos?.[0])

/** What the Main Page needs of every project and research entry, by id. */
const ENTRIES = new Map([
  ...projects.map((p) => ({ ...p, section: 'projects', intro: p.detail[0].body[0] })),
  ...research.entries.map((e) => ({ ...e, section: 'research', name: e.title, intro: e.extended[0] })),
].map((e) => [e.id, { ...e, photo: e.photos[0]?.slides?.[0] ?? e.photos[0] }]))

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
 * Mobile skips the embed entirely and offers the card below instead. This is
 * not a size or taste judgement — it is that phone browsers have no inline PDF
 * viewer to embed into: iOS Safari and Android Chrome both refuse to render a
 * plugin-type `<object>`, and (the part that actually bites) they refuse
 * *silently*, painting an empty box without ever falling through to the child
 * content that exists for exactly this case. So the fallback cannot be left to
 * the browser to trigger — on the tier where it is always needed, it must be
 * chosen up front. Tapping through hands the file to the OS viewer, which is
 * where a phone reads a PDF well anyway.
 */
function ResumePreview() {
  if (IS_MOBILE) {
    return (
      <div className="wiki__pdf wiki__pdf--linked">
        <div className="wiki__pdf-fallback">
          <p>The resume is a PDF — phone browsers open it in their own viewer.</p>
          <a className="wiki__download" href={resume.pdf} target="_blank" rel="noopener noreferrer">
            Open resume (PDF) ↗
          </a>
        </div>
      </div>
    )
  }
  return (
    <div className="wiki__pdf">
      <object
        className="wiki__pdf-frame"
        data={`${resume.pdf}#view=FitH`}
        type="application/pdf"
        aria-label={`${resume.name} — resume (PDF)`}
      >
        <div className="wiki__pdf-fallback">
          <p>This browser can&rsquo;t display the PDF inline.</p>
          <a className="wiki__download" href={resume.pdf} target="_blank" rel="noopener noreferrer">
            Download resume (PDF) ↗
          </a>
        </div>
      </object>
    </div>
  )
}

/**
 * Article definitions, keyed by section id. Each is a function of `go` (the
 * navigation callback) so bodies can carry internal cross-links. Every string
 * here comes straight from the shared portfolio data.
 */
function buildArticles(go) {
  const link = (label, section, anchor) => (
    <a className="wiki-link" onClick={() => go(section, anchor)}>{label}</a>
  )

  return {
    about: {
      title: 'About',
      lead: (
        <p>
          <strong>{profile.name}</strong> is a mechanical engineering student based in{' '}
          {profile.location}, working across {andList(disciplineLabels)}.
        </p>
      ),
      // Longer-form body prose the simple mode shows after the lead. Desk mode
      // never reads this; see profile.extended in portfolio.js.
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
          id: 'roles',
          heading: 'Roles',
          render: () => (
            <ul className="wiki__list">
              {profile.roles.map((r, i) => (
                <li key={i}>
                  {r.lead}
                  {r.section
                    ? link(r.emphasis, r.section)
                    : <strong>{r.emphasis}</strong>}
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: 'focus',
          heading: 'Current focus',
          render: () => (
            <>
              <p>
                Current work spans{' '}
                <InlineList
                  items={profile.now.map((n) =>
                    n.section ? link(n.label, n.section) : n.label,
                  )}
                />.
              </p>
              <blockquote className="wiki__quote">&ldquo;{profile.motto}&rdquo;</blockquote>
            </>
          ),
        },
      ],
    },

    projects: {
      title: 'Projects',
      lead: (
        <p>
          Selected hardware and software projects. Jump to{' '}
          <InlineList items={projects.map((p) => link(p.name, 'projects', p.id))} />.
        </p>
      ),
      subsections: projects.map((p) => ({
        id: p.id,
        heading: p.name,
        infobox: {
          title: p.name,
          photo: leadPhoto(p.photos),
          rows: [
            ['Type', p.category],
            ['Status', p.status],
            ['Tools', p.tools.join(', ')],
            ['Source', p.github?.url
              ? <OutLink href={p.github.url}>{new URL(p.github.url).pathname.slice(1)}</OutLink>
              : null],
          ],
        },
        photos: p.photos,
        render: () => (
          <>
            <p className="wiki__meta">{p.summary}</p>
            {p.detail?.map((sec, i) => (
              <div key={i}>
                {sec.heading ? <h3 className="wiki__h3">{sec.heading}</h3> : null}
                <Thumbs photos={sec.photos} />
                {sec.body.map((para, j) => <p key={j}>{para}</p>)}
                <Below photos={sec.photos} />
              </div>
            ))}
          </>
        ),
      })),
    },

    research: {
      title: 'Research',
      lead: (
        <p>
          Research and lab work. Jump to{' '}
          <InlineList items={research.entries.map((e) => link(e.title, 'research', e.id))} />.
        </p>
      ),
      // One subsection per research entry. An entry and its blueprint sheets
      // share a shape, so the same body renders both; the sheets nest under the
      // entry as h3s. The entry's lead image is in its infobox; sheet figures ride
      // their h3.
      subsections: research.entries.map((e) => ({
        id: e.id,
        heading: e.title,
        infobox: {
          title: e.title,
          photo: leadPhoto(e.photos),
          rows: [['Institution', e.program], ['Location', e.org]],
        },
        photos: e.photos,
        render: () => (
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
        ),
      })),
    },

    // The resume PDF, embedded — this article IS the preview. It carries no
    // subsections: the Education / Experience / Projects / Skills breakdown is
    // in the PDF itself, so re-typing it here would only be a second copy that
    // can drift from the authoritative file. Desk mode still renders those
    // sections from `resume.sections` on its folded sheet.
    resume: {
      title: 'Resume',
      // "shown below" is only true where the PDF actually embeds, and the lead's
      // download link would be a second copy of the one on mobile's link card
      // (ResumePreview) — so on that tier the lead just introduces it and lets
      // the card carry the single call to action.
      lead: IS_MOBILE ? (
        <p>
          The full resume for <strong>{resume.name}</strong>.
        </p>
      ) : (
        <>
          <p>
            The full resume for <strong>{resume.name}</strong>, shown below.
          </p>
          <p>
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
          render: () => <ContactBooking />,
        },
      ],
    },
  }
}

// Flat search index over every section and subsection. Built once — it only
// depends on the static content.
const SEARCH_INDEX = [
  {
    section: 'about', anchor: 'roles', label: 'About',
    text: `${profile.name} ${profile.location} ${profile.roles.map((r) => r.lead + r.emphasis).join(' ')} ${profile.motto} ${profile.now.map((n) => n.label).join(' ')}`,
  },
  ...projects.map((p) => ({
    section: 'projects', anchor: p.id, label: p.name,
    text: `${p.name} ${p.category} ${p.summary} ${(p.detail ?? []).map((d) => `${d.heading ?? ''} ${d.body.join(' ')} ${(d.photos ?? []).flatMap((ph) => ph.slides ?? [ph]).map((ph) => `${ph.title ?? ''} ${ph.caption ?? ''}`).join(' ')}`).join(' ')} ${(p.tools ?? []).join(' ')} ${p.status ?? ''} ${(p.photos ?? []).flatMap((ph) => ph.slides ?? [ph]).map((ph) => `${ph.title ?? ''} ${ph.caption ?? ''}`).join(' ')}`,
  })),
  ...research.entries.map((e) => ({
    section: 'research', anchor: e.id, label: e.title,
    text: [e, ...(e.sheets ?? [])]
      .map((s) => `${s.title} ${s.sub ?? ''} ${s.lead ?? ''} ${s.credit ?? ''} ${s.program ?? ''} ${s.org ?? ''} ${(s.notes ?? []).join(' ')} ${(s.photos ?? []).flatMap((ph) => ph.slides ?? [ph]).map((ph) => `${ph.title ?? ''} ${ph.caption ?? ''}`).join(' ')}`)
      .join(' '),
  })),
  // The Resume article is the embedded PDF, so it has no subsections to index.
  // Its one entry still searches the resume's own words (the section labels and
  // entries desk mode paints) so a query like "SolidWorks" or "Skills" lands on
  // the preview — the document that actually answers it.
  {
    section: 'resume', anchor: null, label: 'Resume (PDF)',
    text: resume.sections
      .map((sec) => `${sec.label} ${sec.entries.map((e) => `${e.title} ${e.sub}`).join(' ')}`)
      .join(' '),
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

// Instant, like Wikipedia. The offset under the sticky header is
// `scroll-padding-top` in simple.css.
function scrollToAnchor(id) {
  if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' })
  else window.scrollTo(0, 0)
}

/* ------------------------------------------------------------------ */
/* Appearance settings — SIMPLE MODE ONLY                              */
/* ------------------------------------------------------------------ */
/**
 * Wikipedia's Appearance panel: text size, content width, and colour mode,
 * applied live and remembered across reloads.
 *
 * The settings are data attributes on the `.wiki` root, and simple.css has one
 * rule per value. Dark mode re-points the colour tokens on <html>, because the
 * page itself scrolls and its scrollbar and overscroll need the theme too.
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
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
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

  return { appearance, set, resolvedColor }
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
function Toc({ items }) {
  const [current, setCurrent] = useState(null) // null = above the first section
  const clicked = useRef(null)
  const update = useCallback(() => {
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
    if (atEnd) {
      // The last sections may be too short to reach the top of the window, so
      // position can't tell them apart: trust the link that was clicked.
      setCurrent(clicked.current ?? (window.scrollY > 0 ? items.at(-1).id : null))
      return
    }
    clicked.current = null
    const line = window.scrollY > 0 ? window.innerHeight / 4 : 0
    setCurrent(items.findLast((it) =>
      document.getElementById(it.id)?.getBoundingClientRect().top <= line)?.id ?? null)
  }, [items])
  useEffect(() => {
    clicked.current = null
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
          <a
            href={`#${it.id ?? ''}`}
            aria-current={current === it.id ? 'true' : undefined}
            onClick={(e) => {
              e.preventDefault()
              scrollToAnchor(it.id)
              clicked.current = it.id
              update()
            }}
          >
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
function MainPage({ go }) {
  const link = (id, children, cls = '') => (
    <a className={`wiki-link ${cls}`} onClick={() => go(ENTRIES.get(id).section, id)}>{children}</a>
  )
  const box = (name, heading, body) => (
    <section className={`wiki__mp-box wiki__mp-box--${name}`}>
      <h2>{heading}</h2>
      {body}
    </section>
  )
  // [[double brackets]] mark an item's linked words.
  const items = (list) => (
    <ul className="wiki__list">
      {list.map(({ id, text }) => {
        const [before, label, after] = text.split(/\[\[|\]\]/)
        return <li key={text}>{before}<strong>{link(id, label)}</strong>{after}</li>
      })}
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
            <li key={s.id}><a className="wiki-link" onClick={() => go(s.id)}>{s.title}</a></li>
          ))}
        </ul>
      </header>
      {box('featured', 'Featured project', (
        <>
          {featured.photo ? link(featured.id, <PhotoImg photo={featured.photo} className="wiki__mp-photo" />, 'wiki__mp-photo-link') : null}
          <p>
            <strong>{link(featured.id, featured.name)}</strong>
            <br />
            {featured.intro} ({link(featured.id, 'Full article...')})
          </p>
        </>
      ))}
      {box('news', 'In the news', items(mainPage.news))}
      {box('dyk', 'Did you know...', items(mainPage.didYouKnow))}
      {box('work', 'Selected work', (
        <div className="wiki__mp-gallery">
          {selected.map((e) => (
            <div key={e.id} style={sizeOf(e.photo).style}>
              {link(e.id, <><PhotoImg photo={e.photo} className="wiki__mp-thumb" />{e.name}</>)}
            </div>
          ))}
        </div>
      ))}
    </article>
  )
}

function Article({ article }) {
  return (
    <article className="wiki__article">
      <h1 className="wiki__title">{article.title}</h1>
      {article.subsections.length > 1 ? (
        <details className="wiki__toc-box">
          <summary>Contents</summary>
          <Toc items={article.subsections} />
        </details>
      ) : null}
      {article.infobox ? <Infobox {...article.infobox} /> : null}
      <div className="wiki__lead">{article.lead}</div>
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
        <section key={s.id} id={s.id} className="wiki__section">
          <h2 className="wiki__h2">{s.heading}</h2>
          {s.infobox ? <Infobox {...s.infobox} /> : null}
          {s.render()}
          <Below photos={s.photos} />
        </section>
      ))}
    </article>
  )
}

export default function SimpleMode() {
  const [active, setActive] = useState('main')
  const [pending, setPending] = useState(null)
  const [query, setQuery] = useState('')
  const [resultsOpen, setResultsOpen] = useState(false)
  // Sidebar visibility, toggled by the header hamburger the way Wikipedia's
  // main-menu button works: open by default on desktop, closed on narrow
  // screens where the hamburger is the primary way into the nav.
  const [navOpen, setNavOpen] = useState(
    () => window.matchMedia('(min-width: 800px)').matches,
  )
  // Below Wikipedia's 1120px header breakpoint the search bar collapses to an
  // icon-only button; tapping it expands search across the whole bar.
  const [searchOpen, setSearchOpen] = useState(false)
  // Appearance panel: closed until the header toggle opens it, like Wikipedia's.
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const { appearance, set: setAppearance, resolvedColor } = useAppearance()
  const searchInputRef = useRef(null)

  // Focus the input when the collapsed (mobile) search expands.
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  const go = (section, anchor = null) => {
    setActive(section)
    setPending(anchor)
    setQuery('')
    setResultsOpen(false)
  }

  // After a navigation commits, jump to the requested anchor or the top of the
  // article. Runs on section change so switching also resets the scroll.
  useEffect(() => {
    scrollToAnchor(pending)
  }, [active, pending])

  const articles = useMemo(() => buildArticles(go), [])
  const article = articles[active] // none for 'main', which is MainPage

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return []
    return SEARCH_INDEX.filter((e) => e.haystack.includes(q)).slice(0, 8)
  }, [query])

  return (
    <div
      className={`wiki${navOpen ? '' : ' wiki--nav-closed'}${searchOpen ? ' wiki--search-open' : ''}${appearanceOpen ? ' wiki--appearance-open' : ''}`}
      // The appearance settings ride the root element as data attributes; every
      // rule that reads them is scoped to `.wiki` (see useAppearance above).
      data-text-size={appearance.text}
      data-width={appearance.width}
      data-color={resolvedColor}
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
          aria-expanded={navOpen}
          title="Main menu"
          onClick={() => setNavOpen((v) => !v)}
        >
          <MenuIcon />
        </button>

        <button className="wiki__brand" type="button" onClick={() => go('main')}>
          <span className="wiki__brand-name">{profile.name}</span>
          <span className="wiki__brand-tag">engineering portfolio</span>
        </button>

        <div className="wiki__search" role="search">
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
              onBlur={() => setTimeout(() => { setResultsOpen(false); setSearchOpen(false) }, 150)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') { setQuery(''); setResultsOpen(false); setSearchOpen(false) }
              }}
            />
          </div>
          <button
            type="button"
            className="wiki__search-btn"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (results.length) go(results[0].section, results[0].anchor)
              else searchInputRef.current?.focus()
            }}
          >
            Search
          </button>
          {resultsOpen && query.trim().length >= 2 && (
            results.length ? (
              <ul className="wiki__results">
                {results.map((r) => (
                  <li key={r.key}>
                    <button
                      type="button"
                      className="wiki__result"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => go(r.section, r.anchor)}
                    >
                      <span className="wiki__result-label">{r.label}</span>{' '}
                      <span className="wiki__result-in">in {r.section}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="wiki__results">
                <p className="wiki__results-empty">No matches for &ldquo;{query.trim()}&rdquo;.</p>
              </div>
            )
          )}
        </div>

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
                <button
                  type="button"
                  className={`wiki__nav-link${active === s.id ? ' is-active' : ''}`}
                  aria-current={active === s.id ? 'page' : undefined}
                  onClick={() => go(s.id)}
                >
                  {s.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        {article?.subsections.length > 1 ? (
          <nav aria-label="Contents">
            <p className="wiki__nav-head">Contents</p>
            <Toc items={article.subsections} />
          </nav>
        ) : null}
      </div>

      <main className="wiki__main">
        {article ? <Article article={article} /> : <MainPage go={go} />}
      </main>

      {appearanceOpen && <AppearancePanel appearance={appearance} set={setAppearance} />}
    </div>
  )
}
