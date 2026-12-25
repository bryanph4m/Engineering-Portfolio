/**
 * The single source of truth for every word of portfolio *substance*.
 *
 * Two presentation layers read from here and neither owns the copy:
 *   - the desk scene (src/documents/content/*) paints these strings onto
 *     canvas paper textures, and
 *   - the simple/recruiter mode (src/simple/*) renders them as a
 *     Wikipedia-style article.
 * Edit a fact once here and both modes update — they never drift.
 *
 * Provenance: everything factual below is sourced from the resume PDF at
 * /public/assets/Bryan-Pham-Resume.pdf, the public GitHub account
 * (github.com/bryanph4m), and vetted project write-ups provided by the
 * author. If a claim isn't backed by one of those, it doesn't belong here.
 *
 * Per-project prose lives in each entry's `detail` array — a list of
 * `{ heading, body: [paragraphs], photos: [] }` sections. Both faces render it:
 * the desk flipbook flows it across as many flip-pages as it needs
 * (src/documents/content/projects.js), and the simple mode renders it as
 * article prose. `specs` stays the at-a-glance highlight list; `detail` is
 * the narrative. Keep the two complementary, not duplicative.
 *
 * Since 2026-09-03 every project's `detail` is the same three sections in the
 * same order — Objective, Approach, Result — plus two small secondary fields,
 * `tools` and `status`, that both faces render as metadata rather than prose.
 * The full convention is documented on `projects` below; it is the standard for
 * new entries, not just a description of the current ones.
 *
 * Casing convention: text is stored in its natural, human-readable case
 * (correct acronyms and all). The desk's drafting sheets happen to render a
 * lot of it in ALL CAPS, so those painters uppercase on the way out — an
 * exact, lossless transform. Anything the desk renders verbatim (subtitles,
 * hand-written notes, resume entries, contact links) is stored here exactly
 * as it should appear so both layers stay identical.
 *
 * Photos: several sections carry a `photos: []` array. Each entry is one photo,
 * shared by both faces but presented differently and NEVER duplicated:
 *
 *   {
 *     src:     '/assets/photos/name.jpg', // path under /public ('' → placeholder)
 *     title:   'Short figure title',       // simple mode: bold caption lead-in
 *     caption: 'One or two sentences.',    // simple mode: figure description
 *     date:    'June 2026',                // simple mode: optional, muted meta
 *     credit:  'Photo by …',               // simple mode: optional attribution
 *     alt:     'Plain description …',       // simple mode: <img> alt text (a11y)
 *     link:    'https://github.com/…',      // both modes: where the photo clicks through to
 *     plate:   true,                       // simple mode: see "Plates" below
 *     layout:  'wide',                     // simple mode: see "Layouts" below
 *     focus:   'center 86%',               // simple mode: optional, the part to keep
 *                                          // when the Main Page crops it (default: centre)
 *   }
 *
 *   - Simple / Wikipedia mode puts the FIRST entry of `projects[].photos`,
 *     `research.entries[].photos` and `profile.photos` in that section's infobox,
 *     captioned with its title; the full caption is in the expanded view. Every
 *     other photo is a figure drawn by its `layout`, with a title, a muted
 *     caption and a muted date · credit line.
 *   - Desk mode pulls ONLY `src` and `link`, and pins the bare photo to the page
 *     as a polaroid (white frame, a little tilt, a drop shadow) — no title,
 *     caption or other text is ever shown on or near it there.
 *
 * `link` is the one field both faces read the same way: the photo becomes a
 * click-through to that URL — an anchor around the simple mode's <img>, and a
 * link hotspot on the desk sheet under the polaroid's footprint (lib/photos.js),
 * which opens while the document is held open, just like the desk's other
 * painted links. It is manual editorial data like the rest of the entry, so it
 * points at wherever the work actually lives — often someone else's repo, since
 * team projects are hosted under a teammate's account, and not always GitHub.
 * A photo with no `link` simply isn't clickable in either mode; leave it off
 * rather than guess a URL.
 *
 * Layouts (simple mode): an entry's optional `layout` says how it is drawn.
 *   - 'thumb' (leave it out): floated right, text wrapping beside it. Keep a
 *     section to as many as its text is tall, or they leave a blank band.
 *   - 'wide': under the section's text, as wide as the article or the image,
 *     whichever is less. For anything too detailed or too long to read at 280px.
 *   - 'gallery': under the section's text, every one of its `slides` side by side
 *     at one height, each with its caption. For different images of one subject.
 * An entry of the form `{ slides: [photo, photo, …] }` is ONE slot. As a 'gallery'
 * it shows them all; otherwise it is a slideshow, so use that only for two views
 * of the same thing. When the first entry of a list that feeds an infobox is a
 * gallery, its first slide is the infobox image and the whole set shows below.
 *
 * Plates (simple mode): `plate: true` marks an image drawn on white, such as a CAD
 * render, drawing or plot. It gets a light padded background in both themes, so
 * it doesn't glare in dark mode. Leave it off photos and dark screenshots.
 *
 * Which lists reach the desk:
 *   - `projects[].photos`, `projects[].detail[].photos` and
 *     `research.entries[].sheets[].photos` → polaroids that ride the same pagination as
 *     the text (each photo reserves space and flows onto the next page if the
 *     current one is full). A section's own photos land with that section, so
 *     an Approach image follows the Approach prose onto whichever flip-page it
 *     ended up on.
 *   - `profile.photos` → the FIRST entry is a polaroid on the index card,
 *     pinned to a reserved column the card's copy is measured around
 *     (src/documents/content/about.js). Any further entries are simple-mode
 *     figures only — the card has room for one.
 *   - `research.entries[].photos` → simple-mode figures only (like the `extended` prose;
 *     the blueprint's intro has no room for one). Per-sheet photos go on
 *     `research.entries[].sheets[].photos` instead.
 *
 * Drop image files in /public/assets/photos/ (see that folder's README and the
 * repo README's "Photos" section). Until a listed file exists, both modes show
 * a clear placeholder in its place, so a not-yet-added image never breaks
 * either view. Leave a section's `photos` empty ([]) for none.
 */

export const profile = {
  name: 'Bryan Pham',
  location: 'Los Angeles, CA',
  // REVIEW: the Seeking row of the About infobox, from the recruiter-pass brief.
  seeking: 'Internships and co-ops in mechanical, manufacturing, quality and test, flight test and hardware engineering',
  // the Fields row of the About infobox
  disciplines: ['mechanical engineering', 'rocketry', 'ai', 'embedded systems'],
  // The About article's text, one string per paragraph.
  extended: [
    // REVIEW: the wording given in the recruiter-pass brief.
    "I'm a mechanical engineering student at UCLA. I design car stands and weld fixtures for Bruin Formula Racing, and I build camera hardware for the Warlaumont Lab. Before UCLA I co-founded Mission Launch Rocketry at Mission College and led its 52 members. I spent summer 2026 there working on a high-power rocket with active tilt/roll control.",
  ],
  // Figures for the About section, in the shape documented at the top of this
  // file. Unlike `research.entries[].photos` (still simple-mode-only), these DO reach the
  // desk: the simple mode renders each as a Wikipedia figure beside the About
  // article, and the desk's index card pins the first one as a bare polaroid in
  // the reserved photo column (src/documents/content/about.js).
  photos: [
    {
      // TODO: the photo is clearly a park or campus memorial with a pagoda-topped
      // stone tower and Chinese characters laid out in white on the lawn, but I
      // can't tell where or when from the image alone. Name the place in the
      // caption if you want it called out, and confirm the date below.
      src: '/assets/photos/bryan-portrait.jpg',
      caption: 'Standing on the walkway up to a pagoda-topped stone memorial, with the inscription set in white across the lawn on either side.',
      date: '2026',
      credit: '',
      alt: 'Bryan Pham standing on a stone walkway in a park, wearing a navy zip-up jacket and black pants, in front of a tall stone memorial with a green pagoda roof, with lawns, trees, and large white Chinese characters laid out on the grass behind him.',
    },
  ],
}

