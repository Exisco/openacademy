# OpenAcademy initial version: epics and stories

Status as of 23 December 2026. The [working copy](https://claude.ai/artifact/Ey8yjK7H9D2YesVZA1JAcU) holds the latest status and opens only for people it is shared with.

The initial version has 41 stories in 8 epics. OpenAcademy will run on Cloudflare from the start, so work on hosting (1.4) can begin.

## What the initial version is

OpenAcademy is live on its own web address. Families read or print teacher-reviewed lessons for Grades 1 to 6 without an account. Approved teachers write lessons there, and people check each lesson by hand before it is published.

This is smaller than the pilot in the [product requirements](OpenLessonLibraryPH.md). The last section lists what is left out.

| Epic | What it delivers | Already built | Open stories | Earlier epics it draws on |
| --- | --- | --- | --- | --- |
| 1. Put the site online | A public address that updates safely | The site builds and passes its tests, but is not hosted | 5 | EP01, EP10 |
| 2. Reading for families | Lessons anyone can use on a phone or on paper | Landing, grade and subject pages, step by step with Listen, exams, printing | 5 | EP09, EP10, EP13 |
| 3. Curriculum plan | Lessons tied to DepEd's competencies | 55 planned lessons in 6 subjects | 2 | EP02 |
| 4. Launch lessons | A reviewed first set for every grade | 31 AI-drafted lessons, each with a practice exam, none reviewed | 5 | EP04 |
| 5. Teacher accounts | Only approved people can join | Requests, approval, single-use codes and login, on sample data | 6 | EP01, EP03 |
| 6. Writing and reviewing | A path from draft to published lesson | Editor, autosave, child's preview, basic checks, reviewer credits | 6 | EP05, EP07, EP08 |
| 7. Trust and legal | Clear licence, privacy and removal rules | AI labels, no tracking, a page on what is counted | 7 | EP11, EP14 |
| 8. Trial and launch | Proof that it works with real people | Nothing yet | 4 | EP15 |

The earlier epics are a set of 15 written before this plan. They are not in this repository. They cover the whole pilot and stay useful for later phases.

"Already built" describes the [main branch](https://github.com/Exisco/openacademy) on 23 December 2026, after pull request 6.

## Decisions that hold up the most work

**Decided on 23 December 2026:** Ian chose Cloudflare from the start, following the [merged plan](CLOUDFLARE-MIGRATION.md). It costs at least $5 a month once teacher accounts are on.

Still open:

- [ ] **Unreviewed lessons (story 6.6).** Recommended: the public site shows only reviewed lessons, and the preview keeps the rest. The catch is that launch waits for reviewers.
- [ ] **Licence (story 7.1).** The product requirements suggest CC BY-NC-SA 4.0, which allows free sharing but no commercial use. CC BY 4.0 allows wider reuse. A lawyer should confirm the choice. The code repository is public and has no licence either.

## Stories by epic

Each row is one ticket. "Ready" means that work can start today. "Needs Ian" means that Ian's decision or action comes first.

### 1. Put the site online

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 1.1 | As the owner, I choose where the site is hosted, so nothing is set up twice. | The choice is written in [`docs/PRODUCT.md`](PRODUCT.md). | Done |  |
| 1.2 | As a developer, I see on every pull request whether the checks pass. | GitHub runs the type, lesson, access-rule and page-weight checks on each pull request. A failing check blocks the merge. | Needs Ian | Merge of [pull request 8](https://github.com/Exisco/openacademy/pull/8), then a rule that requires it |
| 1.3 | As the owner, I hold the hosting account and the web address myself. | Both are in the owner's name, and a developer has been invited. | Needs Ian |  |
| 1.4 | As a parent, I can open the public pages at a web address. | A lesson, an exam and a missing page all work, with the same security settings as today. | Ready | Only going live waits on 1.3 |
| 1.5 | As a developer, I publish by merging to main. | Main goes live after its checks pass, and one step brings back the previous version. | Waiting | 1.2, 1.3, 1.4 |
| 1.6 | As a parent with a basic Android phone, I can use a lesson on a weak signal. | On a real phone and a 3G connection, a lesson can be read and tapped within 5 seconds. Step by step, Listen and an exam also work. | Waiting | 1.4 |

### 2. Reading for families

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 2.1 | As a parent, I can report a problem with a lesson in two taps. | The report asks for a reason, not a name or an account. An approver sees it beside the lesson, and floods of reports are limited. | Waiting | 5.1, 5.2 |
| 2.2 | As a parent who prefers Filipino, I can switch the site's menus and pages to Filipino. | Every public page has the switch, and the device remembers the choice. A Filipino speaker's corrections are part of 4.4. | Ready |  |
| 2.3 | As a facilitator, I can see how I may share a lesson. | Lessons, exams and their printed pages show the licence. | Waiting | 7.1 |
| 2.4 | As a reader with a disability, I can use every public page. | The landing, grade, lesson and exam pages meet WCAG 2.2 AA, the accessibility standard, by keyboard, screen reader and contrast. Problems found are fixed. | Needs Ian | Merge of [pull request 10](https://github.com/Exisco/openacademy/pull/10), then a try with a real screen reader |
| 2.5 | As a facilitator, I can print clean pages in black and white. | One lesson per grade and one exam print on A4 and short bond paper with no picture cut in half. Answers start on their own page. | Ready |  |

### 3. Curriculum plan

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 3.1 | As a teacher, I can trust the competency shown on a lesson. | Every competency in the plan has been compared with DepEd's own PDF, and differences are corrected in the lessons. | Waiting | DepEd's website, which was down when last tried |
| 3.2 | As a teacher, I can choose from the full list for my grade. | Grades 1 to 6 are mapped for all the site's DepEd subjects, with the school term where the source shows it. | Waiting | 3.1 |

### 4. Launch lessons

The proposed launch set is 45 lessons: the 31 on main, 6 in pull request 7, and 8 new ones. The new ones give every subject at least one lesson in each grade where the plan has it.

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 4.1 | As a Grade 1 or 2 learner, I meet science ideas in my other subjects. | [Pull request 7](https://github.com/Exisco/openacademy/pull/7), with six lessons and their exams, is merged. | Needs Ian | Merge of [pull request 7](https://github.com/Exisco/openacademy/pull/7) |
| 4.2 | As a learner in Grades 2 to 6, I have a Filipino lesson for my grade. | Five lessons are drafted from the plan, one per grade, each with an exam of at least 6 questions per concept. | Needs Ian | Merge of [pull request 9](https://github.com/Exisco/openacademy/pull/9) |
| 4.3 | As a learner in Grade 3, 4 or 6, I have an English lesson for my grade. | Three lessons are drafted from the plan, each with an exam of at least 6 questions per concept. | Needs Ian | Merge of [pull request 12](https://github.com/Exisco/openacademy/pull/12) |
| 4.4 | As a Filipino-speaking family, we read natural Filipino. | A fluent speaker has corrected the Filipino lessons, exams, topic names, menus and AI notice. | Waiting | 2.2, 4.1, 4.2, 6.2 |
| 4.5 | As a parent, I know that a teacher checked each lesson and exam. | Each launch lesson and exam names at least one reviewer and a date. The Grade 6 bullying lesson is reviewed first. | Waiting | 3.1, 4.1 to 4.4, 6.1, 6.2 |

### 5. Teacher accounts

These stories assume Cloudflare. The screens exist and work on sample data, so most of the work is behind them.

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 5.1 | As the owner, I see real totals of lessons and exams used. | The database exists, and a finished exam adds 1 to one total. No record of a visitor is kept. | Waiting | 1.4 |
| 5.2 | As a teacher, I can log in with an emailed link, and log out. | Both work with real accounts, and a paused teacher can't change anything. | Waiting | 5.1 |
| 5.3 | As an approver, I decide who joins. | Request, approval, code and sign-up work with real accounts. Used, expired and someone else's codes are refused. Every join rule tested today has a passing test. | Waiting | 5.2 |
| 5.4 | As the owner, I am protected from floods of fake requests and password guessing. | Repeated requests, codes and logins from one source are slowed, and the tests prove it. | Waiting | 5.2, 5.3 |
| 5.5 | As Ian, I am the first approver. | Ian logs in on the live site and sees the approval list. The site itself can't create an approver. | Waiting | 1.4, 5.3 |
| 5.6 | As an approver, I know what to check before I approve someone. | A short written checklist exists. It says whether to ask for a teaching licence number and school, which the form doesn't ask for today. | Needs Ian |  |

### 6. Writing and reviewing

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 6.1 | As a reviewer, I judge every lesson and its exam by the same checklist. | One page covers accuracy, competency, age fit, language, cultural sensitivity and safety. A fail on accuracy or safety stops the lesson. | Needs Ian | Merge of [pull request 11](https://github.com/Exisco/openacademy/pull/11) |
| 6.2 | As the owner, I have reviewers before writers. | At least two teachers have agreed to review, and one of them is fluent in Filipino. | Needs Ian |  |
| 6.3 | As a teacher, my draft is saved to my real account, and I can send it for review. | A draft started on one device opens on another. A sent draft is locked, and nobody else can read or change it except the reviewing team. | Waiting | 5.2 |
| 6.4 | As a teacher, I can read what to fix when a lesson comes back. | The commands that list, collect and return lessons work on the real database. Returning a lesson needs a note, which the teacher sees in the editor. | Waiting | 6.3 |
| 6.5 | As a learner, every lesson has a practice exam. | The checks fail if a published lesson has no exam. Collecting a teacher's lesson creates a starter exam file to fill in. | Ready |  |
| 6.6 | As a parent, I see only lessons that a teacher has checked. | The public site leaves out lessons and exams with no reviewer, and the preview still shows them. | Needs Ian |  |

### 7. Trust and legal

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 7.1 | As the owner, I choose the licence for the lessons and for the code. | Both choices are written in [`docs/PRODUCT.md`](PRODUCT.md), and the repository has a licence file. | Needs Ian |  |
| 7.2 | As a teacher, I know what I agree to when I contribute. | A terms page covers own work, the licence, no learner data, unpaid work outside class hours, and private-school permission. Sign-up links to it. | Waiting | 7.1 |
| 7.3 | As a teacher, I know what is kept about me. | A privacy notice draft lists each detail kept, the reason, how long and who can see it. The request and sign-up forms link to it. | Ready |  |
| 7.4 | As a parent or rights holder, I can get a harmful or copied lesson removed. | A page explains how to ask. Removing a lesson takes one step, and its old link says that it was removed. The steps have been timed at under an hour. | Waiting | 1.5, 7.5 |
| 7.5 | As a visitor, I can reach a person. | The site shows a contact address that Ian controls, and the privacy notice names the person responsible for data. | Needs Ian |  |
| 7.6 | As the owner, I launch on sound legal ground. | A Philippine lawyer has confirmed the licence, terms, privacy notice and removal steps. | Waiting | 7.1 to 7.5 |
| 7.7 | As a visitor, I read a mission that is truly ours. | Ian has approved or corrected the draft mission and vision on the About page. | Needs Ian |  |

### 8. Trial and launch

| No. | Story | Done when | Status | Waits on |
| --- | --- | --- | --- | --- |
| 8.1 | As a teacher, I can go from request to published lesson. | One real teacher has done it on the live site, and the blocking problems are fixed. | Waiting | Epics 5 and 6 |
| 8.2 | As a child, I can finish a lesson with little help. | Five families have tried a lesson on their own phone or on paper, and the blocking problems are fixed. | Waiting | 1.4 |
| 8.3 | As a teacher, I can ask to join from the landing page. | The live form reaches the approval list, and the first group of teachers has been invited. | Waiting | 5.5, 7.6, 8.1 |
| 8.4 | As the owner, I launch when everything is ready. | Every story above is done, data has been restored from a backup once, and someone is named to answer problem reports. | Waiting | All others |

## Order of work

1. **Now, side by side:** 1.4, 2.2, 2.5, 6.5 and 7.3. Stories 1.2, 2.4, 4.1, 4.2, 4.3 and 6.1 are written and wait to be merged.
2. **Also now, for Ian:** 1.3, 5.6, 6.2, 6.6, 7.1, 7.5 and 7.7. The Cloudflare account and web address (1.3) and reviewers (6.2) free up the most work.
3. **After the public pages work on Cloudflare (1.4):** 1.5 and 1.6 for the public site, and 5.1 to 5.5 then 6.3 and 6.4 for teachers. The two tracks can run side by side.
4. **Last:** the lawyer's check, the trial with a teacher and families, then launch.

The slowest parts are likely to be the ones that need other people: reviewing 45 lessons and their exams, and the legal check. Starting to look for reviewers early matters more than any code.

## Left out of the initial version

The product requirements mark most of these as needed for the pilot. They are left out here on purpose, for the reason given.

| Left out | Why it can wait |
| --- | --- |
| Search and filters | With about 45 lessons, families can browse by grade and subject. |
| Offline packs to download | Printing covers offline use at first. |
| AI help inside the editor, and importing a draft | Teachers can use their own AI tool and paste each part. |
| Automatic checks for copied text | Reviewers check this by hand at this size. An AI check reads for age fit and safety before they do. |
| Automatic reviewer matching and scoring screens | A few reviewers can work from the checklist in 6.1. |
| Two-step login | Few accounts exist, and nothing a teacher writes is published by itself. |
| Sign-up by mobile number | Email is enough for an invited first group. |
| Regional languages and Kindergarten | Each needs its own reviewers. The starter lessons begin at Grade 1. |
| Partner accounts and dashboards | There are no partners yet. |
| A test with 50,000 readers at once | The first audience is small. |
