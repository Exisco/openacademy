# Open Lesson Library PH — MVP PRD

Dec 5, 2026 · @Ian Tusil

## Summary

Open Lesson Library PH (working name) is a non-profit civic tech project: a free, national, public directory of curriculum-aligned, age-appropriate lessons written by Filipino teachers with AI assistance, peer-reviewed before publication, and usable by learners with no AI access, weak internet or no device of their own.

The MVP proves one loop end to end: a verified teacher drafts a lesson with AI help, a second teacher reviews it, and a learner, parent or facilitator anywhere in the country finds and uses it, online, offline or on paper.

The project is run by an independent non-profit and uses no government money. It is funded by grants, philanthropy, private-sector partners, in-kind support and volunteers. DepEd and other agencies are partners for curriculum alignment and recognition, not funders.

## Problem

Filipino teachers are now producing lessons with AI at scale. DepEd is rolling out Microsoft Copilot to teachers, Khanmigo is free nationwide, and tools such as GuroHub and Canva Learn Grid generate curriculum-aligned materials. Those lessons stay in individual teachers' files and classrooms.

The official channel, the DepEd LR Portal, accepts uploads only from DepEd personnel holding developer roles, and the public can only browse and download after registering. It does not support AI-assisted authoring and is hard for families to use.

The learners who benefit most from good self-study material are the least able to use AI tools themselves: learners without devices, data or the literacy to prompt an AI well, out-of-school youth in ALS, and parents supporting children at home. No public library currently turns teachers' AI-assisted work into vetted lessons those learners can reach.

## Goals, non-goals and success metrics

### Goals

1. Make it fast for a teacher to turn an AI-assisted draft into a publishable, curriculum-tagged lesson (target: under 45 minutes from start to submission).
2. Guarantee every published lesson has passed human review for accuracy, curriculum fit and age appropriateness.
3. Make every lesson usable without AI, without an account and without a steady connection: readable on a basic phone, downloadable for offline use, printable.
4. Build enough coverage in a focused slice (foundational literacy and numeracy, Kinder to Grade 6) that a parent or facilitator finds a usable lesson for most competencies they search.
5. Operate in a way DepEd can endorse, so contributions can count toward teachers' professional work and strong lessons can flow into official channels.

### Non-goals for the MVP

- An AI tutor or chatbot for learners. Learners consume finished lessons; they never prompt a model.
- A learning management system: no classes, grading, enrolment or student accounts.
- Paid content, teacher payouts, a marketplace, or any reliance on government funds.
- Full K–12 coverage. Grades 7–12, ALS-specific modules and higher education come later.
- Replacing the DepEd LR Portal. The platform is a feeder and a public front door, not a competitor.

### Success metrics (first 12 months after national launch)

| Metric | Target | Why it matters |
| --- | --- | --- |
| Published lessons | 5,000 | Enough depth to be useful in the focus slice |
| Competency coverage, K–6 literacy and numeracy | 80% of competencies with at least 2 published lessons | Parents find something for what their child is learning |
| Active contributing teachers | 2,000, from all 18 regions | Proves national reach, not one enthusiastic division |
| Active reviewers | 400 | Review capacity keeps pace with submissions |
| Median submission-to-decision time | 7 days or less | Contributors stay motivated |
| First-pass approval rate | 50–75% | Below means AI drafts are poor or guidance unclear; above may mean review is too lax |
| Lessons used (views, downloads, prints) | 1 million | Demand from learners and families |
| Share of use offline or printed | 30% or more | Proves reach beyond connected learners |
| Confirmed content incidents (factual error or unsafe content found after publishing) | Under 0.5% of lessons; each resolved within 72 hours | Trust is the product |

Targets are starting assumptions to be recalibrated after the pilot (see Rollout).

## Users and personas

The MVP serves two sides: a supply side of verified educators who create and vet lessons, and a demand side who use lessons without accounts or AI.