/**
 * The Projects article shows these in this order, so the first is the one a
 * recruiter meets first.
 *
 * Every project except the rocket follows the same five-field shape. This is the
 * standard for new entries too — a project that doesn't fill all five isn't finished.
 *
 *   detail: three sections, in this order and with these exact headings —
 *     Objective  what it set out to do, and why. The problem or the goal.
 *     Approach   how it was built: architecture, technique, the decisions.
 *     Result     what it actually reached: awards, demo state, metrics, and
 *                honestly, where it stopped.
 *   tools:  short list of languages / frameworks / services / hardware, shown
 *           as metadata (an infobox row in the simple mode), never as prose.
 *   status: one short label — 'Actively developed', 'Completed',
 *           'In development (bench prototype)', 'On hold'. `'TODO'` where the
 *           real status genuinely isn't knowable from the résumé or the repo;
 *           a guess is worse than a marker.
 *
 * `summary` is the muted line under the heading: state a result or a number, not a
 * category. Four optional fields, on research entries too, are infobox rows: `role`
 * (what I did), `team`, `dates`, and `source` (a repo that isn't under bryanph4m;
 * see `github` for those that are). Leave one out when it isn't known.
 *
 * Each `detail` section also takes its own `photos: []`, in exactly the shape
 * documented at the top of this file. Approach and Result carry empty ones
 * ready to fill: drop a photo in there and it lands with that section in both
 * faces — a floated figure in the simple mode, a polaroid pinned to whichever
 * flip-page the section flowed onto in the desk. The project-level `photos`
 * below stays what it was: the entry's lead image.
 */
