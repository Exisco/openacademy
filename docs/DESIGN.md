---
name: OpenAcademy
description: Free, teacher-written, peer-reviewed lessons in the quiet civic language of the BETTERGOV.PH National Design Guidelines.
colors:
  ink: "#0C1B33"
  ink-2: "#2B3A55"
  ink-3: "#4A5670"
  ink-4: "#8A95AA"
  paper: "#FFFFFF"
  paper-2: "#F4F7FC"
  paper-3: "#E6ECF5"
  rule: "#DBE3EF"
  rule-strong: "#9FB2CC"
  navy: "#0B4FD9"
  navy-2: "#0A44BD"
  navy-ink: "#08286E"
  navy-tint: "#E8EFFF"
  navy-soft: "#C9D8FF"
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
  none: "0px"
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
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
    typography: "{typography.ui}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.navy-2}"
  button-primary-active:
    backgroundColor: "{colors.navy-ink}"
  button-primary-disabled:
    backgroundColor: "{colors.paper-3}"
    textColor: "{colors.ink-3}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.navy}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.navy-tint}"
    textColor: "{colors.navy-ink}"
  button-small:
    padding: "0 14px"
    height: "36px"
  button-on-navy:
    backgroundColor: "{colors.white}"
    textColor: "{colors.navy-ink}"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "10px 14px"
    height: "44px"
  label:
    textColor: "{colors.ink-3}"
    typography: "{typography.label}"
  flag:
    backgroundColor: "{colors.paper-2}"
    textColor: "{colors.ink-2}"
    typography: "{typography.flag}"
    rounded: "{rounded.none}"
    padding: "3px 8px"
  flag-navy:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.white}"
  flag-tint:
    backgroundColor: "{colors.navy-tint}"
    textColor: "{colors.navy-ink}"
  flag-red:
    backgroundColor: "{colors.red}"
    textColor: "{colors.white}"
  flag-success:
    backgroundColor: "{colors.white}"
    textColor: "{colors.success}"
  card:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.none}"
    padding: "24px"
  notice-info:
    backgroundColor: "{colors.navy-tint}"
    textColor: "{colors.navy-ink}"
    padding: "16px"
  notice-warning:
    backgroundColor: "{colors.warning-tint}"
    textColor: "{colors.ink}"
    padding: "16px"
  notice-urgent:
    backgroundColor: "{colors.white}"
    textColor: "{colors.red-ink}"
    padding: "16px"
  masthead-hero:
    backgroundColor: "{colors.navy-2}"
    textColor: "{colors.white}"
---

# Design System: OpenAcademy

## Overview

**Creative North Star: "The Public Reading Room"**

OpenAcademy speaks the quiet national civic language of the BETTERGOV.PH National Design Guidelines, adopted by the user on 6 Dec 2026, under its own name and wordmark. The page reads like a well-kept public notice board: navy-black ink on paper white, hairline steel rules that divide everything, and one working blue that means "you can act here". Nothing floats, nothing glows, nothing is rounded. Trust comes from plainness and order, not decoration.

Density is moderate and list-like. Pages are stacks of full-width bands (pre-launch strip, header, masthead, content sections, footer), each holding one centred container. Inside a band, content is organised by ruled rows (records, usage lists, contents trees) rather than by boxed cards; the card exists, but only as a bordered link to one destination. Every surface is built to survive a low-end Android phone on prepaid data and a black-and-white printout, so meaning never rides on colour alone.

