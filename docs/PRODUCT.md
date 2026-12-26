# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML with Tailwind CSS. Tailwind is compiled ahead of time into a local stylesheet served alongside the page; no Tailwind Play CDN script or other third-party runtime, because public pages must stay under the weight budget and remain zero-rateable by telcos. One exception, chosen by the owner on 25 Dec 2026: lesson videos play from YouTube, and only after a tap, so no page contacts YouTube by itself.

Hosting: Cloudflare, chosen by Ian on 23 December 2026, before any teacher account exists. The steps are in [CLOUDFLARE-MIGRATION.md](CLOUDFLARE-MIGRATION.md). The code still targets Firebase until those steps are done.

## Users

Two sides, per the MVP PRD (`OpenLessonLibraryPH.md`):

- **Supply side (accounts, verified):** contributor teachers (licensed public, private or retired teachers, often already drafting with Copilot, Khanmigo or ChatGPT) and reviewers (experienced, master or retired teachers and subject specialists). Their job: turn AI-assisted drafts into finished, curriculum-tagged lessons, and vet others' lessons against a fixed rubric.
- **Demand side (no accounts, no AI):** learners studying alone, often on a shared basic Android phone or from a printout; parents and guardians helping a child at home, possibly with limited schooling; community facilitators (ALS, barangay learning hubs, NGO and church tutors) printing sets for groups.
- **Partners:** DepEd divisions and regional LR coordinators, NGOs, LGU education offices, teacher organisations.

Primary persona for design trade-offs: the parent or facilitator on a low-end phone with prepaid data. When contributor convenience conflicts with that person's access, access wins.

## Product Purpose

A free, national, public library of curriculum-aligned, age-appropriate lessons written by Filipino teachers with AI assistance and peer-reviewed by another teacher before publication. Every lesson is usable without AI, without an account and without a steady connection: readable on a basic phone, downloadable for offline use, printable in black and white.

The MVP proves one loop end to end: a verified teacher drafts a lesson with AI help, a second teacher reviews it, and a learner, parent or facilitator anywhere in the country finds and uses it, online, offline or on paper. MVP content scope: Kinder to Grade 6, foundational literacy (English, Filipino) and numeracy, in English, Filipino and up to three pilot regional languages.

## Positioning

Teachers' AI-assisted lessons currently stay in their own files. The DepEd LR Portal only accepts uploads from DepEd personnel with developer roles, requires registration to download, and has no AI-assisted authoring. Mulat turns that scattered teacher work into human-reviewed lessons that reach the learners least able to use AI themselves. It is a feeder and public front door to official channels, not a competitor to the LR Portal and not an AI tutor.

## Operating Context

- Run by an independent Philippine non-profit; no government money. Funded by grants, philanthropy, private-sector CSR, in-kind support and volunteers. DepEd and other agencies are partners for curriculum alignment and recognition, not funders.
- Contributors work outside instructional hours unless a division authorises otherwise; recognition is non-monetary (certificates, portfolio records).
- Lessons follow a fixed structure: competency, objective, prior knowledge, explanation, worked examples, practice, self-check with answer key, note for the parent or facilitator. Each maps to one official DepEd competency code.
- Every lesson will always be free (Ian, 25 Dec 2026). Lessons and exams are shared under CC BY-NC-SA 4.0, so nobody may sell them. The code is under MIT. What neither covers is in [README.md](../README.md#share-and-reuse).
- Every published lesson carries a visible AI-disclosure label ("Written by a teacher", "Teacher-written with AI assistance", or "AI-drafted, teacher-edited and reviewed") plus contributor, reviewer, review date and licence.
- Distribution reaches beyond the web: barangay hubs, ALS facilitators, parent groups on Facebook and Messenger, telco zero-rating, printouts.

## Capabilities and Constraints

- No login to browse, read, download or print. No learner accounts, no learner data (only totals of how often each lesson and exam is used), no AI chat for learners, no payments, no public comments, no ads or third-party tracking on public pages, except what YouTube itself adds once someone taps a lesson video (accepted by the owner, 25 Dec 2026).
- Public pages: usable within 5 s on 3G on a low-end Android phone; under 300 KB excluding optional images; WCAG 2.2 AA; no app install; interface in English and Filipino at launch.
- Teacher sign-up uses a personal email or mobile number; a DepEd email is never required.
- Undecided (do not assume): the three pilot regional languages, legal form of the non-profit, the offline learning platform targeted for compatibility.

## Brand Commitments

- Name: **Mulat** (chosen by the user on 26 Dec 2026; replaces "OpenAcademy" and the PRD's working name "Open Lesson Library PH"). It is Tagalog for open-eyed, and so for awake and aware. The AI helper has the same name, so a credit always says "Mulat, our AI helper", and never "Mulat" alone. In Filipino and Cebuano, "si Mulat" is the helper and "ang Mulat" is the site. The About page tells the story. The site's address is mulat.ph. The repository, Worker, database and first address keep the name `openacademy`.
- No sponsor branding or advertising inside lessons; supporters are acknowledged on an About page only.
- The site looks like a Filipino school, in our own style: Ian chose this on 26 Dec 2026, and `DESIGN.md` describes it. The type scale, spacing grid and labels still come from the BETTERGOV.PH National Design Guidelines (https://bettergov.ph/design/styles), chosen on 6 Dec 2026; the README credits them. Mulat keeps its own name and never presents itself as a government site.
- "Mulat is an educational initiative by BetterGov, operated by Exisco." (Ian's words, 26 Dec 2026). The footer says so, with a link to bettergov.ph, and printed pages say "Mulat by BetterGov". The logo, search results, shared links and share pictures say only "Mulat" (Ian, the same day).
- The site doesn't call Mulat "non-profit" (Ian, 26 Dec 2026). It still promises free lessons, and the lesson licence still forbids selling them.
- No logo or voice guide exists yet beyond the plain-language rules in the design system.

## Evidence on Hand

Pre-launch. There are no partners, pilots, published lessons, contributor counts, testimonials or endorsements. Do not fabricate any of these, including DepEd endorsement: DepEd involvement is a sought-after MOA, not a fact. The PRD's success metrics are targets, not results. Real legal and policy context (RA 8293, RA 6713, RA 10173, DepEd orders) is cited in the PRD.

## Product Principles

1. Access over convenience: the weakest connection and the cheapest phone set the bar.
2. A human teacher is accountable for every lesson; AI assists the writer, never the learner.
3. Trust is the product: every lesson is reviewed, labelled and correctable.
4. Free in every sense: no account, no cost, no tracking, printable and shareable.
5. Feed official channels rather than compete with them.

## Accessibility & Inclusion

WCAG 2.2 AA on public pages. Readers may have limited literacy or schooling; English and Filipino at launch, regional languages for content. Black-and-white print must carry meaning without colour.
