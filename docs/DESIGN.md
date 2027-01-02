---
name: Mulat
description: Free, teacher-written, peer-reviewed lessons in a site that looks like a Filipino school.
colors:
  beam: "#14524A"
  beam-dark: "#0D3D37"
  chalkboard: "#1F5B4A"
  chalk-dust: "#D5EBE2"
  wood: "#A5672F"
  wood-dark: "#7A4A1E"
  pencil: "#FFD15C"
  ink: "#14352F"
  ink-2: "#29473F"
  ink-3: "#47605A"
  ink-4: "#7C928B"
  paper: "#FFFFFF"
  paper-2: "#EFF7F3"
  paper-3: "#DFECE6"
  rule: "#D2E2DB"
  rule-strong: "#93AFA5"
  leaf: "#08714A"
  leaf-2: "#0A8056"
  leaf-dark: "#07482F"
  leaf-tint: "#DDF2E4"
  pencil-tint: "#FFF2C2"
  pencil-dark: "#C4870C"
  red: "#C8102E"
  red-ink: "#8C0A20"
  sage: "#4A6B5A"
  gold: "#B8893A"
  success: "#006939"
  warning: "#FFB900"
  warning-tint: "#FFF8E1"
  error: "#B42525"
  white: "#FFFFFF"
  black: "#000000"
typography:
  display:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.2rem + 3.4vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  section:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
  wordmark:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.01em"
  sub:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  lede:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.625
  small:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.625
  ui:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.43
  label:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.14em"
  flag:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.625rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.14em"
rounded:
  small: "8px"
  control: "14px"
  card: "20px"
  radio: "9999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "6": "24px"
  "8": "32px"
  "12": "48px"
  "16": "64px"
  container-page: "1504px"
  container-narrow: "1040px"
  container-prose: "70ch"
  gutter-phone: "18px"
  gutter-tablet: "24px"
  gutter-desktop: "32px"
components:
  button-primary:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.white}"
    typography: "{typography.ui}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.leaf-2}"
  button-primary-disabled:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink-3}"
  button-ghost:
    backgroundColor: "{colors.white}"
    textColor: "{colors.leaf-dark}"
    rounded: "{rounded.control}"
    padding: "0 20px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.leaf-tint}"
    textColor: "{colors.leaf-dark}"
  button-small:
    padding: "0 14px"
    height: "36px"
  button-on-chalkboard:
    backgroundColor: "{colors.pencil}"
    textColor: "{colors.ink}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 14px"
    height: "44px"
  label:
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
  flag:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink-2}"
    typography: "{typography.flag}"
    rounded: "{rounded.control}"
    padding: "3px 8px"
  flag-tint:
    backgroundColor: "{colors.leaf-tint}"
    textColor: "{colors.leaf-dark}"
  flag-success:
    backgroundColor: "{colors.white}"
    textColor: "{colors.success}"
  card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "24px"
  notice-info:
    backgroundColor: "{colors.leaf-tint}"
    textColor: "{colors.leaf-dark}"
    padding: "16px"
  notice-warning:
    backgroundColor: "{colors.warning-tint}"
    textColor: "{colors.ink}"
    padding: "16px"
  masthead:
    backgroundColor: "{colors.chalkboard}"
    textColor: "{colors.white}"
---

# Design System: Mulat

## Overview

**Creative North Star: "The School"**

The whole site is a school, chosen by Ian on 26 Dec 2026: first for the student pages, then the same day for "the entire site". A green beam holds the menu, a blackboard names the page, and lessons are sheets of paper. "The classroom" below describes the places. It replaces the plain look the site took from the BETTERGOV.PH National Design Guidelines on 6 Dec 2026, whose type scale, spacing grid, and labels stay. Its working blue went the same day, when Ian called it off-brand.

Places for children are full of things to press. Places for adults, such as the review page, share the blackboard, wood and round corners but keep the site's own letters and a plain layout. Every surface is built to survive a low-end Android phone on prepaid data and a black-and-white printout, so meaning never rides on colour alone. On paper the blackboards turn into plain black headings.