OpenAcademy follows BetterGov but deviates deliberately in five places, recorded here as decisions: category labels sit beneath titles, never above them; `ink-3` is a mid slate (#4A5670) rather than BetterGov's near-black #252629, which inverted the text hierarchy; `navy-soft` and `warning-tint` are added for secondary text on navy bands and warning notices; the default Tailwind palette and radius scale are switched off entirely; do and don't lists are headed by a leading check or cross icon, not coloured side bars. OpenAcademy never presents itself as BetterGov or as a government site.

**Key Characteristics:**
- Navy-black ink (#0C1B33) on paper white; hairline rules (#DBE3EF) do all the separating.
- One working blue (#0B4FD9) for every link, primary button, focus ring and selected state.
- Square corners everywhere; the radio button is the only round shape.
- No shadows, no gradients; depth is band colour and rules.
- Figtree for headings, Inter for everything read and used, JetBrains Mono uppercase for metadata only.
- Full-width bands, one centred container each; a 4 px spacing grid.

## Colors

A deliberately quiet civic palette: ink and paper do the work, one blue acts, red warns, and everything else is rare.

### Primary
- **Working Blue** (navy): links, primary buttons, focus outlines, checked controls, the selected language. 6.7:1 on paper.
- **Pressed Blue** (navy-2): button hover and the single flat fill for hero mastheads.
- **Deep Navy Ink** (navy-ink): pressed buttons, link hover, text on navy-tint, the pre-launch strip band.
- **Blue Wash** (navy-tint): ghost-button hover, info notices, text selection, the outer focus halo on inputs.
- **Soft Periwinkle** (navy-soft): secondary text, ghost-button borders and link underlines on navy bands only (5.7:1 on navy-2). An OpenAcademy addition to the BetterGov set.

### Secondary
- **Civic Red** (red): urgency only: takedowns, safety reports, urgent notices, red flags, and the arrow-link icon on hover.
- **Dark Civic Red** (red-ink): urgent notice text on light grounds.

### Tertiary
- **Sage** (sage) and **Archive Gold** (gold): rare editorial marks, never interactive; gold is never text (3.1:1). Both are defined tokens with no shipped use beyond the swatch; they are reserved, not invitations.

### Neutral
- **Navy-Black Ink** (ink): headings, input text, strong values. 
- **Slate Ink** (ink-2): body and lesson text; the page default.
- **Mid Slate** (ink-3): secondary text, metadata labels, hints, placeholders, disabled text (7.4:1). OpenAcademy's correction of BetterGov's #252629.
- **Pale Slate** (ink-4): edges of form controls and exam choices, decorative marks and disabled ornaments; 3.0:1, the WCAG minimum for a control's edge. Never text.
- **Paper** (paper): page background.
- **Cool Paper** (paper-2): tinted bands (masthead, footer), specimen bars, inline code, disabled input fill.
- **Well Grey-Blue** (paper-3): wells and disabled button fills.
- **Hairline Steel** (rule): default borders and dividers.
- **Strong Steel** (rule-strong): flag and frame borders; scrollbar thumb. Too pale (2.2:1) for the edge of a control.

### Semantic
- **Reviewed Green** (success): reviewed, approved, saved; the peer-reviewed flag.
- **Signal Amber** (warning): warning-notice border only; ink text sits on its tint, never on amber itself as a fill for running text.
- **Warning Wash** (warning-tint): warning-notice fill. An OpenAcademy addition.
- **Error Red** (error): form errors, invalid-field borders, failed checks.

### Restricted
- **Print Black** (black): black-ink print replicas only, such as the landing page's A4 preview and real print styles. Never screen UI; on screen, the darkest colour is ink.

### Named Rules
**The One Working Blue Rule.** Navy is the only colour that means "act". If something is navy, it is clickable, focused or selected; if it is clickable, it is navy (or white on a navy band).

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
- **Wordmark** (Figtree 700, 22 px, 1.2, -0.01em): the "OpenAcademy" wordmark in the site header only.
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

Breakpoints are Tailwind's: 640 px (record rows go two-column, search stops filling the screen), 768 px (two-column grids), 1024 px (guide sidebar appears, sticky, 15rem wide), 1280 px (three-column lesson grid, widest gutters). The landing hero breaks the band stack once, deliberately: the navy-2 hero masthead carries extra bottom padding (160 to 192 px) and the next section pulls up with a negative top margin (-128 to -176 px), so the sample lesson's phone and print views rise out of the band's lower edge into the first viewport. Use this overlap only to show a real artifact, not as decoration. On phones the guide's contents tree folds into a "Contents" disclosure. Lesson grids use subgrid so title, label, description and meta line up across a row.

## Elevation & Depth

Flat. There are no box shadows for depth and no gradients anywhere. Separation comes from hairline rules and space; emphasis comes from band colour (paper-2 tinted bands, a navy-2 hero band, a navy-ink pre-launch strip). The only `box-shadow` values in the system are focus and state rings, not elevation.

### Shadow Vocabulary
- **Input focus ring** (`box-shadow: 0 0 0 1px #0B4FD9, 0 0 0 4px #E8EFFF`): inputs, selects, textareas on focus.
- **Invalid ring** (`box-shadow: 0 0 0 1px #B42525`): fields with `aria-invalid="true"`.
- **Radio dot** (`box-shadow: inset 0 0 0 4px #0B4FD9`): the checked radio.

### Named Rules
**The Rules Not Shadows Rule.** Never separate sections or lift cards with shadows or floating boxes; use a rule and space.

## Shapes

Square. The radius scale is removed (`--radius-*: initial`), so every button, input, card, flag, notice, specimen and logo tile has 0 px corners. The single exception is the radio control (9999px), where roundness is the affordance that distinguishes it from a checkbox. Borders are 1 px hairlines in rule or rule-strong; Heavier lines are structural: a 2 px ink rule opens each major level of a long document (and a 1 px ink rule heads tables and summary grids), and 2 px navy appears only on process-step rails. Icons are 24 px-grid line icons (1.75 stroke, round caps and joins, `currentColor`) from one sprite, at 16, 18, 20 or 24 px. Process-step markers are small navy squares, not dots. The landing page's phone preview is framed by a 6 px ink border, a stand-in for the device body inside the print-preview exception, not a border weight for components.

## Components

### Buttons
Plain, solid, aligned to inputs.
- **Shape:** square (0 px), fixed height 44 px so buttons line up with inputs; 36 px small; 48 px large.
- **Primary:** navy fill and border, white UI-weight text (Inter 500, 14 px), 20 px side padding, optional 18 px leading or trailing icon with 8 px gap.
- **Hover / Active:** navy-2, then navy-ink, 150 ms `cubic-bezier(0.16, 1, 0.3, 1)` colour transition. Focus is the global 2 px navy outline, 2 px offset.
- **Ghost:** transparent with navy border and text; hover fills navy-tint and darkens text to navy-ink.
- **Disabled:** paper-3 fill, ink-3 text, not-allowed cursor; `aria-busy` shows a progress cursor.
- **On navy bands:** primary inverts to white fill with navy-ink text; ghost becomes navy-soft border with white text.

### Links
- **Inline link:** navy, 1 px underline at 45% navy, 0.2em offset; hover goes navy-ink with a solid underline.
- **Arrow link:** navy, weight 500, trailing 16 px arrow; on hover the text underlines and the arrow turns red and slides 3 px right (200 ms).
- On navy bands both go white with navy-soft underlines.

### Labels and Flags
- **Label:** JetBrains Mono 11 px caps, ink-3; navy and red variants for scheduling and moderation status.
- **Flag:** square tag, 1 px rule-strong border on paper-2, 10 px mono caps, optional 12 px icon. Variants: outline (transparent), navy (solid), tint (navy-tint / navy-ink), red (solid), success (white with green border and text, used for "Peer reviewed").

### Inputs / Fields
- **Style:** white fill, 1 px ink-4 border, 0 px radius, 44 px min height, 10 px by 14 px padding, Inter 16 px ink. Placeholders italic ink-3. Selects carry a drawn chevron; textareas start at 112 px.
- **Hover:** border darkens to ink-3.
- **Focus:** navy border plus the two-step navy / navy-tint ring; no outline.
- **Error / Disabled:** error border and 1 px error ring, with a field-error line (icon plus Inter 500 14 px error text); disabled fills paper-2 with rule border and ink-3 text.
- **Checkbox / Radio:** 20 px, ink-4 border; checked fills navy with a white drawn check; radio is the one round control, checked as an inset navy dot.
- **Field:** label (Inter 500 14 px ink) above, hint (14 px ink-3) below.

### Cards / Containers
- **Corner Style:** square.
- **Background:** white.
- **Shadow Strategy:** none; see Elevation.
- **Border:** 1 px rule; hover turns the border navy and underlines the title in navy.
- **Internal Padding:** 24 px, 8 px internal gap. The whole card is one link via a stretched `::after`; focus-within draws the 2 px navy outline around the card.
- **Lesson card order:** title (Figtree 600 20 px), label line beneath it, description (15 px ink-2), meta row above a top rule (14 px ink-3).

### Notices
Bordered, square, icon-led, 16 px padding, 15 px text.
- **Info:** navy border on navy-tint, navy-ink text, navy icon.
- **Warning:** amber border on warning-tint, ink text, alert icon; `role="note"`.
- **Urgent:** red border on white, red-ink text, red icon; `role="alert"` only for live problems.

### Mulat
Mulat is a tarsier with an antenna and a screen on its chest, and stands for the AI that drafts lessons (chosen by Ian, 22 Dec 2026). It appears only where AI drafted the work: in full beside the words that say so, and as a face of 40 px or more beside the credit. The words always come with it, because the picture alone doesn't say "AI". Mulat never appears as a teacher or a reviewer, never holds a check mark, and never talks with children.

### Navigation
- **Site header:** white band with a rule beneath; wordmark is a 36 px navy square tile holding the white mark plus "OpenAcademy" in the Wordmark style (Figtree 700, 22 px). Main nav is Inter 500 14 px ink, hover navy; the current page is navy with a 1 px underline at 0.35em offset and `aria-current="page"`. Phones wrap the nav to a two-column grid below the wordmark. On the landing page the nav is three in-page anchors plus a small primary "Join the pilot" button.
- **Pre-launch strip:** navy-ink band above the header with a tint flag and one sentence.
- **Guide contents:** sticky 15rem sidebar from 1024 px; groups by atomic level, sub-items indented behind a 1 px rule; folds to a Contents disclosure on phones.
- **Language switch:** two square segmented buttons in a rule-strong frame, each named in its own language; the pressed choice fills navy with white text. Sits after the main nav, and beside the wordmark on phones. Each half is a link to the same page in that language.
- **Footer:** paper-2 band, three columns (1.4fr 1fr 1fr) from 768 px; a 32 px mark tile with the wordmark in Title at weight 700, column headings in Sub (for example "On this site"); states plainly that the project is independent and not a government website, and credits the BETTERGOV.PH guidelines.

### Section Header
A title row: Section-style Figtree heading on the left, a wrapping meta group (14 px ink-3 text, which can carry an arrow link beside it, as on the landing page's "How it works") on the right, baseline-aligned at the bottom edge, wrapping under the title on phones. On navy bands the title goes white and the meta navy-soft.

### Lesson Search
A bordered button in the header (44 px, search icon and "Search" in navy; full width under the menu on phones) opens a native `<dialog>`: 44rem wide and at most 80% of the screen tall, or the whole screen on phones, over an ink backdrop at 60%. The field and a close button stay at the top, then a line that says how many results there are, then ruled rows. Each row is a title link, flags for the grade, term and subject beneath it, the lesson's objective, and a link to its practice exam. There is no shadow and no animation. When only some of the words match, the line says "close matches".

### Lesson Grid
One column, two from 768 px, three from 1280 px, 16 px gaps. Cards span five subgrid rows so titles, labels, descriptions, meta rows and flags align across a row.

### Phone / Paper View Switch
On the landing page below 1024 px, the sample lesson shows one form at a time. A segmented control in a white-bordered navy-2 frame ("On a phone", "On paper", each with a 16 px icon, 40 px tall, Inter 500 14 px white) sets `data-view` on the group; the pressed button fills white with navy-ink text. From 1024 px both views show side by side and the switch hides. It follows the Language Switch pattern (square segments, `aria-pressed`), inverted for a navy band.

### FAQ Disclosure
Native `<details>` rows between 1 px rules, max 48rem wide. The summary is the question in Sub (Figtree 600, 18 px, ink, hover navy) with a 20 px chevron on the right that rotates 180 degrees when open; the answer is Body text capped at 65ch with 20 px bottom padding. No boxes and no plus/minus glyphs.

### Masthead
Paper-2 band (or navy-2 for the hero) holding a Display title capped at 18ch, a lede at 55ch (navy-soft on the hero), and a wrapping action row with 12 px gaps.

### Review Record
The trust signature. A definition list between two rules: each row is a mono label key and an Inter 15 px value, rules between rows, two columns (11rem key) from 640 px. Carries writer, reviewer with a Peer reviewed flag, review date, AI-use flag with explanation, competency and licence.

### Specimen Frame (guide only)
Rule-strong bordered white frame with a paper-2 caption bar in 10 px mono caps (what it shows, left; variant notes, right), body padded 24 px (32 px from 768 px). It frames examples in the design guide; it is not a product component. Two more guide-only parts share its look: the usage pair (a "Use it for" / "Not for" two-column list with check and cross icons, ruled rows, 15 px text) and the code block (paper-2, 1 px rule, 13 px mono, horizontal scroll).

## The classroom

Student pages are moving to a look of their own, chosen by Ian on 26 Dec 2026: the site is a school, and each page is a place in it. So far that is the home page (the corridor) and the Grade 1 page (its room). The pages of Grades 2 to 6 share the header, letters and rounded corners, and keep a plain heading until their rooms are drawn. Teacher pages, and every page without `look="classroom"`, keep the rules in the rest of this guide.

- **Where it lives:** `src/styles/classroom.css`, loaded only by pages that set `look="classroom"` on `Base`. The colours are custom properties on `.classroom`, or sit beside the drawing they belong to. They stay out of the shared tokens.
- **Things work:** a door, poster, book or blackboard is always a real link with its name and lesson count written on it. Decoration (the window, bell, gecko, plant and broom) is hidden from screen readers and never carries meaning.
- **The corridor:** one door for each grade, taller from grade to grade. On phones and tablets the corridor becomes a building, with two or four doors on each floor. A door swings open under a mouse or keyboard focus, and stays still for people who ask for less motion.
- **A room:** the blackboard shows one lesson and a Start button. Subjects hang on the wall or lie on the desk, and lead to their lessons further down the same page. The build stops if a subject has no place in the room.
- **Growing up:** rooms for older grades get calmer, with fewer toys, the site's usual letters and more of a list.
- **Type:** Grandstander 700 and 800 for headings and signs, and Andika for everything read. Grandstander is self-hosted and covers basic Latin only.
- **Exceptions to the rules below:** round corners, more than one strong colour, and links that aren't navy are allowed inside a scene. Shadows and gradients that suggest depth still aren't. Text keeps a contrast of 4.5:1, or 3:1 when large.

## Do's and Don'ts

### Do:
- **Do** use navy (#0B4FD9) for every action and nothing else; white on navy bands.
- **Do** pair every colour that carries meaning with a word or an icon; lessons print in black and white.
- **Do** use the single flat navy-2 (#0A44BD) fill for hero bands.
- **Do** separate sections with a 1 px rule and space from the 4 px grid.
- **Do** put category and metadata labels beneath the title they describe.
- **Do** hold every page in `container-page` (1504 px) or `container-narrow` (1040 px); never hard-code widths.
- **Do** head do and don't lists with a leading check or cross icon in success or red, with a plain text heading.
- **Do** keep buttons and inputs at the shared 44 px height.

### Don't:
- **Don't** use gradients, glows or shadows for depth; focus rings are the only box-shadows.
- **Don't** round corners; the radio control is the only round shape.
- **Don't** use red for emphasis; it means urgent or wrong.
- **Don't** set ink-4 (#8A95AA) or gold (#B8893A) as text.
- **Don't** use black (#000000) on screen UI; it exists only for black-ink print replicas.
- **Don't** put a small caps label above a heading.
- **Don't** introduce colours outside the token set; the default Tailwind palette is deliberately absent.
- **Don't** mark do and don't lists with coloured side bars.
- **Don't** present OpenAcademy as BetterGov or as a government site, or use BetterGov's name or marks beyond the footer credit.