| Persona | Who they are | Needs from the MVP | Account |
| --- | --- | --- | --- |
| Contributor teacher | Licensed teacher from a public or private school, or retired, often already using Copilot, Khanmigo or ChatGPT for lesson prep | Turn an AI draft into a finished lesson quickly; get credit; for public school teachers, stay within DepEd and civil service rules | Verified educator |
| Reviewer | Experienced or retired teacher, master teacher or subject specialist from public or private schools; may be nominated by a school, division or partner | A clear rubric, a manageable queue in their subject and grade band, recognition for review work | Verified educator with reviewer role |
| Learner | Child or youth studying on their own, often on a shared basic Android phone or from a printout | Short, clear lessons in a language they understand, at their level, that load on weak data | None |
| Parent or guardian | Helping a child at home, possibly with limited schooling themselves | Find the lesson for what the child is studying this week; simple guidance on how to use it | None |
| Community facilitator | ALS learning facilitator, barangay learning hub volunteer, NGO or church tutor | Bulk download and print a set of lessons for a group; use offline | Optional, for saved sets |
| Programme partner | DepEd division or regional LR coordinator, NGO, LGU education office | See what is published for their area; nominate reviewers; promote lessons into official channels | Partner account |
| Platform moderator | Small central team running the platform | Handle reports, takedowns, contributor verification and reviewer quality | Staff |

Primary persona for MVP design decisions: the parent or facilitator on a basic phone with prepaid data. When a trade-off arises between contributor convenience and that user's access, access wins.

## Scope

The MVP is national in reach but narrow in content: Kinder to Grade 6, foundational literacy (English, Filipino) and numeracy (Mathematics), in English, Filipino and up to three pilot regional languages chosen with partners.

| Capability | MVP | Phase 2 | Later |
| --- | --- | --- | --- |
| Educator verification | Manual plus partner-vouched | Automated licence checks where available | Integration with DepEd identity, if offered |
| AI-assisted authoring | Guided lesson builder with AI drafting, rewriting and level-checking | Translation assist into more languages; worksheet and quiz generation | Audio narration, image generation with safeguards |
| Bring-your-own draft | Paste or upload a draft made in any AI tool | Structured import from common lesson-plan templates | — |
| Review | Single peer review with rubric; moderator spot checks | Two-reviewer review for flagged subjects; reviewer calibration | Division-endorsed review counted as official LR QA |
| Directory | Browse and search by grade, subject, competency, language | Learning paths across several lessons; collections by partners | Personalised suggestions without accounts |
| Access formats | Lightweight web page, PDF printable, offline download pack | SMS or chat-app delivery of lesson links and summaries | Offline server packs for schools, partner apps |
| Feedback | Report a problem; simple "this helped" signal | Teacher comments and remix | Usage insights for partners |
| Grades and subjects | K–6 literacy and numeracy | Science, Araling Panlipunan, GMRC, Grades 7–10 | Senior high, ALS curriculum, TVL |

Out of scope for all phases unless explicitly revisited: learner accounts, learner data collection, AI chat for learners, payment flows.

## Functional requirements

Requirements are grouped by journey. Priority: P0 = launch blocker, P1 = needed within the pilot, P2 = nice to have.

### A. Contributor onboarding and verification

| ID | Requirement | Priority |
| --- | --- | --- |
| A1 | A teacher signs up with a personal email or mobile number. Official DepEd email is not required and must not be required. | P0 |
| A2 | Verification captures PRC licence number, teaching status (public school, private school or retired), current or last school, and region; a moderator or a partner coordinator approves it. Unverified users cannot submit. | P0 |
| A3 | Contributor accepts contribution terms: the lesson is their own work, carries the platform's open licence, contains no learner names, photos or work, and does not reproduce copyrighted material. | P0 |
| A4 | Profile shows name, region, subjects, published lessons and reviews completed. Contributors may choose to display a pen name publicly; verified identity is kept internally. | P1 |
| A5 | Contributor can download a record of their published lessons and reviews for professional development portfolios. | P1 |

### B. AI-assisted lesson authoring

| ID | Requirement | Priority |
| --- | --- | --- |
| B1 | Guided lesson builder with a fixed structure: learning competency, objective, prior knowledge, explanation, worked examples, practice, self-check with answer key, and a short note for the parent or facilitator. | P0 |
| B2 | Teacher first selects grade, subject, language and competency from the official list; every AI action is grounded in that selection. | P0 |
| B3 | AI can draft any section, rewrite for a lower reading level, shorten, suggest examples using Philippine contexts, and generate practice items with answers. Every AI output is a suggestion the teacher must accept or edit. | P0 |
| B4 | Teacher can instead paste or upload a draft made in any outside tool (Copilot, Khanmigo, ChatGPT, GuroHub, Canva) and map it into the structure. | P0 |
| B5 | Automated pre-checks before submission: readability against grade band, missing sections, answer key present, possible personal data, possible copyrighted text, unsafe content. Failing checks block submission with clear fixes. | P0 |
| B6 | The system records which sections were AI-drafted, AI-edited or written by hand, and shows an AI-assistance label on the published lesson. | P0 |
| B7 | Preview exactly as a learner sees it on a small phone screen and as a printed page. | P1 |
| B8 | Save drafts; resume later; work in short sessions on a phone. | P1 |