**Key Characteristics:**
- Green-black ink (#14352F) on paper white; hairline rules divide lists.
- One working green (#08714A) for links, primary buttons and checked controls on paper. Pencil yellow marks what is chosen. On green or wood, chalk white and pencil yellow do the work.
- Round corners in three sizes: 8 px for flags, 14 px for things to press, 20 px for sheets and cards.
- No shadows. Depth is drawn: a frame, a ledge, a floor.
- Grandstander on signs for children, Figtree for other headings, Inter and Andika for reading, JetBrains Mono for metadata only.
- Full-width bands, one centred container each; a 4 px spacing grid.

## Colors

Ink and paper do the reading work, one green acts, red warns, and the school's green, wood and yellow frame the page.

### School
- **Beam** (beam) and **Dark Beam** (beam-dark): the header, and the footer and wells in the header.
- **Chalkboard** (chalkboard): mastheads, a lesson's name, and the background of step by step. White text is 7.9:1. **Chalk Dust** (chalk-dust) is secondary text on it.
- **Wood** (wood, wood-dark): frames and ledges. Only wood-dark carries text.
- **Pencil Yellow** (pencil): the button that starts or goes on, the selected choice on green, and progress. Always with ink text.
- **Subject and room colours:** `src/components/subject-looks.ts`. A subject has the same colour on its poster, its book and the Subjects page.

### Primary
- **Leaf** (leaf): links, primary buttons, the edge of secondary buttons, checked controls. 6.1:1 on paper, and at least 5:1 on the yellow, green and blue walls.
- **Light Leaf** (leaf-2): a primary button under the pointer. 5.0:1 with white.
- **Dark Leaf** (leaf-dark): the edge of a primary button, link hover, text on leaf-tint.
- **Leaf Wash** (leaf-tint): secondary-button hover, info notices, the outer halo on inputs.
- **Pencil Wash** (pencil-tint): the chosen answer, the open lesson in the review list, and the words being read aloud. **Pencil Edge** (pencil-dark) is the edge of a yellow button, never text.

### Secondary
- **Civic Red** (red): urgency only: takedowns, safety reports, urgent notices, red flags, and the arrow-link icon on hover.
- **Dark Civic Red** (red-ink): urgent notice text on light grounds.

### Tertiary
- **Sage** (sage) and **Archive Gold** (gold): rare editorial marks, never interactive; gold is never text (3.1:1). Both are defined tokens with no shipped use beyond the swatch; they are reserved, not invitations.

### Neutral
- **Green-Black Ink** (ink): headings, input text, strong values. 
- **Soft Ink** (ink-2): body and lesson text; the page default.
- **Mid Ink** (ink-3): secondary text, metadata labels, hints, placeholders, disabled text (6.7:1).
- **Pale Ink** (ink-4): edges of form controls and exam choices, decorative marks and disabled ornaments; 3.3:1, the WCAG minimum for a control's edge. Never text.
- **Paper** (paper): page background.
- **Cool Paper** (paper-2): tinted bands (masthead, footer), specimen bars, inline code, disabled input fill.
- **Well Grey-Blue** (paper-3): wells and disabled button fills.
- **Hairline Steel** (rule): default borders and dividers.
- **Strong Steel** (rule-strong): flag and frame borders; scrollbar thumb. Too pale (2.2:1) for the edge of a control.

### Semantic
- **Reviewed Green** (success): reviewed, approved, saved; the peer-reviewed flag.
- **Signal Amber** (warning): warning-notice border only; ink text sits on its tint, never on amber itself as a fill for running text.
- **Warning Wash** (warning-tint): warning-notice fill. A Mulat addition.
- **Error Red** (error): form errors, invalid-field borders, failed checks.

### Restricted
- **Print Black** (black): black-ink print replicas only, such as the landing page's A4 preview and real print styles. Never screen UI; on screen, the darkest colour is ink.

### Named Rules
**The Leaf and Pencil Rule.** On paper, leaf means "press me" and pencil yellow means "this one is chosen". On green and wood, things to press are white or yellow. A chosen exam answer is yellow and ink, never leaf, because green there means the right answer. Bright blue is only the colour of Grade 5 and of English. Doors, posters and books are the exception: they are the thing itself.

**The Closed Palette Rule.** The default Tailwind palette is removed (`--color-*: initial`). Only the tokens above exist; an arbitrary hex in markup is a defect.

**The Black-and-White Rule.** Every colour that carries meaning is paired with a word or an icon, because lessons print in black and white.

## Typography

**Display Font:** Figtree 600 and 700 (with ui-sans-serif, system-ui)
**Body Font:** Inter 400 to 600 (with ui-sans-serif, system-ui)
**Label/Mono Font:** JetBrains Mono 500 (with ui-monospace, SFMono-Regular, Menlo)

**Character:** Figtree gives headings a warm, open civic geometry; Inter does every job a reader or a hand performs. Mono caps are the filing-system voice: grade, subject, language, status. All three are self-hosted variable WOFF2 subsets (latin + latin-ext); Inter and Figtree latin are preloaded.

### Hierarchy
- **Display** (Figtree 700, 32 to 56 px fluid, 1.05, -0.02em): the one h1 per page and the masthead title, capped at 18ch.
- **Section** (Figtree 600, 24 px, 1.25, -0.01em): section headers (h2/h3).
- **Title** (Figtree 600, 20 px, 1.4): card titles and in-section headings; at weight 700 it sets the footer wordmark.
- **Wordmark** (Figtree 700, 22 px, 1.2, -0.01em): the "Mulat" wordmark in the site header only.
- **Sub** (Figtree 600, 18 px, 1.4): sub-headings, footer column heads and FAQ questions.
- **Lede** (Inter 400, 18 px, 1.625): the sentence under a page title, max 55 to 60ch.
- **Body** (Inter 400, 17 px, 1.625): lesson and guide prose, max 70ch.
- **Small** (Inter 400, 15 px, 1.625): card descriptions, notices, record rows, usage lists.
- **UI** (Inter 500, 14 px, 1.43): buttons, form labels, navigation, dense listings.
- **Label** (JetBrains Mono 500, 11 px, 0.14em, uppercase, ink-3): metadata lines and record keys.
- **Flag** (JetBrains Mono 500, 10 px, 0.14em, uppercase): text inside flags and specimen bars.

**Print-preview exception.** The landing page's miniature phone and A4 previews of a sample lesson set scaled type on purpose (arbitrary sizes from 10 to 26 px, such as `text-[0.75rem]`, `text-[0.8125rem]`, `text-[1.375rem]`, `text-[1.625rem]`) to imitate a real phone and a printed page at reduced size. Neither preview is cropped: the phone shows the whole lesson, and the A4 sheet keeps a 210:297 aspect ratio as its minimum height and grows taller on narrow screens when its text needs the room. The A4 sheet's ink and rules use the restricted black token. These scaled sizes are confined to the preview figures and are not tokens; outside a preview, use the scale above.

Headings balance (`text-wrap: balance`); paragraphs and list items wrap pretty. Tables use tabular numerals; code turns ligatures off.

### Named Rules
**The Label Below Rule.** Mono labels are metadata and sit beneath the title they describe ("Counting by tens to 100" then "GRADE 2 · MATHEMATICS · ENGLISH"). A small caps line above a heading is not part of this system.

**The Metadata Only Rule.** Mono caps carry short facts, never sentences, never headings.

## Layout

Pages are stacks of full-width bands, each holding one centred container. Two containers: **page** (1504 px max) for directories, lesson grids and this guide; **narrow** (1040 px max) for lessons and anything read top to bottom. Prose inside either caps at 70ch. Gutters are 28 px on phones (24 px below 384 px wide, 18 px below 360 px), 24 px from 768 px, 32 px from 1280 px. A lesson video runs edge to edge up to 480 px.

Spacing is a 4 px grid, used in steps 4, 8, 12, 16, 24, 32, 48, 64 px. Band rhythm: masthead 40 px on phones, 64 px from 768 px (the landing hero masthead uses 40 px top padding at every width, with the meta line under its actions 24 px below them); content sections 48 px (32 px on phones); card padding 24 px. Leave more space above a heading than below it. The smallest supported layout is 320 px wide.

Breakpoints are Tailwind's: 640 px (record rows go two-column, search stops filling the screen), 768 px (two-column grids), 1024 px (guide sidebar appears, sticky, 15rem wide), 1280 px (three-column lesson grid, widest gutters). The landing hero breaks the band stack once, deliberately: the leaf-2 hero masthead carries extra bottom padding (160 to 192 px) and the next section pulls up with a negative top margin (-128 to -176 px), so the sample lesson's phone and print views rise out of the band's lower edge into the first viewport. Use this overlap only to show a real artifact, not as decoration. On phones the guide's contents tree folds into a "Contents" disclosure. Lesson grids use subgrid so title, label, description and meta line up across a row.

## Elevation & Depth

Flat. Nothing floats, except the install banner. Separation comes from sheets of paper on a coloured wall, wooden frames, hairline rules and space. Gradients only draw hard-edged stripes, such as a skirting board. The only `box-shadow` values are focus and state rings, and solid bands inside a drawing.

### Shadow Vocabulary
- **Input focus ring** (`box-shadow: 0 0 0 1px #08714A, 0 0 0 4px #DDF2E4`): inputs, selects, textareas on focus.
- **Invalid ring** (`box-shadow: 0 0 0 1px #B42525`): fields with `aria-invalid="true"`.
- **Radio dot** (`box-shadow: inset 0 0 0 4px #08714A`): the checked radio. Ink in an exam.
- **Button edge** (`box-shadow: inset 0 -3px 0` in the button's edge colour): the side of a painted block. It is hard-edged, inside the button, and gone while the button is pressed.

### Named Rules
**The Rules Not Shadows Rule.** Never separate sections or lift cards with shadows or floating boxes; use a rule and space.

## Shapes

Round. `--radius-small`, `--radius-control` and `--radius-card` are the whole scale. The radio button stays the only full circle, so it can be told from a checkbox. Borders are 1 px hairlines in rule or rule-strong; Heavier lines are structural: a 2 px ink rule opens each major level of a long document (and a 1 px ink rule heads tables and summary grids), and 2 px leaf appears only on process-step rails. Icons are 24 px-grid line icons (1.75 stroke, round caps and joins, `currentColor`) from one sprite, at 16, 18, 20 or 24 px. Process-step markers are small leaf squares, not dots. The landing page's phone preview is framed by a 6 px ink border, a stand-in for the device body inside the print-preview exception, not a border weight for components.

## Components

### Buttons
Plain, solid, aligned to inputs.
- **Shape:** control radius, fixed height 44 px so buttons line up with inputs; 36 px small; 48 px large.
- **Shape:** a painted wooden block. A 2 px edge all round, 5 px at the bottom, and heading-font 700 words at 16 px. Pressed, the bottom edge goes and the words sink 3 px. Three variables hold the colours (`--face`, `--edge`, `--words`), so a new setting changes only those.
- **Primary:** leaf face, leaf-dark edge, white words, 20 px side padding, optional 18 px leading or trailing icon with 8 px gap.
- **Hover:** the face goes leaf-2, over 150 ms `cubic-bezier(0.16, 1, 0.3, 1)`. **Focus:** the global 3 px beam-dark outline, 2 px offset, or white on green and wood.
- **Ghost:** white face, leaf edge, leaf-dark words; hover fills leaf-tint.
- **Disabled:** paper-3 fill, ink-3 text, not-allowed cursor; `aria-busy` shows a progress cursor.
- **On a blackboard or its ledge:** the primary button is pencil yellow with a pencil-dark edge and ink words, and pencil-tint on hover. The ghost button is white on a masthead, and an outline on the ledge of step by step.
- **In the scenes** (`.scene-button`): the same block without the 2 px edge, in white, floor red or pencil yellow.

### Links
- **Inline link:** leaf, 2 px underline at 45% leaf, 0.2em offset; hover goes leaf-dark with a solid underline. The underline always shows, because leaf is close to ink.
- **Arrow link:** leaf, weight 500, trailing 16 px arrow; on hover the text underlines and the arrow slides 3 px right (200 ms).
- On the blackboard and in the footer links go white with a full underline.

### Labels and Flags
- **Label:** JetBrains Mono 11 px caps, ink-3; leaf and red variants for scheduling and moderation status.
- **Flag:** small-radius tag, 1 px rule-strong border on paper-2, 10 px mono caps, optional 12 px icon. Variants: tint (leaf-tint / leaf-dark), success (white with green border and text, used for "Peer reviewed").

### Inputs / Fields
- **Style:** white fill, 1 px ink-4 border, 0 px radius, 44 px min height, 10 px by 14 px padding, Inter 16 px ink. Placeholders italic ink-3. Selects carry a drawn chevron; textareas start at 112 px.
- **Hover:** border darkens to ink-3.
- **Focus:** leaf border plus the two-step leaf / leaf-tint ring; no outline.
- **Error / Disabled:** error border and 1 px error ring, with a field-error line (icon plus Inter 500 14 px error text); disabled fills paper-2 with rule border and ink-3 text.
- **Checkbox / Radio:** 20 px, ink-4 border; checked fills leaf with a white drawn check; radio is the one round control, checked as an inset leaf dot.
- **Field:** label (Inter 500 14 px ink) above, hint (14 px ink-3) below.

### Cards / Containers
- **Corner Style:** card radius.
- **Background:** white.
- **Shadow Strategy:** none; see Elevation.
- **Border:** 2 px rule; hover turns the border leaf and underlines the title in leaf.
- **Internal Padding:** 24 px, 8 px internal gap. The whole card is one link via a stretched `::after`; focus-within draws a 2 px leaf outline around the card.
- **Lesson card order:** title (Figtree 600 20 px), label line beneath it, description (15 px ink-2), meta row above a top rule (14 px ink-3).

### Notices
Bordered, round, icon-led, 16 px padding, 15 px text.
- **Info:** leaf border on leaf-tint, leaf-dark text, leaf icon.
- **Warning:** amber border on warning-tint, ink text, alert icon; `role="note"`.
- **Urgent:** red border on white, red-ink text, red icon; `role="alert"` only for live problems.

### Mulat
Mulat is a tarsier with an antenna and a screen on its chest, and stands for the AI that drafts lessons (chosen by Ian, 22 Dec 2026). It is school green with pencil-yellow eyes (chosen by Ian, 26 Dec 2026). On the green boards it stands on white, because green on green hides its tail and feet. The drawings keep their colours in the files: `mulat.svg` and `mulat-face.svg` in `public/`, and `scripts/video-watermark.png` for videos. Beside a lesson or an exam it appears only where AI drafted the work: in full beside the words that say so, and as a face of 40 px or more beside the credit. The words always come with it, because the picture alone doesn't say "AI", and because the same face on a yellow tile is the site's logo (`favicon.svg`). Mulat never appears as a teacher or a reviewer, never holds a check mark, and never talks with children.

### Navigation
- **Site header:** beam green with white text; the logo, Mulat's face on a pencil-yellow tile, is 44 px beside the name and 36 px on phones, which is in Figtree 700, 22 px, on every page. The current page has a 3 px yellow underline and `aria-current="page"`. Phones wrap the menu below the name.
- **Pre-launch strip:** leaf-dark band above the header with a tint flag and one sentence.
- **Guide contents:** sticky 15rem sidebar from 1024 px; groups by atomic level, sub-items indented behind a 1 px rule; folds to a Contents disclosure on phones.
- **Install banner** (`InstallBanner.astro`): the one thing that floats, asked for by Ian on 28 Dec 2026. A small blackboard with a wooden frame along the bottom of the window: the logo, one sentence, a yellow Install button and a close button. It has no shadow. It shows only where the browser can install the site, or with the steps on iPhones and iPads, and never comes back on a device where someone closed it. Lessons, picture books and exams never show it.
- **Language switch:** segmented links in a dark-green well, each named in its own language; the current one is yellow. Sits after the main nav, and beside the name on phones.
- **Footer** (`SiteFooter.astro`): beam-dark band under a wooden skirting. The logo, the name and the credit to BetterGov and Exisco, a line that says the project is independent and not a government website, then a row of white icons for our social media accounts (YouTube so far), each named for screen readers; a square number block for each open grade, in the colour of its door on the home page (never an arched outline: on dark green that reads as a headstone); links for teachers and about the project; and a chalk drawing of a school that stands on the last line of the page. Headings are pencil yellow. Four columns from 1024 px. Under the links, "Licences" says in plain words what people may do with the lessons (CC BY-NC-SA 4.0) and the code (MIT), what is not included, and whose fonts and icons these are. The README credits the BETTERGOV.PH guidelines.

### Section Header
A title row: Section-style Figtree heading on the left, a wrapping meta group (14 px ink-3 text, which can carry an arrow link beside it, as on the landing page's "How it works") on the right, baseline-aligned at the bottom edge, wrapping under the title on phones. On green bands the title goes white and the meta chalk-dust.

### Share Picture
What Facebook, Messenger and other apps show beside a link: 1200 by 630 px, drawn by `src/sharing/card.ts`. The title is in white Grandstander on a wood-framed blackboard, as large as fits, with the subject above it in chalk yellow. The grade's own door stands at the right, on that grade's wall and floor. Pages without a grade show Mulat there. A game shows its own last picture instead, from the board to the edge, with what it teaches above its title and the yellow Play button on the board; the page with all the games has Mulat in that picture. The logo, "Mulat" and the address are on the floor.

### Lesson Search
A dark-green button in the header (44 px, search icon and "Search"; full width under the menu on phones) opens a native `<dialog>`: 44rem wide and at most 80% of the screen tall, or the whole screen on phones, in a wooden frame over a green backdrop. The field and a close button stay at the top, then a line that says how many results there are, then ruled rows. Each row is a title link, flags for the grade, term and subject beneath it, the lesson's objective, and a link to its practice exam. There is no shadow and no animation. When only some of the words match, the line says "close matches".

### Lesson Grid
One column, two from 768 px, three from 1280 px, 16 px gaps. Cards span five subgrid rows so titles, labels, descriptions, meta rows and flags align across a row.

### Phone / Paper View Switch
On the landing page below 1024 px, the sample lesson shows one form at a time. A segmented control in a white-bordered leaf-2 frame ("On a phone", "On paper", each with a 16 px icon, 40 px tall, Inter 500 14 px white) sets `data-view` on the group; the pressed button fills white with leaf-dark text. From 1024 px both views show side by side and the switch hides. It follows the Language Switch pattern (square segments, `aria-pressed`), inverted for a green band.

### FAQ Disclosure
Native `<details>` rows between 1 px rules, max 48rem wide. The summary is the question in Sub (Figtree 600, 18 px, ink, hover leaf) with a 20 px chevron on the right that rotates 180 degrees when open; the answer is Body text capped at 65ch with 20 px bottom padding. No boxes and no plus/minus glyphs.

### Masthead
A blackboard across the page, with a wooden ledge that holds chalk and a duster. It holds a Display title capped at 18ch, a lede at 55ch, and a wrapping row of buttons.

### Lesson and exam pages
The name, facts and Mulat's notice are on a framed blackboard. Each part of the lesson is a white sheet on the wall: yellow for Grades 1 and 2, green for 3 and 4, blue for 5 and 6. On phones the sheets reach the edges. Step by step puts one sheet on a full-window blackboard, with Back and Next on its ledge. These rules are in `global.css` and `exam.css`, without the signs' font, so exam pages stay under their weight limit.

### Review inbox
A wooden frame around three columns. The open lesson has its name in chalk, and Lesson, Exam and My review are folder tabs.

### Review Record
The trust signature. A definition list between two rules: each row is a mono label key and an Inter 15 px value, rules between rows, two columns (11rem key) from 640 px. Carries writer, reviewer with a Peer reviewed flag, review date, AI-use flag with explanation, competency and licence.

### Specimen Frame (guide only)
Rule-strong bordered white frame with a paper-2 caption bar in 10 px mono caps (what it shows, left; variant notes, right), body padded 24 px (32 px from 768 px). It frames examples in the design guide; it is not a product component. Two more guide-only parts share its look: the usage pair (a "Use it for" / "Not for" two-column list with check and cross icons, ruled rows, 15 px text) and the code block (paper-2, 1 px rule, 13 px mono, horizontal scroll).

## The classroom

Each page is a place in the school.

- **Where it lives:** `src/styles/classroom.css` holds the corridor, the rooms, the posters and the signs' font. Only pages that show them import it. Everything else is in `global.css`.
- **`look` on `Base`:** the reading style of a grade, or `children` for pages that all children use. It picks the wall behind a lesson, and round letters where `classroom.css` is loaded. Pages for adults leave it out.
- **Things work:** a door, poster, book or blackboard is always a real link with its name and lesson count written on it. Decoration (the window, bell, gecko, plant and broom) is hidden from screen readers and never carries meaning.
- **The corridor:** the home page. One door for each grade, taller from grade to grade. On phones and tablets the corridor becomes a building, with two or four doors on each floor. A door swings open under a mouse or keyboard focus, and stays still for people who ask for less motion.
- **Rooms of Grades 1 to 4** (`GradeRoom.astro`): the blackboard shows one lesson and a Start button. Four subjects hang on the wall, and the others lie on the desk with the exams. Grades 1 and 2 have their name on bunting, tilted posters, a plant and a broom. Grades 3 and 4 have a plain sign and straight posters.
- **The Kinder room** (`src/pages/kinder.astro`): like Grades 1 and 2, but each poster is a group of picture books, and the cards below show each book's cover.
- **Rooms of Grades 5 and 6** (`StudyRoom.astro`): the board lists the first lesson of each subject, and every subject is a book on a shelf. The letters are the site's own.
- **Christmas snow** (`Snow.astro`): white paper snowflakes fall down the walls of the corridor and the rooms from 1 December to 6 January, by the date on the visitor's device. They pass behind the doors, boards and posters, and a button on the floor stops them. Lessons, exams and pages for adults have none, and neither do people who ask for less motion.
- **A new subject** needs a colour in `subject-looks.ts`, and a drawing in `ClassroomArt.astro` if a room of Grades 1 to 4 has it.
- **Picture books** (`src/styles/kindergarten.css`): on the page, every screen is a white card, and the cards print two to a row. Start opens one screen at a time over the whole window, on the Kinder room's mint wall: the pictures, one or two lines in large Andika, then a white note for the grown-up. Back, Hear it and Next stay on a green ledge at the bottom, 64 pixels high. A picture that was tapped gets a yellow edge, and the right one a green edge and a tick. Nothing is ever red.
- **Type:** Grandstander 800 for signs, and Andika for what children up to Grade 4 read in a room. Grandstander is self-hosted and covers basic Latin only.
- **Contrast:** 4.5:1 for text everywhere, or 3:1 when large.

## Games

A game's pictures are richer than any other drawing on the site: warm light from a window, soft shading, true materials and small movements. That stops at the picture's white frame. The buttons, words and pages around it follow the rest of this guide.

Each game is made for one age group and has one look. There is no switch between looks. [Make a game](GAMES.md) has the rules for the rest: words, voice, music and steps. The pace in this table is the free voice's. The ElevenLabs voice has its own speeds in `src/games/voice.ts`: from age 7, a little faster than its own pace.

| Ages | Pictures | Words and voice |
| --- | --- | --- |
| 5 to 7 | Big, round shapes in bright colours, very few things, large places to tap | Almost no text. Very short, warm sentences, said slowly |
| 7 to 10 | True proportions and real details, in a full kitchen or street (`src/games/drawings-7-to-10.ts`) | One short, friendly line at a time, said a little slower than the voice's own pace |
| 10 to 12 | Closer to real life, with diagrams that explain. Nothing babyish | Plain and matter-of-fact words, with more of the why, said at the voice's own pace |

- **On the page:** one screen without scrolling, like an app on an iPad: the kitchen fills one side, and the title, a big Play and three buttons stand beside it, or below it when the screen is upright. The buttons open white sheets over the page: what to know before, the real task, and who made the game. The site's header and footer stay away, and **All games** leads back. Without a script and on paper, the same page is one column with every step as a card.
- **While playing** (`src/styles/games.css`): one step at a time over the whole window. There is no Back or Next: when a step is done and its words are said, the next one comes. Without the voice, it waits long enough to read them. Every step can be done with single taps, so nobody is stuck. On wide screens the words stand beside the picture. Only the end has buttons, on a green ledge.
- **Background:** never a plain colour. Each game has its own, about what the game is about: soap suds and dishes on turquoise here. The page of all games has toys on sunny yellow. Its drawings are pale or flat, so the picture in front stays the richest thing, and all words stand on a white card.
- **Movement** follows the child: bubbles and drops fly off where they rub, and a few stars mark a finished step. Bubbles drift slowly behind it all. People who ask for less motion get none of it.
- **The end is an invitation:** the last screen gives a small mission for today on pencil yellow, and its button opens the real task. No points, badges or streaks.
- **A different answer** gets its own kind words, and never red, a cross or a buzzer.
- **Sound:** voice, sounds and music each have a switch. Nothing plays before the first tap, and the music goes quiet under the voice. Every spoken word is also on the screen.
- **Mulat** doesn't appear in games, because he never speaks to children.
- **Drawings** are gradients and shapes in SVG, without filters, which are slow on cheap phones. Each is on a page once, and `<use>` shows it wherever it is needed.

## Do's and Don'ts

### Do:
- **Do** use leaf (#08714A) for actions on paper; white or pencil yellow on green and wood.
- **Do** pair every colour that carries meaning with a word or an icon; lessons print in black and white.
- **Do** give every page a blackboard with its name, unless it is a scene of its own.
- **Do** separate sections with a 1 px rule and space from the 4 px grid.
- **Do** put category and metadata labels beneath the title they describe.
- **Do** hold every page in `container-page` (1504 px) or `container-narrow` (1040 px); never hard-code widths.
- **Do** head do and don't lists with a leading check or cross icon in success or red, with a plain text heading.
- **Do** keep buttons and inputs at the shared 44 px height.

### Don't:
- **Don't** use soft gradients, glows or soft shadows for depth. A hard edge, as on a button, is fine. The pictures inside a game are the one exception.
- **Don't** add another corner size; use the three in the scale.
- **Don't** use red for emphasis; it means urgent or wrong.
- **Don't** set ink-4 (#7C928B) or gold (#B8893A) as text.
- **Don't** use black (#000000) on screen UI; it exists only for black-ink print replicas.
- **Don't** put a small caps label above a heading.
- **Don't** introduce colours outside the token set; the default Tailwind palette is deliberately absent.
- **Don't** mark do and don't lists with coloured side bars.
- **Don't** present Mulat as a government site, or use BetterGov's marks beyond the credit in words: a sentence in the footer, "by BetterGov" on printed pages, and never beside the logo. BetterGov has agreed to the credit (Ian, 26 Dec 2026).