export const projects = [
  {
    // REVIEW: text corrected 2026-12-24, at the author's request, to the résumé and to
    // the team's repos: the flight firmware on the `ESP` branch of
    // github.com/Thrust-Stack/Avionics-Bay (to 2026-08-24; its `main` README is from
    // July and out of date) and github.com/Thrust-Stack/ABGSWebsite. The schedule is
    // from the author's slideshow. Four canards is the team site's count, confirmed by
    // the author 2026-12-24 (the firmware only names pins for two). It keeps a
    // research entry's shape (lead, extended, sheets), so check:projects exempts it.
    id: 'rocket',
    title: 'Tilt/Roll-Control Rocket',
    program: 'Mission College',
    // REVIEW: infobox rows only. Role and dates are the résumé's; the rest is from
    // this entry's own text.
    role: 'Design & Manufacturing Engineering Intern',
    team: 'Four students',
    dates: 'June 2026 – Sept 2026',
    status: 'Flight ready, not yet flown',
    tools: ['SolidWorks', 'SimScale', 'Python', 'ESP32'],
    org: 'Santa Clara, CA',
    dwg: 'MC-001',
    // the subsection lead; the vehicle → flight pipeline in one line
    lead: 'SolidWorks airframe → SimScale CFD → active roll control for a high-power model rocket.',
    // full-sentence attribution the simple mode appends to the lead
    credit: 'Built at Mission College as a Design & Manufacturing Engineering intern on a four-student team.',
    // The body text after the lead: one string per paragraph. The Main Page's Featured
    // project box shows the first two sentences.
    // TODO: update the last paragraph after the first launch. No next date, at the author's request.
    extended: [
      'This is a high-power model rocket that actively controls its own roll, built to fly on an AeroTech H219 motor. Most rockets pick up roll from tiny fin misalignments, and left alone that roll builds through boost. Four servo-driven canards near the nose push back against it: the avionics bay measures how fast the airframe is rolling and turns the canards to hold it near zero through boost and coast.',
      "An ESP32 is the flight computer. It reads an MPU6500 IMU for roll rate and acceleration, a BMP585 altimeter and a GPS, drives the canard servos, and logs the flight to a microSD card. A separate Heltec V4 board sends telemetry to the ground over a 915 MHz LoRa radio, so a busy radio can't hold up the control loop. The servos have their own battery and step-down converter, which keeps their current spikes off the electronics supply.",
      "Roll control is implemented and tested on the bench. Tilt is estimated from the accelerometer and used as a safety check, but the canards don't correct it yet. The rocket has not flown. It was flight ready on July 31, but the launches planned for August 1 and 15 were canceled.",
    ],
    // Simple-mode-only figures for this entry's intro (rendered after the
    // lead, like `extended`). Per-page desk polaroids live on `sheets[].photos`
    // below, not here. Same entry shape documented at the top of this file.
    photos: [
      {
        slides: [
          {
            src: '/assets/photos/rocket-airframe.jpg',
            focus: 'center 86%', // the rocket itself, below the screens
            title: 'The airframe',
            caption: 'The assembled airframe laid out beside its avionics, with the radio boards and a servo being bench tested against live telemetry and the SolidWorks model. The Raspberry Pi in this photo was for onboard video and came out on July 27.',
            date: '2026',
            credit: '',
            alt: 'A model rocket airframe with its nose cone laid diagonally across a round table, surrounded by a Raspberry Pi, breadboarded electronics and a servo, with a monitor and laptops showing flight code, telemetry, and a SolidWorks model of the rocket.',
            link: 'https://abgsccc-website.vercel.app/',
          },
          {
            src: '/assets/photos/rocket-labelled-build.jpg',
            title: 'The built airframe',
            caption: 'The assembled rocket, labeled: ogive nose cone, reinforced tube, the servo fin can with its NACA 0012 airfoil canards, and the static fin can with NACA 0012 airfoil fins.',
            date: '2026',
            credit: '',
            alt: 'A black and gray rocket held upright in a classroom, with hand-lettered labels pointing to the nose cone, reinforced tube, servo fin can, airfoil canards, static fin can and airfoil fins.',
          },
        ],
      },
    ],
    // Per-sheet `sub`/`lead`/`notes` are the desk blueprint's copy (desk mode reads
    // only those; see src/documents/content/research.js). Each sheet's `extended`
    // is longer-form prose for the simple/recruiter mode ONLY — the simple mode
    // renders it under that sheet's bullets, the desk never reads it. Same
    // shape as the entry's `extended` above: an array of paragraph strings, one per
    // paragraph. Sourced from the Avionics-Bay README
    // (github.com/Thrust-Stack/Avionics-Bay); leave empty to render just the bullets.
    sheets: [
      {
        id: 'vehicle',
        title: 'Vehicle Overview',
        sub: 'High-power model rocket · 22-part SolidWorks assembly',
        lead: 'An airframe that stays stable and structurally sound with active roll control on board.',
        notes: [],
        // REVIEW: the parts and the stability figure are the résumé's.
        extended: [
          'I designed the airframe as a 22-part SolidWorks assembly that includes the body tubes, couplers, avionics bay plates, servo mounts, canard shaft bearings and a fin jig for repeatable alignment. Fixed airfoil fins at the tail keep the rocket stable, with a margin of at least 1.0 cal, and the four canards near the nose are the only surfaces that move. The 3D-printed nose cone doubles as the avionics bay. An earlier build also carried a Raspberry Pi 5 and a Pi Camera Module 3 on their own mount for onboard video, and the Pi came out on July 27. The motor in the model is an inert stand-in, used only for mass and fit.',
        ],
        photos: [
          {
            layout: 'wide',
            src: '/assets/photos/rocket-cutaway.jpg',
            plate: true,
            title: 'Vehicle architecture',
            caption: 'Section view of the SolidWorks airframe, tail to nose: stabilizing fins, parachute bay, canard fin can and avionics bay. A fin can spins on bearings so the structure avoids an adverse roll moment.',
            date: '2026',
            credit: '',
            alt: 'Side section view of the rocket CAD model, showing the internal tubes, the fin can at the tail, the canard section in the middle and the long nose cone at the right.',
          },
          {
            // TODO: name the three parts in the caption if you want them called
            // out. The slideshow shows them without labels.
            src: '/assets/photos/rocket-airframe-parts.png',
            plate: true,
            title: 'Parts from the 22-part assembly',
            caption: 'Three of the parts I modeled in SolidWorks for the airframe, starting with the nose cone.',
            date: '2026',
            credit: '',
            alt: 'Three CAD parts side by side: a black ogive nose cone, a black cylindrical tube section with round holes, and a gray octagonal ring with four slots.',
          },
        ],
      },
      {
        id: 'cfd',
        title: 'CFD Validation',
        sub: 'SimScale · aerodynamic performance before fabrication',
        notes: [
          'Validates drag, pressure distribution, and stability',
          '162 CFD simulations run in SimScale',
          'Simulated prior to fabrication',
        ],
        // REVIEW: the figure follows the résumé (re-read 2026-12-15): "Ran 162
        // CFD simulations in SimScale". It replaces the earlier "3000+ hours of
        // CFD", which the résumé no longer states. (reconciled by /sync-content)
        extended: [
          'Before anything got fabricated, the airframe went through CFD to check that the aerodynamics held up. The repo keeps a dedicated CFD variant of the SolidWorks assembly, cleaned up and exported to STEP so it drops into the solver without the mechanical detail that would choke a mesh, and the motor is stubbed out with an inert fake-motor part so it still contributes mass and fit without standing in as a real thrust source. I ran the aerodynamic work in SimScale. The point was to understand how the airframe and canards sit in the flow before committing to cut parts, so the fin and canard geometry could be settled on the model rather than discovered on the pad.',
        ],
        photos: [{ layout: 'gallery', slides: [
          {
            src: '/assets/photos/rocket-cfd-velocity.jpg',
            plate: true,
            title: 'SimScale velocity field',
            caption: 'Velocity magnitude around the rocket in SimScale, one of the 162 CFD runs.',
            date: '2026',
            credit: '',
            alt: 'SimScale screenshot with the simulation tree and filter panel on the left and the rocket on the right, colored by velocity magnitude in a pale yellow flow field.',
          },
          {
            src: '/assets/photos/rocket-roll-authority-curves.jpg',
            plate: true,
            title: 'Roll authority by canard deflection',
            caption: 'Rotational acceleration against vertical velocity, one curve per canard deflection from 0.55° to 9.90°, across 33–113 m/s.',
            date: '2026',
            credit: '',
            alt: 'Line chart titled Vertical Velocity vs Rotational Acceleration, with about eighteen colored curves rising steeply from 40 to 110 m/s, one per canard angle.',
          },
          {
            src: '/assets/photos/rocket-roll-authority-surface.jpg',
            plate: true,
            title: 'Modeled actuation response',
            caption: 'The sweep as a surface, fit by α_roll ≈ 0.03338·V²·δ (R² ≈ 0.99917), predicting 14 to 4188 deg/s². Roll authority scales with dynamic pressure and linearly with deflection, which informed servo sizing and gain scheduling.',
            date: '2026',
            credit: '',
            alt: 'Blue 3D surface plot rising in a curved wedge, with colored data points from the CFD runs scattered across it.',
          },
        ] }],
      },
      {
        id: 'control',
        title: 'Roll Control System',
        sub: 'ESP32 flight computer · 100 Hz loop · canards limited to ±7.5°',
        notes: [
          '100 Hz roll-rate loop running on the ESP32',
          'Canards limited to ±7.5° in flight',
          'Every control step logged to microSD, with telemetry sent down over LoRa',
        ],
        // REVIEW: from the firmware. The Kalman filter, scheduled gain and 0.5 s cutoff
        // on the résumé are in the laptop controller (BasicRollControl.py), not in the
        // flight firmware, so the text says which version had them.
        extended: [
          'Every 10 ms the ESP32 reads the gyro, compares the roll rate with a target of zero and sends a proportional correction to the canard servos. Control is allowed only while the rocket is above its launch altitude and within 90° of upright. Otherwise the canards sit at neutral, which is also where they start when the board powers up.',
          'The first version ran hardware-in-the-loop, which kept the control code quick to change. The board streamed its sensor data over USB to a 100 Hz Python controller on a laptop, and the canard angle came back the same way. That controller estimated roll rate with a Kalman filter, scheduled its gain against vertical velocity so the canards moved less at high speed, and went to neutral if the telemetry was more than 0.5 s old. In late July the loop moved onto the ESP32 with a fixed gain, so in flight it depends on neither a laptop nor the radio.',
          'The firmware also has two test programs. The bench test holds a roll position with much larger canard angles and skips the flight checks, so it is for the ground only. The flight roll test waits until the rocket is above 200 m, rolls it 90° on command at 180° per second, holds for 0.2 s and rolls it back. If that takes longer than 2.5 s, the canards lock at neutral.',
        ],
        photos: [
          {
            src: '/assets/photos/rocket-avionics.jpg',
            title: 'Integrated avionics',
            caption: 'The avionics on one perfboard, labeled: accelerometer and gyroscope, microSD card reader, Heltec v4 controller, ESP32 controller, BMP585 altimeter and GPS.',
            date: '2026',
            credit: '',
            alt: 'A hand holding a perfboard covered in small sensor and controller boards, wired together, with hand-lettered labels naming each one.',
          },
        ],
      },
    ],
  },
  // REVIEW: drafted 2026-12-18 from the résumé's Bruin Formula Racing bullets and
  // the author's portfolio slideshow (Bryan_Pham_Portfolio.pdf, "MK12 Car Stands"),
  // which the author confirmed is up to date. No repo, so no `github` sub-object.
  // The two CAD figures are the slideshow's; the two Ansys figures are the
  // author's own screenshots.
  {
    id: 'mk12-car-stands',
    name: 'MK12 Car Stands',
    category: 'Mechanical · Ground Support',
    // REVIEW: summary, role, team and dates (the résumé's Bruin Formula Racing entry).
    summary: 'Welded steel stands sized for 6× static load, with a 23 MPa peak joint stress',
    role: 'Chassis Subteam Engineer',
    team: 'Bruin Formula Racing, Chassis subteam',
    dates: 'Sept 2026 – Present',
    specs: [
      { lead: 'Front and rear stands, Rev B', sub: 'welded steel, designed in SolidWorks for Bruin Formula Racing' },
      { lead: "Clears MK.12's nosecone", sub: 'no mounting to chassis tubes, so the aero package comes off easily' },
      { lead: '6× static load factor', sub: 'sized for buckling, weld stress and tip-over on a 218 kg (481 lb) car, CG 267 mm (10.5 in)' },
      { lead: '23 MPa peak joint stress', sub: 'mesh-converged in Ansys, 3.6× below allowable · beam model within 7% of hand calcs' },
    ],
    tools: ['SolidWorks', 'Ansys', 'Welding'],
    // REVIEW: the résumé says "designing and manufacturing" (present tense) and the
    // slideshow shows Rev B, so it is not called finished here.
    status: 'In development (Rev B)',
    detail: [
      {
        heading: 'Objective',
        body: [
          "Bruin Formula Racing's Aerodynamics subteam needed front and rear stands that lift MK.12 without touching its nosecone. The stands also couldn't mount to the chassis tubes, so the aero package comes off easily and the car stays simple to service.",
        ],
      },
      {
        heading: 'Approach',
        body: [
          'I designed the welded steel stands in SolidWorks as part of the Chassis subteam. The constraints were no new tabs welded at chassis nodes, padded saddle contact at the nodes only, clearance for the existing seat and suspension tabs, and no mounting directly to chassis tubes.',
          // REVIEW: units made consistent (SI first, US customary in parentheses).
          'I sized the frame for buckling, weld stress and tip-over at a 6× static load factor, on a 218 kg (481 lb) car with its center of gravity at 267 mm (10.5 in).',
        ],
        photos: [],
      },
      {
        // The 366 MPa singularity and the path check are the author's own account
        // of the two Ansys screenshots (given 2026-12-18).
        heading: 'Result',
        body: [
          'Ansys beam models matched my hand-calculated forces within 7%. The solid model of the peak joint reported a 366.4 MPa maximum, but it sat at a single node on a sharp edge, a geometric singularity rather than a real stress. To check, I ran a stress path through the joint. Along it the stress leveled off at a 22.985 MPa peak, so the mesh-converged peak joint stress is 23 MPa, 3.6× below the allowable.',
          'Both stands are at Rev B.',
        ],
        photos: [
          {
            layout: 'wide',
            slides: [
              {
                src: '/assets/photos/car-stand-ansys-joint.png',
                title: 'Peak joint in Ansys',
                caption: 'Equivalent stress on the meshed joint. The 366.4 MPa max is one node on a sharp edge: a probe there reads 138 MPa, and one just off it 14.4 MPa.',
                date: '2026',
                credit: '',
                alt: 'Ansys Mechanical contour of three welded square tubes meeting at a joint, mostly blue, with probe labels reading 137.96 MPa at node 31656 and 14.352 MPa at node 33020, and a legend from 0 to 366.4 MPa max.',
              },
              {
                src: '/assets/photos/car-stand-ansys-path.png',
                title: 'Stress along a path',
                caption: 'Von Mises stress along a 10 mm path through the joint, rising from 10.2 MPa and leveling off at a 22.985 MPa peak.',
                date: '2026',
                credit: '',
                alt: 'Close-up Ansys view of the joint surface with a short path from point 1 to point 2 drawn on it, and below it a graph and table of stress against path length peaking at 22.985 MPa.',
              },
            ],
          },
        ],
      },
    ],
    photos: [
      {
        slides: [
          {
            src: '/assets/photos/car-stand-front.png',
            plate: true,
            title: 'Front stand, Rev B',
            caption: 'The welded steel front stand in SolidWorks. The padded saddle on top meets the chassis at its nodes only.',
            date: '2026',
            credit: '',
            alt: 'SolidWorks model of a welded square-tube steel stand: a rectangular base frame with four angled legs rising to a raised crossbar saddle.',
          },
          {
            src: '/assets/photos/car-stand-rear.png',
            plate: true,
            title: 'Rear stand, Rev B',
            caption: 'The rear stand, built the same way: a square-tube base with angled legs up to the saddle.',
            date: '2026',
            credit: '',
            alt: 'SolidWorks model of a second welded square-tube steel stand with a rectangular base and angled legs supporting a raised saddle bar.',
          },
        ],
      },
    ],
  },
  // REVIEW: drafted by /sync-content on 2026-12-15 from the résumé (its first
  // project) and the repo README. Award and the 113.5 → 2.4 cm landing figure are
  // the résumé's. Bryan's part (testing: the master sim, FlyX Lab, camera pad
  // landing and flight-day checks) is from the README's Team section. The
  // autonomy-stack paragraph describes the team's system, not his own work.
  {
    id: 'navless',
    name: 'Navless',
    category: 'Hardware · Software',
    // REVIEW: summary, role and team (from Approach and Result below). The year is
    // the figures' own; the résumé gives no dates.
    summary: '5th overall at Stanford DroneHacks, with landing error cut from 113.5 cm to 2.4 cm in simulation',
    role: 'Testing: simulation harness, landing pad detector, flight-day checks',
    team: 'Five people',
    dates: '2026',
    // substring of `summary` the desk sheet circles in red; must appear verbatim
    highlight: '5th overall',
    // Auto-managed by /sync-content — refreshed from the GitHub API. Do not
    // hand-edit; manual editorial fields live outside this sub-object.
    // NOTE: bryanph4m/Navless is a FORK of the team repo (RaagaSundar/Navless).
    // `createdAt` is the fork date, not the project's start.
    github: {
      repo: 'Navless',
      url: 'https://github.com/bryanph4m/Navless',
      language: 'Python',
      stars: 0,
      description: null,
      createdAt: '2026-11-09T05:13:15Z',
      pushedAt: '2026-11-09T08:40:52Z',
    },
    specs: [
      { lead: 'GPS-free flight on one stereo camera', sub: 'cuVSLAM on a Jetson Orin Nano, fused into PX4' },
      { lead: 'Routes planned on a LiDAR scan', sub: 'A* and B-spline paths on the as-built course' },
      { lead: 'Gazebo + PX4 SITL test harness', sub: "runs the team's ROS 2 flight code unmodified, scores every lap" },
      { lead: 'Camera-based landing pad detector', sub: 'pad moved 1.14 m: landing error 113.5 cm → 2.4 cm in sim' },
    ],
    tools: ['Python', 'ROS 2', 'PX4', 'cuVSLAM', 'Jetson Orin Nano', 'Gazebo', 'OAK-D stereo camera'],
    status: 'Completed (hackathon build)',
    detail: [
      {
        heading: 'Objective',
        body: [
          'Stanford DroneHacks set an indoor course for a drone to fly on its own: a 20 × 20 ft netted room with five checkpoints, made up of a corridor, a maze, a dark tunnel, a 36-inch chicane window and a bullseye landing pad. Navless set out to fly it with no GPS and no optical flow, using a single stereo camera to know where the drone was.',
        ],
      },
      {
        heading: 'Approach',
        body: [
          "The autonomy stack runs on the drone's Jetson Orin Nano in ROS 2. NVIDIA cuVSLAM turns the stereo camera into odometry that PX4 fuses for position and heading, and a gate passes a pose only while SLAM is tracking and the pose is fresh, so a stale pose can't pass for a drone holding still. Routes are planned with A* on a phone-LiDAR scan of the real course and smoothed into B-splines. The scan put five walls somewhere other than the official map did. A ROS 2 node streams offboard setpoints to PX4, with a dead-reckoning fallback for the dark tunnel, where the camera has nothing to track.",
          "We built Navless as a team of five, and my part was testing. I built a Gazebo + PX4 SITL harness that runs the team's ROS 2 flight code unmodified against a model of the course. It scores each lap on checkpoint times, wall clearance, landing error and localization error against ground truth. I also wrote the camera-based landing pad detector. It fits the pad's printed rings on floor-projected edge points and accepts a fix only when at least two rings share a center. I also handled the flight-day checks.",
        ],
        photos: [
          {
            layout: 'wide',
            src: '/assets/photos/navless-sitl-lap.png',
            title: 'A scored lap in the SITL harness',
            caption: "One autonomous lap of the DroneHacks course, no GPS, flown by the team's unmodified ROS 2 code in my Gazebo + PX4 harness. The scoreboard tracks each checkpoint, the closest wall pass and the landing error.",
            date: '2026',
            credit: '',
            alt: 'Top-down dark map of the drone course with white wall segments, a blue flight path winding through five checkpoints, a landing pad ringed in orange, and a status bar reading landed 6.6 cm from the pad.',
            link: 'https://github.com/bryanph4m/Navless',
          },
        ],
      },
      {
        heading: 'Result',
        body: [
          'Navless placed 5th overall at Stanford DroneHacks.',
          'In simulation, with the landing pad moved 1.14 m, the pad detector cut landing error from 113.5 cm to 2.4 cm. The full lap landed three times out of three in Gazebo on the rebuilt maze, with no wall contacts. On the real drone, autonomous hover and yaw tests flew as commanded, but both of the first two course runs ended against a wall. The flight logs traced the first to a starting heading about 12° off.',
        ],
        photos: [],
      },
    ],
    photos: [
      {
        src: '/assets/photos/navless-airframe.png',
        plate: true,
        title: 'The Sky-Beta airframe',
        caption: 'CAD of the Sky-Beta quadcopter airframe that carried the autonomy stack.',
        date: '2026',
        credit: '',
        alt: 'Isometric CAD render of a gray X-frame quadcopter with four motors, an orange-faced electronics stack in the center, and a sensor module underneath.',
      },
    ],
  },
  {
    id: 'mission-launch-rocketry',
    name: 'Mission Launch Rocketry',
    category: 'Rocketry',
    // REVIEW: summary, role, team and dates, all from the résumé.
    summary: 'A 52-member club, and a minimum-diameter airframe with a simulated top speed of Mach 2.6',
    role: 'Co-founder, President & Project Lead',
    team: '52 members',
    dates: 'Aug 2025 – Aug 2026',
    specs: [
      // The résumé's title is "President & Project Lead"; its bullet says "Co-founded".
      { lead: 'Co-founder & President', sub: 'Aug 2025 – Aug 2026 · budget + design-build-launch, concept → flight' },
      { lead: 'Two-stage high-power rocket', sub: 'dual-deployment recovery (drogue + main)' },
      { lead: 'EasyMini + EasyMega computers', sub: 'staged separation sequencing' },
      { lead: 'SolidWorks · 3D printing', sub: 'microcontrollers + microcomputers' },
      { lead: 'Minimum-diameter airframe, L2-class motor', sub: 'simulated top speed Mach 2.6' },
    ],
    tools: [
      'SolidWorks', '3D printing', 'EasyMini', 'EasyMega',
      'microcontrollers', 'microcomputers',
    ],
    status: 'Completed (term ended Aug 2026)',
    // REVIEW: all three sections follow the résumé's bullets (re-read 2026-12-24).
    // The two-stage rocket and the minimum-diameter airframe are separate bullets
    // there, so the text never says they are one vehicle, or that they are two.
    // TODO: say which it is, what flew, how high, and whether it was recovered.
    // Until then none of that is claimed.
    detail: [
      {
        heading: 'Objective',
        body: [
          'Mission Launch Rocketry was founded to give Mission College a project-based engineering club, the only one on campus at the time, and to build and launch what it designed rather than stopping on paper.',
        ],
      },
      {
        heading: 'Approach',
        body: [
          'I integrated the dual-deployment recovery system, with drogue and main parachutes, in a two-stage high-power rocket. EasyMini and EasyMega flight computers sequence its staged separation.',
          'I also designed a minimum-diameter airframe in SolidWorks for a maximum-velocity rocket with an L2-class motor. Its simulated top speed is Mach 2.6.',
          'Parts were designed in SolidWorks and 3D printed, with microcontrollers and microcomputers carrying the electronics. As co-founder and president from August 2025 to August 2026, I managed the club budget.',
        ],
        photos: [],
      },
      {
        heading: 'Result',
        body: [
          'The club grew to 52 members. I directed its design-build-launch projects from concept through flight and coordinated three project and promotional events.',
        ],
        photos: [],
      },
    ],
    photos: [
      {
        layout: 'gallery',
        slides: [
          {
            // TODO: the filename says launch day, but the photo is a garage build
            // shot, no pad or rail in frame. If this was taken the morning of a
            // launch, say so here and the caption can call that out.
            src: '/assets/photos/mlr-launch-day.jpg',
            title: 'The finished airframe',
            caption: 'The assembled two-stage rocket standing in the garage it was built in, next to the printer, drills, and recovery gear that went into it.',
            date: '2026',
            credit: 'Mission Launch Rocketry',
            alt: 'A tall black two-stage model rocket standing upright on a work table in an open garage, with a 3D printer, cordless drills, cardboard boxes, and a spare body tube around it.',
          },
          {
            src: '/assets/photos/mlr-team.jpg',
            title: 'Recruiting on campus',
            caption: 'Two of us at the club table on campus, with an airframe stood up behind the sign-up poster and stickers out for anyone who stopped by.',
            date: '2026',
            credit: '',
            alt: 'Two college students sitting at a black table indoors with a Mission Launch Rocketry poster, a large orange and black rocket standing on the table, and stickers spread across it.',
          },
        ],
      },
    ],
  },
  {
    // REVIEW: drafted from the résumé (re-read 2026-09-02), the only source —
    // this is drafting work, not a repo, so there is no `github` sub-object.
    // Every number below is the résumé's own. (drafted by /sync-content)
    // The figures are the author's three sheets from the 12-sheet set
    // (STULTUS AUTOCAD DESIGN ver.2.pdf): M-01, I-01 and E-01, each marked
    // DESIGNED: BP / DRAWN: BP in its title block. The set's general notes say
    // it is "for EGR 25 lab only" and "not for construction" (Mission College,
    // Nov 2025), so it is coursework, not a professional deliverable.
    // The December 2026 résumé leaves it out only for space: the author wants it kept
    // here (2026-12-24), so don't report it as unsupported.
    id: 'rwf-daf-tank',
    name: 'RWF DAF Saturation Tank',
    // REVIEW: says it was coursework, as the drawing set itself does.
    category: 'Class project (EGR 25) · Mechanical and electrical',
    // REVIEW: summary, role and dates (the résumé, and the sheets' title blocks).
    summary: '3 of 12 AutoCAD sheets for a class project, covering 42 valves, 14 check valves and 4 pumps',
    role: 'Designed and drew 3 of the 12 sheets',
    dates: 'Nov 2025',
    specs: [
      { lead: 'DAF saturation tank, replacement in kind', sub: 'San José–Santa Clara Regional Wastewater Facility' },
      { lead: 'Drafted 3 of 12 engineering sheets', sub: 'process mechanical · P&ID · electrical single-line' },
      { lead: '6 process streams, 42 valves', sub: '14 check valves · 4 pumps · 1–8 in. piping · Ø48 in. tank' },
      { lead: 'AutoCAD', sub: 'mechanical, instrumentation, civil, tank and electrical scope' },
    ],
    tools: ['AutoCAD'],
    // REVIEW: "not for construction" is the drawing set's own note.
    status: 'Completed (coursework, not for construction)',
    detail: [
      {
        heading: 'Objective',
        body: [
          // REVIEW: the first sentence now says it was a class project.
          'A class project for EGR 25 at Mission College, based on a replacement in kind of a dissolved air flotation (DAF) saturation tank at the San José–Santa Clara Regional Wastewater Facility. "In kind" is the whole constraint: the replacement has to drop into a plant that keeps running, so the design spans mechanical, instrumentation, civil, tank and electrical scope rather than redesigning any one of them in isolation.',
        ],
      },
      {
        heading: 'Approach',
        body: [
          'I drafted 3 of the 12 engineering sheets in AutoCAD: the process mechanical, the P&ID, and the electrical single-line. That meant working across three disciplines on one tank rather than staying inside one of them.',
        ],
        photos: [],
      },
      {
        // NOTE: thin — the résumé records the scope delivered, not what happened
        // to the design after handover.
        heading: 'Result',
        body: [
          'The three sheets cover 6 process streams, 1–8 in. piping, 42 valves, 14 check valves, 4 pumps, and the 48-inch-diameter saturation tank itself.',
        ],
        photos: [],
      },
    ],
    photos: [
      {
        layout: 'gallery',
        slides: [
          {
            src: '/assets/photos/daf-process-mechanical.png',
            plate: true,
            title: 'M-01 · Process mechanical diagram',
            caption: 'The process mechanical sheet I designed and drew, carrying the six process streams: primary sludge, waste activated sludge, primary effluent, air, sludge to digestion and subnatant return.',
            date: 'Nov 2025',
            credit: '',
            alt: 'AutoCAD process mechanical diagram on a bordered sheet with a title block, showing pumps, tanks and piping runs between the DAF saturation tank and the plant streams.',
          },
          {
            src: '/assets/photos/daf-pid.png',
            plate: true,
            title: 'I-01 · Piping & instrumentation diagram',
            caption: 'The P&ID I designed and drew: every valve, pump and instrument on the process train, tagged by sub-process, from the saturation tank to the DAF tank and the pumps sending sludge to digestion.',
            date: 'Nov 2025',
            credit: '',
            alt: 'AutoCAD piping and instrumentation diagram with valve, pump and instrument symbols, tag boxes, a saturation tank and a DAF tank, and the thickening control building signals along the top.',
          },
          {
            src: '/assets/photos/daf-electrical-single-line.png',
            plate: true,
            title: 'E-01 · Electrical single-line diagram',
            caption: 'The electrical single-line diagram I designed and drew for the replacement.',
            date: 'Nov 2025',
            credit: '',
            alt: 'AutoCAD electrical single-line diagram on a bordered sheet with a title block.',
          },
        ],
      },
    ],
  },
  {
    // REVIEW: MANTA is what the site used to call the Camera Tracking Drone. Rewritten
    // 2026-12-24 to the résumé's three bullets. What runs on which computer, the
    // teammate and the consent rule are from the tracker's repo (`raspi` branch). That
    // repo is a teammate's, so its link is the manual `source` field: `github` is only
    // for the bryanph4m repos that /sync-content refreshes.
    // TODO: the résumé says "for Raspberry Pi with CUDA-accelerated YOLO11n", but CUDA
    // needs an NVIDIA GPU and the repo runs detection on the Pi's CPU. The text below
    // follows the repo.
    // REVIEW: the layout, simulation text and pictures (2026-12-24) are from the author's
    // project files, Sessions/VTOL-Code/VTOL_Codex_Transfer: V04 is the CATIA export,
    // MANTA 07 and V08.1B are later scripted CAD (not CATIA), and the numbers are from
    // the V07.4, V08.1, V08.2, V08.3 and V08.5 READMEs. The model pictures are drawn from
    // those files with the project's own viewers. The Fluent plots are the project's,
    // with their title lines cropped off.
    id: 'manta',
    name: 'MANTA (VTOL UAV)',
    category: 'Aircraft design · Computer vision',
    summary: 'A blended wing-body VTOL aircraft, modeled in CATIA and sized across 400–700 mm wingspans',
    source: 'https://github.com/pateltaanish/Webcam-Tracker',
    tools: ['CATIA', 'Ansys', 'Python', 'YOLO11n', 'ByteTrack', 'Raspberry Pi'],
    status: 'In development (design stage)',
    detail: [
      {
        heading: 'Objective',
        body: [
          'MANTA is a compact electric VTOL aircraft: it is meant to take off vertically, then cruise at high speed on its wing. Its onboard camera is there to track a chosen target, and the software identifies only people who have registered and given consent.',
        ],
      },
      {
        heading: 'Approach',
        body: [
          'The airframe is a blended wing-body with twin canted fins. I modeled it in CATIA 3DEXPERIENCE from 70 spline profiles, then ran parametric sizing studies across 400–700 mm wingspans to compare wing loading, structural mass and room for the avionics. I settled on a 600 mm span and a wider outline, shaped like a manta ray, with about 35% more wing and body area.',
          'Four rotors lift the aircraft. The front pair sits above the wing and tilts forward for cruise, and the rear pair sits below the wing and stays vertical. Landing legs hold the body level on the ground. The estimated mass is 874 g, including a 10% allowance for growth.',
          "The tracking software is a real-time Python pipeline that I am building with a teammate. YOLO11n detects people, ByteTrack keeps each person's ID from frame to frame, and clicking on someone selects them as the target. The output is a normalized frame-center error signal, which says how far the target is from the middle of the picture. Detection is CUDA-accelerated on a desktop GPU. The same pipeline also runs on a Raspberry Pi 5, the computer chosen for the aircraft, where detection uses the CPU for now.",
        ],
        photos: [
          {
            src: '/assets/photos/manta-tilt.png',
            plate: true,
            title: 'Front rotors tilting',
            caption: 'The front pair tilted 45° forward, halfway between hover and cruise. The rear pair stays vertical.',
            date: 'Dec 2026',
            credit: '',
            alt: 'The same aircraft model with its two front rotors tilted forward and its rear rotors level.',
          },
          {
            layout: 'gallery',
            slides: [
              {
                src: '/assets/photos/manta-catia.png',
                plate: true,
                title: 'CATIA airframe (V04)',
                caption: 'The airframe I modeled in CATIA, before the outline was widened. Drawn from the CATIA export.',
                date: 'Dec 2026',
                credit: '',
                alt: 'Dark gray model of a blended wing-body aircraft with a pointed nose, narrow swept wings and two canted fins.',
              },
              {
                src: '/assets/photos/manta-outline.jpg',
                plate: true,
                title: 'From V04 to the manta outline',
                caption: 'Top views at the same 600 mm span: the CATIA airframe on the left and the wider outline that replaced it on the right.',
                date: 'Dec 2026',
                credit: '',
                alt: 'Top views of two aircraft side by side. The left one has narrow swept wings, and the right one has broad curved wings like a manta ray.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Result',
        body: [
          'Ansys Fluent simulations of hover settled where the rear rotors go. With the same 8.57 N of rotor thrust, 6.98 N of upward force was left with them below the wing and only 3.94 N with them above it, mostly because their downwash no longer hits the wing. Later runs put the thrust needed to hover at about 10.4 N, roughly 21% more than the weight, with 55% of it on the front pair.',
          'Cruise simulations at 18 m/s, on the airframe without rotors, showed that it would be unstable in pitch at the first estimated center of gravity. The current layout puts the center of gravity about 20 mm farther forward, which should correct that, but cruise has not been simulated with the rotors in place yet.',
          'The aircraft is still being designed and has not been built or flown. These results are simulations with estimated masses, and no hardware test has checked them yet. The tracking pipeline works.',
        ],
        photos: [
          {
            layout: 'wide',
            src: '/assets/photos/manta-fluent-flow.jpg',
            plate: true,
            title: 'Airflow through a rear rotor',
            caption: 'Ansys Fluent, hover: a side view through one rear rotor, where darker blue is faster downward flow. With the rotor above the wing (left), its downwash hits the wing and spreads around it. Below the wing (right), it leaves freely.',
            date: 'Dec 2026',
            credit: '',
            alt: 'Two side-by-side velocity plots with flow arrows. On the left, air from a rotor above the wing splits around the wing. On the right, air from a rotor below the wing flows straight down.',
          },
          {
            layout: 'gallery',
            slides: [
              {
                src: '/assets/photos/manta-fluent-hover.jpg',
                plate: true,
                title: 'Surface pressure in hover',
                caption: 'Ansys Fluent, both layouts at the same rotor thrust. Red is air pushing on the surface. With the rear rotors above the wing (left) it covers the wing under them, and with them below (right) that patch is gone.',
                date: 'Dec 2026',
                credit: '',
                alt: 'Four pressure maps of the aircraft from above and below. The upper left one has large red patches on the rear of both wings, and the upper right one does not.',
              },
              {
                src: '/assets/photos/manta-fluent-cruise.jpg',
                plate: true,
                title: 'Surface pressure in cruise',
                caption: 'Ansys Fluent at 18 m/s and a 7.5° angle of attack, without rotors and with the elevons 12° up. Blue is suction, which is strongest along the front of the wing. The columns compare 12 mm and 18 mm of upward curve at the tail, and the current layout uses 18 mm.',
                date: 'Dec 2026',
                credit: '',
                alt: 'Four pressure maps of the airframe from above and below, for two tail shapes. The upper surfaces are mostly blue, darkest along the leading edges, and the lower leading edges are orange.',
              },
            ],
          },
        ],
      },
    ],
    photos: [
      {
        src: '/assets/photos/manta-layout.png',
        plate: true,
        title: 'MANTA, current layout',
        caption: 'The 600 mm layout in hover, with the front rotors above the wing and the rear rotors below it. The teal panels are the elevons, its control surfaces.',
        date: 'Dec 2026',
        credit: '',
        alt: 'Dark blue model of a manta-shaped aircraft with two canted fins, four rotors, teal control surfaces and landing legs.',
      },
    ],
  },
  // Every project on the résumé (re-read 2026-12-24) has an entry above: Navless and
  // MANTA, plus Mission Launch Rocketry. The RWF DAF Saturation Tank is no longer on
  // the résumé; its entry stays until the author says otherwise.
  //
  // The author removed (2026-12-15) every software-only and hackathon project
  // except Navless, as not relevant to a mechanical-engineering portfolio:
  // Aside AI, Atrium, Night Shift, RollAway, Antibody, IntentGuard, SecondCurrent
  // and Engineering Portfolio. Their entries are in git history. Don't re-add
  // them, and /sync-content should not list their repos as /draft-project
  // candidates.
]

/**
 * The desk's framed photo, as a small album. The frame is interactive — pick
 * it up like a document and click / arrow through the photos. Drive it entirely
 * from this list: the first entry is the one shown resting in the frame on the
 * desk. Each entry is `{ src, caption? }`; `src` is a path under /public (so
 * it resolves from the site root). See the README's "Photo frame album"
 * section for how to add your own. If the list is empty, the frame falls back
 * to a painted placeholder.
 */
export const gallery = {
  photos: [
    { src: '/assets/gallery/photo-1.jpg', caption: 'Bryan Pham' },
    // Add more photos by dropping files in /public/assets/gallery and listing
    // them here, e.g.:
    // { src: '/assets/gallery/photo-2.jpg', caption: 'Mission Launch Rocketry, launch day' },
  ],
}

export const research = {
  /**
   * The airframe broken into its named sections — the content behind the desk's
   * interactive rocket model (src/desk/RocketModel.jsx), which replicates the
   * vehicle as a cutaway shop model you can click part by part.
   *
   * Provenance: every part below is a named section of the team's real CAD
   * assembly, transcribed from the project's own public site and source —
   * abgsccc-website.vercel.app and github.com/Thrust-Stack/ABGSWebsite (see
   * `src/data/project.js` there, `airframe` + `components`). Nothing is invented
   * and nothing here is auto-managed; it is manual editorial copy like the rest
   * of this file.
   *
   * Shape, per part:
   *   id     — the desk's click-target id; must match a section in RocketModel
   *   name   — the part's name as the project calls it
   *   role   — its one-line job on the vehicle
   *   desc   — a sentence or two of detail (painted on the desk's detail card)
   *   specs  — [{ label, value }] at-a-glance rows, same spirit as projects[].specs
   *
   * Desk mode paints all five fields onto the focused part's detail card. The
   * simple mode does not render this list at all — the Research article already
   * covers the vehicle in `extended` prose, and repeating it as a spec table
   * there would duplicate rather than complement.
   */
  vehicle: {
    parts: [
      {
        id: 'nose',
        name: 'Nose Cone',
        role: 'Forward Section · Avionics Bay',
        desc: '3D-printed forward section that doubles as the avionics bay. The whole sled — flight computer, sensors, radio and power — rides inside it, which is why the desk model is cut away here.',
        specs: [
          { label: 'Build', value: '3D-printed ASA' },
          { label: 'Bay', value: 'Ø71.6 mm × 348.7 mm, full length of the cone' },
          { label: 'Carries', value: 'The complete avionics sled' },
        ],
      },
      {
        id: 'avionics',
        name: 'Avionics Sled',
        role: 'Flight Computer · Sensors · Power',
        desc: 'The board stack that flies inside the nose. An ESP32 reads the sensors and drives the servos while a Raspberry Pi 5 handles onboard camera capture; the control loop itself runs hardware-in-the-loop on a laptop over the telemetry link.',
        specs: [
          { label: 'Compute', value: 'Raspberry Pi 5 · ESP32' },
          { label: 'Sensing', value: 'MPU6050 IMU · BMP585 altimeter · GPS' },
          { label: 'Actuation', value: 'PCA9685 servo driver' },
          { label: 'Link', value: 'RFM95W LoRa downlink' },
          { label: 'Power', value: '7.4 V pack via 5 V 5 A UBEC' },
        ],
      },
      {
        id: 'servo-can',
        name: 'Servo Fin Can',
        role: 'Canard Control Section',
        desc: 'Structural section carrying the servo mounts, shaft bearings and the airfoil canards. The canards are the only surfaces the control system actually drives — deflecting them generates the corrective roll moment.',
        specs: [
          // REVIEW: two sources disagree on canard count and this model shows four.
          // The project's CAD assembly (github.com/Thrust-Stack/ABGSWebsite) names
          // four "Airfoil Canard" parts, while this file's own control-system prose
          // (from the Avionics-Bay README) describes the firmware driving a mirrored
          // PAIR. The résumé (re-read 2026-09-02) sides with the pair — "driving two
          // mirrored micro-servo canards clamped to ±7.5° in flight and ±15° in
          // firmware" — which supports the "four in structure, two driven" reading
          // and matches the ±15° Travel row below. Still worth one confirmation
          // against the build before the four-canard Surfaces row is treated as
          // settled. (re-checked by /sync-content)
          { label: 'Surfaces', value: 'Four airfoil canards (CFD-analyzed profile)' },
          { label: 'Servos', value: 'BlueBird BMS-127WV+ digital, high-voltage' },
          { label: 'Mounts', value: 'In-house SolidWorks design, bearing-supported' },
          { label: 'Travel', value: 'Clamped to ±15° about a 90° neutral' },
        ],
      },
      {
        id: 'airframe',
        name: 'Body Tubes',
        role: 'Upper & Lower Airframe',
        desc: 'The two body tubes: a forward coupler between the nose and the canard section, and the main lower airframe running back to the aft end. Passive structure — they carry load and nothing else.',
        specs: [
          { label: 'Upper', value: 'Coupler, nose → servo fin can' },
          { label: 'Lower', value: 'Main section, servo fin can → aft end' },
          { label: 'Airframe', value: '≈1052 mm long, Ø79 mm' },
        ],
      },
      {
        id: 'static-can',
        name: 'Static Fin Can',
        role: 'Passive Stability · Motor Mount',
        desc: 'Fixed airfoil fins, the lower bearing mount and the motor mount. This is the passive stability at the aft end — it sets where the vehicle wants to point before the canards ever move.',
        specs: [
          { label: 'Fins', value: 'Fixed airfoil section' },
          { label: 'Motor', value: 'Built around an AeroTech H219' },
          { label: 'Also carries', value: 'Lower bearing mount for the canard shafts' },
        ],
      },
    ],
  },
  // One entry per research program. Each is its own subsection in the simple
  // mode, and their sheets flow onto the desk's blueprint roll in order (an
  // entry with no `sheets` is itself one sheet). `program`/`org`/`dwg` letter
  // the drafting title block on that entry's sheets; `program` and `org` are also
  // the Institution and Location rows of its simple-mode infobox.
  entries: [
    // REVIEW: rewritten to the résumé (re-read 2026-12-15), which is authoritative
    // for experience. It replaces the author's 2026-11-02 draft, which described a
    // BLE remote for "the lab's wearable". The résumé says ESP-NOW, and head-mounted
    // and tripod cameras. The "cheap and easy to reproduce" goal is kept from that
    // draft, since nothing contradicts it. Lab context is from
    // annewarlaumont.org/research. (reconciled by /sync-content)
    {
      id: 'warlaumont-camera-remote',
      title: 'Wireless Camera Remote',
      // REVIEW: the muted line, the infobox rows (from the résumé) and the lead,
      // which used to open with "objective: one remote that keeps...".
      sub: 'A custom remote with an estimated 300-day battery life on a 500 mAh LiPo',
      program: 'UCLA, Warlaumont Emergence of Communication Lab',
      role: 'Undergraduate Student Researcher',
      dates: 'Oct 2026 – Present',
      tools: ['KiCad', 'SolidWorks', 'XIAO ESP32-C3', 'ESP-NOW'],
      org: 'Los Angeles, CA',
      dwg: 'WL-001',
      lead: "A wireless remote that keeps the lab's head-mounted and tripod cameras recording in sync.",
      notes: [
        'XIAO ESP32-C3 remote over ESP-NOW',
        'Controls recording and privacy mode on head-mounted and tripod cameras',
        'Scheduled commands with per-camera acknowledgments keep recordings synchronized',
        'KiCad PCB and two-part PETG enclosure designed in SolidWorks',
      ],
      extended: [
        "I work in UCLA's Warlaumont Emergence of Communication Lab, which studies how human infants develop vocal communication, through computational models and through day-long audio recordings of children in their everyday settings. For the lab I built a wireless remote, a XIAO ESP32-C3 talking ESP-NOW, that controls recording and privacy mode on the head-mounted and tripod cameras. Commands are scheduled, and each camera acknowledges its own, which keeps the recordings synchronized. I designed the PCB in KiCad with the buttons on deep-sleep wake pins, for an estimated battery life of about 300 days on a 500 mAh LiPo, and a two-part PETG enclosure in SolidWorks with recessed, captive buttons. It follows the lab's goal of keeping its hardware as cheap and easy to reproduce as possible.",
      ],
      // The enclosure, SolidWorks PCB and base figures are the author's portfolio
      // slideshow's. The KiCad figure was plotted from the author's own
      // wireless-remote.kicad_pcb (front and back copper, silkscreen, board edge).
      photos: [
        {
          layout: 'gallery',
          slides: [
            {
              src: '/assets/photos/remote-enclosure.png',
              plate: true,
              title: 'The enclosure',
              caption: 'The two-part PETG enclosure, assembled in SolidWorks, with the record and privacy buttons recessed into the lid.',
              date: '2026',
              credit: '',
              alt: 'Isometric CAD render of a dark gray square box with rounded corners, a round red button and a small square button set into its face.',
            },
            {
              src: '/assets/photos/remote-base.png',
              plate: true,
              title: 'The base',
              caption: 'The base, the lower half of the two-part PETG enclosure.',
              date: '2026',
              credit: '',
              alt: 'Isometric CAD render of an open dark gray tray with rounded corners and raised internal ribs.',
            },
            {
              src: '/assets/photos/remote-pcb-kicad.png',
              title: 'PCB layout in KiCad',
              caption: 'The 41.5 × 43.5 mm two-layer board: the XIAO ESP32-C3 (U1), two TE switches (SW1, SW2) on deep-sleep wake pins, and the JST-PH battery connector (J1).',
              date: '2026',
              credit: '',
              alt: 'KiCad PCB layout on a dark background: a rectangular board outline with the XIAO module pads at the top, two switch footprints on either side and a battery connector at the bottom, joined by red copper traces.',
            },
            {
              src: '/assets/photos/remote-pcb-solidworks.jpg',
              plate: true,
              title: 'The board in SolidWorks',
              caption: 'The populated PCB brought into SolidWorks, so the enclosure could be modeled around the real parts.',
              date: '2026',
              credit: '',
              alt: 'Isometric CAD render of a green circuit board with the XIAO ESP32-C3 module, two push buttons on its edges and a white battery connector.',
            },
          ],
        },
      ],
    },
  ],
}

// The résumé's Achievements line ("6x Hackathon Winner: …") has no counterpart on
// the site, deliberately: the author removed the hackathon projects it refers to
// (2026-12-15). Don't flag it as drift.
export const resume = {
  name: 'Bryan Pham',
  subtitle: 'RESUME · MECHANICAL ENGINEERING',
  pdf: '/assets/Bryan-Pham-Resume.pdf',
  sections: [
    {
      label: 'Education',
      entries: [
        // REVIEW: GPA and date follow the résumé (re-read 2026-12-24).
        {
          title: 'UCLA, B.S. Mechanical Engineering',
          sub: 'GPA 3.5 · Expected June 2028 · Los Angeles, CA',
        },
      ],
    },
    // REVIEW: mirrors the résumé's Experience section, newest first (re-read
    // 2026-12-15). Bruin Formula Racing and the Warlaumont Lab were added. The
    // Mission Launch Rocketry title follows the résumé ("President & Project
    // Lead"). "Co-founded" stays in the sub line, because the résumé's own bullet
    // says so. (reconciled by /sync-content)
    {
      // The About article's Experience table. `work` is one line, and its
      // [[double brackets]] link to the project or research entry named by `id`.
      label: 'Experience',
      entries: [
        // REVIEW: the `work` lines, from the résumé's bullets.
        {
          id: 'mk12-car-stands',
          role: 'Chassis Subteam Engineer',
          org: 'Bruin Formula Racing (UCLA)',
          dates: 'Sept 2026 – Present',
          work: 'Designing and manufacturing the [[MK12 car stands]], and designing SolidWorks weld fixtures for the in-house chassis',
        },
        {
          id: 'warlaumont-camera-remote',
          role: 'Undergraduate Student Researcher',
          org: 'Warlaumont Lab (UCLA)',
          dates: 'Oct 2026 – Present',
          work: 'Built a [[wireless camera remote]] with a custom KiCad PCB and a two-part PETG enclosure',
        },
        {
          id: 'rocket',
          role: 'Design & Manufacturing Engineering Intern',
          org: 'Mission College',
          dates: 'June 2026 – Sept 2026',
          work: 'Designed the airframe of a [[high-power rocket]] as a 22-part SolidWorks assembly, ran 162 CFD simulations and built its roll-control loop',
        },
        {
          id: 'mission-launch-rocketry',
          role: 'President & Project Lead',
          org: 'Mission Launch Rocketry (Mission College)',
          dates: 'Aug 2025 – Aug 2026',
          work: 'Co-founded [[the club]], led its 52 members, managed the budget and directed its design-build-launch projects',
        },
      ],
    },
    // REVIEW: mirrors the résumé's Projects section (re-read 2026-12-24).
    {
      label: 'Projects',
      entries: [
        {
          title: 'Navless · MANTA (VTOL UAV)',
          sub: '5th overall, Stanford DroneHacks · blended wing-body VTOL aircraft',
        },
      ],
    },
    {
      label: 'Skills',
      entries: [
        // REVIEW: the résumé's Technical Skills section (re-read 2026-12-24).
        {
          title: 'Design & Simulation',
          sub: 'SolidWorks, Onshape, AutoCAD, CATIA, Fusion 360, KiCad (PCB), Ansys (FEA), SimScale (CFD)',
        },
        {
          title: 'Manufacturing & Test',
          sub: '3D printing, soldering, welding, caliper, micrometer, GD&T, prototyping, root cause analysis, mechanical systems, manufacturing processes, engineering drawings, Microsoft Office (data analysis)',
        },
        {
          title: 'Programming & Hardware',
          sub: 'MATLAB, C++, Python, ESP32, Raspberry Pi, NVIDIA Jetson',
        },
      ],
    },
  ],
}

export const contact = {
  name: 'Bryan Pham',
  // The Contact article's lead line — simple/recruiter mode ONLY. The desk's
  // envelope has no lead of its own (it paints the CORRESPONDENCE kicker plus
  // the addressee block from `links` below), so changing this never touches the
  // desk. Same simple-mode-only convention as `profile.extended`.
  intro: 'I would be happy to respond if you have further questions about me!',
  links: [
    { kind: 'Email', label: 'bryanpham2024@gmail.com', href: 'mailto:bryanpham2024@gmail.com' },
    { kind: 'LinkedIn', label: 'linkedin.com/in/bryan-pham2028', href: 'https://www.linkedin.com/in/bryan-pham2028' },
    { kind: 'GitHub', label: 'github.com/bryanph4m', href: 'https://github.com/bryanph4m' },
  ],
}

/**
 * The Main Page, simple mode's landing page. It refers to projects and research
 * entries by `id` and takes their names, photos and text from them, so nothing
 * here repeats an entry.
 *
 *   tagline     the one line under the name in the welcome strip
 *   featured    the id in the Featured project box. Swap it to feature another:
 *               the box shows that entry's lead image and first two sentences.
 *   fields      "Work by field": one row per kind of role, each with one or two
 *               entries and one short fact about each.
 *   news        "In the news": short items, newest first. Leave out anything that
 *               goes stale, such as an upcoming launch.
 *   didYouKnow  hooks that finish the sentence "Did you know...".
 *
 * In `fields`, `news` and `didYouKnow`, [[double brackets]] mark the words that link to the
 * entry named by `id`. Selected work isn't listed here: it is every other entry
 * that has a photo. `npm run check:projects` fails on an id that doesn't exist.
 */
export const mainPage = {
  // REVIEW: the wording given in the recruiter-pass brief.
  tagline: 'Mechanical engineering student at UCLA, graduating June 2028. Seeking internships in mechanical design, manufacturing, test and hardware.',
  featured: 'rocket',
  // REVIEW: the rows and facts given in the recruiter-pass brief, checked against each entry.
  fields: [
    {
      field: 'Mechanical design',
      items: [
        { id: 'mk12-car-stands', text: '[[MK12 stands]]: hand calculations within 7% of Ansys' },
        { id: 'rocket', text: '[[Rocket airframe]]: 22-part SolidWorks assembly' },
      ],
    },
    {
      field: 'Manufacturing',
      items: [
        { id: 'warlaumont-camera-remote', text: '[[Camera remote]]: two-part PETG enclosure' },
        { id: 'rocket', text: '[[Rocket]]: fin alignment jig' },
      ],
    },
    {
      field: 'Quality and test',
      items: [
        { id: 'navless', text: '[[Navless]]: simulation harness that scores every lap' },
        { id: 'rocket', text: '[[Rocket]]: roll control tested on the bench' },
      ],
    },
    {
      field: 'Flight test',
      items: [
        { id: 'navless', text: '[[Navless]]: flight-day checks, and logs that traced the first wall strike to a heading error of about 12°' },
      ],
    },
    {
      field: 'Hardware',
      items: [
        { id: 'warlaumont-camera-remote', text: '[[Camera remote]]: custom KiCad PCB' },
      ],
    },
  ],
  news: [
    // REVIEW: from the Navless Result and Objective.
    { id: 'navless', text: '[[Navless]], a drone built to fly indoors with no GPS, places 5th overall at Stanford DroneHacks.' },
    // REVIEW: from the resume's Warlaumont Lab entry and the remote's notes.
    { id: 'warlaumont-camera-remote', text: "Bryan joins UCLA's Warlaumont Lab and builds a [[wireless remote]] that keeps its cameras recording in sync." },
    // REVIEW: from the resume's Bruin Formula Racing entry and the stands' status.
    { id: 'mk12-car-stands', text: 'Bryan joins Bruin Formula Racing as a Chassis Subteam Engineer. The [[MK12 car stands]] reach Rev B.' },
    // REVIEW: from the Mission Launch Rocketry Result. No longer says what flew.
    { id: 'mission-launch-rocketry', text: '[[Mission Launch Rocketry]], the club Bryan co-founded at Mission College, grows to 52 members.' },
  ],
  didYouKnow: [
    // REVIEW: your own example from the visual-pass brief, checked against the stands' Result.
    { id: 'mk12-car-stands', text: '... that the [[366.4 MPa peak]] in the MK12 car stand model was a single node on a sharp edge, and the real joint stress was 23 MPa?' },
    // REVIEW: from the Navless Result.
    { id: 'navless', text: '... that with the landing pad moved 1.14 m, a [[camera-based pad detector]] cut landing error from 113.5 cm to 2.4 cm in simulation?' },
    // REVIEW: from the rocket's CFD Validation notes.
    { id: 'rocket', text: '... that the [[tilt/roll-control rocket]] went through 162 CFD simulations before it was fabricated?' },
    // REVIEW: from the camera remote's body text.
    { id: 'warlaumont-camera-remote', text: '... that a [[camera remote]] built for a UCLA lab should last about 300 days on a 500 mAh battery?' },
  ],
}

// Nav order shared by the simple mode's sidebar. The desk registry keeps its
// own titles (they could differ from these) since those are 3D-scene
// presentation, not content.
export const sections = [
  { id: 'main', title: 'Main Page' },
  { id: 'about', title: 'About' },
  { id: 'projects', title: 'Projects' },
  { id: 'research', title: 'Research' },
  { id: 'resume', title: 'Resume' },
  { id: 'contact', title: 'Contact' },
]

/** disciplines with display casing for prose ("ai" → "AI"). */
export const disciplineLabels = profile.disciplines.map((d) => (d === 'ai' ? 'AI' : d))