### C. Review and publishing

| ID | Requirement | Priority |
| --- | --- | --- |
| C1 | Each submission is routed to a reviewer matched on subject, grade band and language, never from the contributor's own school. | P0 |
| C2 | Reviewers score a fixed rubric: factual accuracy, competency alignment, age appropriateness, language quality, cultural sensitivity, safety. Any fail on accuracy or safety blocks publication. | P0 |
| C3 | Outcomes: approve, request changes (with inline comments), or reject (with reason). Contributor can revise and resubmit up to three times. | P0 |
| C4 | Review queue with a target decision time of 7 days; overdue items reassign automatically. | P1 |
| C5 | Moderators spot-check a random 10% of approved lessons and all lessons with reports. | P1 |
| C6 | Published lessons show contributor, reviewer, date reviewed, licence and AI-assistance label. | P0 |
| C7 | Reviewer quality tracking: approvals later overturned by reports reduce reviewer standing. | P2 |

### D. Public directory and discovery

| ID | Requirement | Priority |
| --- | --- | --- |
| D1 | No login to browse, read, download or print any published lesson. | P0 |
| D2 | Browse by grade, then subject, then quarter and competency, mirroring how teachers and parents already think about the curriculum. | P0 |
| D3 | Simple search in English, Filipino and pilot languages, tolerant of misspellings and common terms parents use. | P0 |
| D4 | Filter by language and by format (read online, printable, offline pack). | P0 |
| D5 | Each lesson page states the age or grade it suits, estimated time, and what the learner needs (paper, pencil, nothing else). | P0 |
| D6 | Facilitators can build and download a set of lessons as one printable bundle or offline pack. | P1 |
| D7 | Learners and parents can report a problem on any lesson in two taps, without an account. | P0 |
| D8 | Lightweight "this helped" signal per lesson, used for ranking alongside review scores. | P1 |

### E. Access for learners without AI or connectivity

| ID | Requirement | Priority |
| --- | --- | --- |
| E1 | Lesson pages load and are usable on a low-end Android phone over a 2G/3G connection. | P0 |
| E2 | Every lesson has a print-ready version formatted for A4 and short bond paper, black and white. | P0 |
| E3 | Downloadable offline packs per grade and subject that work without a connection once saved. | P0 |
| E4 | Content is compatible with at least one widely used offline learning platform already deployed in Philippine schools and community centres, so partners can load packs onto local servers. | P1 |
| E5 | Partners such as telcos can zero-rate lesson pages; the product must not depend on resources that would break zero-rating. | P2 |

### F. Moderation and administration

| ID | Requirement | Priority |
| --- | --- | --- |
| F1 | Report triage queue with severity levels; unsafe or seriously wrong content can be unpublished within one hour of confirmation. | P0 |
| F2 | Takedown process for copyright or rights claims, with contributor notification and appeal. | P0 |
| F3 | Partner dashboard: lessons published, coverage gaps by competency, contributors and reviewers in their area. | P1 |
| F4 | Coverage gap view used to run targeted writing drives ("Grade 3 Filipino, Quarter 2 has 4 competencies with no lessons"). | P1 |

## Content standards

Every published lesson must meet these standards; the authoring pre-checks enforce what can be automated and the review rubric covers the rest.

- **Curriculum alignment.** Each lesson maps to exactly one primary learning competency from the current official DepEd curriculum for its grade and subject, using the official competency code and wording. The competency list is maintained centrally and updated when DepEd revises it; lessons tagged to retired competencies are flagged for re-tagging.
- **Age and level fit.** Lessons declare a grade and an age range. Reading level, sentence length, vocabulary and number ranges must fit that grade. Content must be suitable for the youngest age in the range.
- **Structure.** Fixed lesson structure (B1) so a learner or parent always knows where they are. Target length: 10–30 minutes of study.
- **Language.** Lessons are written in one language. English, Filipino and pilot regional languages are supported; machine translation is allowed as a draft only and must be reviewed by a fluent reviewer.
- **Philippine context.** Examples use Philippine names, places, money (pesos), foods and daily life. Avoid stereotypes by region, ethnicity, religion, gender or income.
- **Self-sufficiency.** A learner must be able to complete the lesson with no AI, no internet link-outs and no materials beyond paper and pencil, unless the lesson states otherwise up front.
- **Accuracy.** Facts, worked examples and answer keys are checked by the reviewer. AI-generated facts are treated as unverified until the reviewer confirms them.
- **AI disclosure.** Every lesson carries a visible label: "Written by a teacher", "Teacher-written with AI assistance" or "AI-drafted, teacher-edited and reviewed".
- **No personal data.** No names, photos, voices or work of real learners. No contact details of contributors in lesson content.
- **Licensing.** All lessons are published under one open licence that permits free sharing, printing and adaptation for non-commercial use with attribution. Recommended default: CC BY-NC-SA 4.0, final choice per legal review (see Open questions).
- **Third-party material.** Only public-domain material, openly licensed material with attribution, or the contributor's own work. Reusing DepEd self-learning modules is permitted for non-commercial use with attribution, subject to legal confirmation.

## Legal, policy and safeguarding requirements

The platform is designed so that public school, private school and retired teachers can all contribute, with public school teachers staying within civil service and DepEd rules, and so that no learner data is ever collected. All items below need confirmation by Philippine counsel before launch.

| Area | Source | Product requirement |
| --- | --- | --- |
| Government works | [RA 8293](https://chanrobles.com/legal7copyright.htm), Section 176: no copyright in works made as part of official duties; profit-making use needs prior agency approval | Platform is free and non-commercial. No paid tiers, ads on lesson pages or resale of content in the MVP. |
| Outside activity of public employees | RA 6713, Code of Conduct and Ethical Standards | Contributors are unpaid. Recognition is non-monetary (certificates, portfolio records). Any future payment model requires legal review first. RA 6713 binds serving public school teachers; private and retired teachers follow the same unpaid model. |
| DepEd conduct and social media rules | DepEd Order 49, s. 2022 | Sign-up never requires a DepEd email. Contribution terms prohibit learner images, names or classroom recordings and content that disparages DepEd. |
| Contribution during class time | DepEd Order 8, s. 2023 | Guidance for public school contributors states contributions are made outside instructional hours unless a partner division authorises them as official work. |
| Data privacy | Data Privacy Act of 2012 (RA 10173) | No accounts or tracking for learners. Contributor data limited to verification needs, stored securely, with a named data protection officer, privacy notice and breach procedure. Usage analytics aggregated and non-identifying. |
| Child safety | Platform policy | No learner-to-anyone messaging, no comments from the public, no learner profiles. Automated plus human screening for unsafe content before publishing. |
| AI use in education | DepEd guidance on responsible AI use (Project AGAP.AI) | Human review on every lesson, visible AI labels, teacher remains accountable author. Align terms with DepEd's AI guidelines once published in final form. |
| Copyright of third-party material | RA 8293 | Pre-submission similarity check; takedown and appeal process (F2). |

Recommended: seek a no-cost memorandum of agreement with DepEd (central office or pilot divisions) that recognises contributions and reviews, confirms reuse terms for DepEd materials, and sets a path for approved lessons to enter the LR Portal.

Private school teachers: some private schools' intellectual property policies claim ownership of teaching materials their staff create. Contribution terms ask private school teachers to confirm they hold the right to publish, for example because the lesson was made outside their employment duties.

## Non-functional requirements

| Area | Requirement |
| --- | --- |
| Performance on weak networks | A lesson page is usable within 5 seconds on a 3G connection and a low-end Android phone; total page weight under 300 KB excluding optional images. |
| Device support | Works on low-end Android phones from the last six years, on shared devices, and on desktop computers in schools and internet cafes. No app install required. |
| Availability | 99.5% monthly for public lesson pages; authoring and review can tolerate planned maintenance windows outside 7:00–21:00 Philippine time. |
| Scale | Supports national-scale traffic spikes at school-year start and exam periods; target 50,000 concurrent readers without degradation. |
| Accessibility | Meets WCAG 2.2 AA for lesson pages: readable fonts, contrast, screen-reader support, no content that relies on colour alone. |
| Localisation | Interface available in English and Filipino at launch; pilot regional languages for lesson content. |
| Security | Verified-educator and reviewer accounts protected by second-factor sign-in; role-based permissions; full audit log of publish, unpublish and verification actions. |
| Privacy | No third-party advertising or tracking scripts on public pages. Learner use measured only in aggregate. |
| AI governance | AI features run behind a policy layer that blocks unsafe output and logs prompts and outputs for authoring sessions (contributors only), retained for a defined period for quality and incident review. Provider choice can change without affecting content. |
| Content durability | Published lessons have stable permanent links and versioning; edits create a new reviewed version while old links still resolve. |
| Portability | All published content exportable in open formats so DepEd or partners can host or mirror it. |
| Cost to the user | Zero cost to read, download or print. Designed to be zero-rated by telcos. |

## National rollout plan and partnerships

Rollout runs in four gated phases over roughly 16 months: build review capacity and legal footing first, prove the loop in three regions, then open nationally once review speed and content quality hold.

&#91;embedded content: rollout roadmap · 4 phases, 3 gates\]

No phase starts on the calendar alone; each gate's criteria must be met, and the pilot regions should differ (one urban, one rural, one island or remote area) so the access requirements are tested where they matter.

### Partners by role

| Partner type | Role in rollout | Phase |
| --- | --- | --- |
| DepEd central office and pilot divisions | MOA, review standards, reviewer nominations, recognition of contributions, LR Portal pathway | Foundations onward |
| Teacher organisations and teacher education institutions | Recruit contributors and reviewers; host writing drives | Pilot onward |
| ALS facilitators, barangay learning hubs, NGOs | Distribute printed sets and offline packs; feedback from learners | Pilot onward |
| LGU education offices | Local promotion and access to community hubs; no funding requested | Pilot onward |
| Telcos | Zero-rated access to lesson pages | National launch |
| Existing edtech partners of DepEd (for example Khan Academy Philippines) | Cross-linking; avoid duplicating content they already cover | National launch |

### Governance and funding

The platform is owned and operated by an independent Philippine non-profit and takes no government funds, budgets or procurement.

- **Legal form.** A non-stock, non-profit corporation registered with the SEC (to confirm with counsel), with a board that includes practising and retired teachers.
- **Funding sources.** Foundation and development grants, private-sector CSR partners, individual donations, and in-kind support such as hosting and AI usage credits.
- **Volunteers.** Engineers, designers, translators and reviewers contribute time; reviewers and contributors receive recognition, not pay.
- **Editorial independence.** Funders and partners have no say over lesson content. No sponsor branding or advertising inside lessons; supporters are acknowledged on an About page only.
- **Transparency.** Publish an annual report of income, spending, lessons published and usage.
- **Sustainability.** No single funder above 40% of annual budget after the pilot, so one withdrawal cannot end the service.

## Risks, assumptions and open questions

### Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Review becomes the bottleneck | Submissions pile up, contributors churn | Recruit reviewers before contributors in each region; recognition for reviewers; auto-reassign overdue items; cap open submissions per contributor |
| Low-quality or wrong AI content gets published | Loss of trust, possible DepEd objection | Mandatory human review, accuracy as a blocking criterion, spot checks, fast takedown, reviewer standing |
| DepEd sees the platform as a competitor or a policy risk | No endorsement; teachers hesitate to contribute | Position as a feeder to the LR Portal; seek an MOA early; invite DepEd into the review standard |
| Teachers fear breaching conduct rules | Low contribution | Clear contributor guidance grounded in counsel's opinion; non-commercial model; no DepEd email needed |
| Demand side never finds the platform | Lessons exist but go unused | Distribute through barangay hubs, ALS facilitators, parent groups on Facebook and Messenger, telco partners and printouts |
| Teacher motivation fades after launch | Coverage stalls | Writing drives against coverage gaps, certificates, portfolio records, division recognition |
| Curriculum changes | Lessons drift out of alignment | Central competency list with versioning; automatic re-tag flags |
| Content in regional languages is thin or uneven | Inequity between regions | Pilot languages chosen with partners who supply fluent reviewers |

### Assumptions

- Enough teachers already use AI for lesson preparation that a structured place to publish is welcome.
- Experienced teachers will review for recognition rather than pay, at least through the pilot.
- Printed and offline use will be a large share of learner use outside cities.
- A non-commercial, open-licence model keeps contribution compatible with civil service rules.

### Open questions

- [ ] Which licence: CC BY-NC-SA 4.0 or CC BY 4.0? CC BY maximises reuse, including by DepEd and commercial publishers.
- [ ] Can DepEd self-learning modules be republished and adapted by a non-government platform, and on what terms?
- [ ] Can reviews and contributions count toward teacher promotion or professional development points, and who certifies them?
- [ ] Which three regional languages for the pilot, and which partners supply reviewers?
- [ ] Which legal form and registration does the non-profit take, and who sits on its founding board?
- [ ] Should the platform's own code be open-sourced so other civic tech groups can reuse it?
- [ ] Which grants, CSR partners or in-kind AI credits cover AI usage costs as contributor volume grows?
