# Mulat

Free lessons for Filipino children, by grade. Anyone can read or print them without an account. Teachers review them on GitHub.

## Run it

Needs Node 22.23 or newer.

```sh
npm install
PUBLIC_DEMO=1 npm run dev   # http://localhost:4321, teacher area on sample data
```

You need no accounts or keys to run the site, change it, write lessons or run the [checks](#check-it).

> [!NOTE]
> Putting the live site online, uploading videos and reading live numbers need the maintainers' own accounts, so they don't work in a fork. Those steps are in [Maintain the live site](docs/MAINTAINING.md), with what to change to run a copy of your own.

### Try the teacher area

`PUBLIC_DEMO=1 npm run dev` shows it on sample data. To try it with a real login and a database on your computer, put `BETTER_AUTH_SECRET=` and any 32 characters in a file named `.dev.vars`, then:

```sh
npm run build
npx wrangler d1 migrations apply openacademy --local
npm run accounts -- approver you@example.com "Your Name" --local --site http://localhost:8787
npx wrangler dev
```

Without a Resend key, nothing is emailed from your computer. Login links show in the window that runs `wrangler dev`.

To see lessons sent for review there, run `npm run admin -- drafts --local`.

## How it fits together

| Part | Where |
| --- | --- |
| Product name | `src/config/site.ts` |
| Site language: English, and Filipino under `/fil/` | `src/config/language.ts`, `public/language.js` |
| Grades, and the font, size and wording for each | `src/curriculum/levels.ts`, styles in `src/styles/global.css` |
| Subjects, lessons and DepEd competencies teachers can choose | `src/curriculum/catalogue.ts` |
| Every DepEd competency we have mapped, one JSON file per grade, and which one each lesson teaches | `src/curriculum/competencies/`, `src/curriculum/competencies.ts` |
| Science ideas inside Grade 1 and 2 lessons, before Science is a subject | `scienceIdeas` in `src/curriculum/catalogue.ts` |
| Topics on the Subjects pages | `src/curriculum/topics.ts` |
| Published lessons, one Markdown file each | `src/content/lessons/` |
| Kindergarten: the plan, what a picture book's file holds, and the player | `src/kindergarten/`, books in `src/content/kindergarten/`, recordings in `public/voice/` |
| Games: the engine, the drawings, the sounds, and what a game's file holds | `src/games/`, games in `src/content/games/`, recordings in `src/content/game-voices/` |
| People who write and review, one YAML file each | `src/content/contributors/`, rules in `src/contributors/format.ts` |
| Practice exams, one YAML file each. Every lesson must have one, named after the lesson, with [a bank of easy and hard questions](#write-the-question-bank) for each concept | `src/content/exams/`, rules in `src/exams/format.ts` |
| Lesson pictures, drawn from one line of text | `src/lessons/pictures.ts` |
| Search: how words are matched, the window, and what can be found | `src/search/`. The lists are built to `/search.json`, `/fil/search.json` and `/ceb/search.json` |
| Reading aloud | `src/lessons/listen.ts` |
| Lesson videos, played from YouTube | `src/components/LessonVideo.astro`, `src/lessons/video.ts`, `src/lessons/player.ts`. Uploads: `scripts/video.mjs` |
| Videos for teachers, played from YouTube or our own site | `src/components/TeacherVideo.astro`, `public/videos/`, `src/api/video.ts` |
| Counting lessons and exams, the pass mark, and what parents and teachers say about a lesson and on `/rate-mulat/` | `src/usage/`, `src/api/`, tables in `migrations/` |
| Forms for reviews and reports, and the links that fill them in | `.github/ISSUE_TEMPLATE/`, `src/review/issues.ts` |
| Confirmed teachers, and how their approval puts their name on a lesson | `src/review/reviewers.yaml`, `src/review/approvals.ts`, `scripts/approvals.mjs`, `.github/workflows/approvals.yml` |
| Lessons that teachers write with their own AI: the page, the message for the AI, the standard document and its checks | `src/pages/submit-lesson/`, `src/submit/`, `scripts/submissions.mjs` |
| Corrections that teachers ask for: which ones the AI may draft, and what it may change | `src/review/corrections.ts`, `scripts/reviews.mjs` |
| What reviewers check, and the AI check of new lessons | `src/review/`, `scripts/check-lessons.mjs`, `scripts/check-lessons-apart.mjs`, `.github/workflows/lesson-check.yml` |
| The AI review of code, and what may merge by itself | `REVIEW.md`, `src/review/code-review.ts`, `scripts/review-code.mjs`, `.github/workflows/code-review.yml`, `.github/workflows/merge.yml` |
| The AI check that a maintainer starts for a pull request from a fork | `src/review/outside.ts`, `scripts/check-outside.mjs`, `.github/workflows/outside-check.yml` |
| Teacher area | `src/teachers/`, and its server side in `src/api/teachers.ts` and `src/api/auth.ts` |
| Installing the site as an app: its name and icons, and the banner that offers it | `src/pages/manifest.webmanifest.ts`, `src/components/InstallBanner.astro`, `src/components/install.ts` |
| New lessons by email for parents: the form, the emails, the list in Resend and the weekly run | `src/pages/new-lessons.astro`, `src/newsletter/`, `src/api/new-lessons.ts`, `scripts/newsletter.mjs`, `.github/workflows/newsletter.yml` |
| Who answers for people's details, and the postal address in emails | `src/config/contact.ts` |
| Hosting and security settings | `wrangler.jsonc`, `public/_headers` |
| Who may read and write what | `src/api/teachers.ts`, tested in `tests/site/teachers.test.ts`. For the totals: `src/api/count.ts`, `src/api/exam.ts`, `src/api/lesson-ratings.ts` and `src/api/ratings.ts`, tested in `tests/site/count.test.ts` |
| Design system and product documents | `docs/` |
| How to make a game, and the rules every game follows | `docs/GAMES.md` |
| Ideas for learning games | `docs/GAME-IDEAS.md` |
| Running the live site, for maintainers | `docs/MAINTAINING.md` |

Public pages are plain HTML built by Astro. They load no framework and nothing from other sites, except YouTube's player after someone taps a [video](#add-a-video-to-a-lesson).

The site runs on Cloudflare as plain files. Our only code on the server is `src/api/`, which answers `/api/` addresses and keeps the totals and teachers' logins in a D1 database, Cloudflare's SQL database. It also sends the videos in `public/videos/` in pieces, because iPhones don't play them otherwise. If it fails, pages still open. The settings are in `wrangler.jsonc` and `public/_headers`.

The teacher area is closed, and nothing on the site links to it. Teachers review lessons on GitHub instead, and `/teachers/` says so. Its code is kept: asking to join, approving, joining with a code, logging in with a link that we email, logging out, saving drafts, sending them for review and returning them work on Cloudflare. The numbers page doesn't yet: see Phase 3 of [the plan](docs/CLOUDFLARE-MIGRATION.md). To open it, see [Open the teacher area](docs/MAINTAINING.md#open-the-teacher-area). A finished lesson is a file in this repository.

## Write lessons

New lessons and exams follow [five teaching principles](docs/TEACHING-PRINCIPLES.md): do less but properly, play and touch first, join subjects with one theme, check often and gently, and read for pleasure.

### Write the next lessons

The goal is a lesson and an exam for every DepEd competency. `npm run next-lessons` shows what to write next, one per subject and one for Kindergarten, and how many competencies each subject has left. `npm run next-lessons -- 2` shows two per subject. Lessons already in the plan come first. Either way, the grade with the fewest lessons goes first.

A competency counts as covered once it has one lesson. Some are broad and need more than one, so check the long ones again at the end.

### Lessons from teachers

At `/submit-lesson/` a teacher chooses a competency that has no lesson yet, and copies a message for the AI assistant they already use. The message starts a conversation about their class. It ends in one standard document, which they paste into [a form on GitHub](.github/ISSUE_TEMPLATE/4-lesson.yml). They need a GitHub account, and nothing on our side: no login, and no database.

**The document** is Markdown with a few details on top. It holds the lesson, with the same parts as our own files, and its exam:

```markdown
---
openacademy: 1
lesson: g3-math-t1-12
title: Round to the nearest ten
minutes: 20
materials: Paper and pencil
---

## Objective
...
## Practice exam

### Skill 1: Round up or down

#### Question 1 (easy)

What is 47, rounded to the nearest ten?

- [ ] 40
- [x] 50
- [ ] 60

Why: 47 is 3 away from 50 and 7 away from 40.
```

A picture is one line, such as `[picture: count mango 5]`, because a code block inside the document would break the one it is copied from. `lesson` is the competency's id, or the lesson's own if it is already planned.

`src/submit/document.ts` reads it, checks it by the rules that our own lessons follow, and turns it into the two files. The number after `openacademy` is the version of the format. Raise it when an older document can't be read any more. When a rule for lessons or exams changes, change the message in `src/submit/prompt.ts` too. `npm test` turns every lesson we have into a document and back, and checks that the message's own example can be read.

What happens to a lesson after it arrives is in [Lessons that teachers send](docs/MAINTAINING.md#lessons-that-teachers-send). Reading and Literature isn't offered, because its stories need drawings that we make here.

### Reading and Literature

This subject is ours, not DepEd's. It adds story books and poems to the DepEd subjects, in the order that [England's national curriculum](https://www.gov.uk/government/publications/national-curriculum-in-england-english-programmes-of-study) uses: letter sounds, then reading aloud smoothly, then longer stories. Each lesson says that it is our own topic. The whole plan is in `src/curriculum/catalogue.ts`, 10 lessons a grade, and `npm run next-lessons` shows the next one.

Use a new story, a retelling in new words, or a text whose copyright has ended in the Philippines, which is 50 years after the year its author died. An old folk tale is free to retell, but a modern book's wording of it isn't. In the note for adults, say where the story comes from.

**The screen is the book.** A child may have no other book, so the whole story goes inside the lesson, page by page, and `npm test` checks it. Put the title in bold on its own line, then a `book` block. A line of three dashes starts a new page. The first line of each page is its picture, and the rest is what the child reads:

````
```book
night: child 25
Si Omi.
---
night: child-scared 25, bear-shadow 70
"Oso! Oso!"
```
````

`src/lessons/scenes.ts` lists the places and characters, and says how to place them. Add a drawing there when a story needs a new one, with its name in English and Filipino. Each page gets its number and a Listen button by itself, and the lesson page gets a button that prints only the story. Don't send a child to a page number in the exam, because the book isn't on that screen.

A tiny book for letter sounds uses only the sounds that its aim and the lessons before it name. Lessons to listen to, in Grade 1, are read aloud by an adult or the Listen button, so their questions are about the story and not about reading English.

For a long work, such as a novel, retell a scene of one or two pages that makes sense without the rest. `src/curriculum/full-books.ts` holds the links to the full books, and the lesson page shows them to parents and teachers.

### Kindergarten

A Kindergarten lesson is a picture book that a grown-up and a child go through together, in English and Filipino. There is nothing the child has to read, and there are no marks and no exam. `src/kindergarten/plan.ts` lists the 40 books and the DepEd goals each one teaches. A book is written once it has a file in `src/content/kindergarten/`, named by its id. `where-is-miso.yaml` is a good one to copy. `src/kindergarten/format.ts` has the rules.

A book has about 12 screens:

1. `cover`: the title, and what the grown-up should have ready.
2. `look`: one picture and one or two short sentences. Put stars around the word that the lesson is about: `Miso is *in* the box.`
3. `play`: a game away from the screen, with things from any home. Half the lesson is play.
4. `tap`: two or three pictures, and the child finds one. `right` is its place, counted from 0. Every picture says what it shows, so a different tap teaches something too. Only one may fit the question. Without `ask`, the child hears what the right one shows.
5. `say`: the child answers aloud, and `then` is one good answer.
6. `done`: something to do next.

`signs` says what the grown-up can look for. `tip` is what they can say or do on that screen. Pictures come from `src/lessons/scenes.ts`, as in [Reading and Literature](#reading-and-literature).

Every English line has a recording, because a device's own voice differs from one to the next. [Record the new lines](docs/MAINTAINING.md#record-the-kindergarten-voice) after you change any words, or `npm test` fails. Filipino is read by the device if it has a Filipino voice. If not, the grown-up reads it aloud.

### Make a game

A game is a skill that a child practises on the screen beside a grown-up, and then does for real at home. [Make a game](docs/GAMES.md) has the rules that every game follows, and what a game's file holds.

### Add a video to a lesson

A lesson can have one video, shown at the top of its explanation. In a mathematics lesson it comes after `### 1. Do it`, so that children try real things before they watch. It lives on YouTube, not in this repository. Only maintainers can [upload to the OpenAcademy channel](docs/MAINTAINING.md#upload-a-lesson-video).

To add one from a channel of your own, upload it on YouTube. Choose **Yes, it's made for kids** under **Audience**, and leave **Allow embedding** on. **Unlisted** plays on the site, but **Private** doesn't. Then add the 11 characters that name the video to the top of the lesson's file, in quotes: `https://youtu.be/AbCdEfGh123` becomes `youtube: "AbCdEfGh123"`.

The AI check can't watch videos, so a person must. The lesson has to work without the video too, because some children have little data or a school that blocks YouTube.

### Write enough examples

Every lesson has at least five worked examples, and `npm test` checks it. Give each one its own heading inside `## Worked examples`, numbered in order: `### Example 1`, or `### Halimbawa 1` in a Filipino lesson. Step by step shows one example at a time, so each must make sense without seeing the one before it.

- Go from simple to harder. End with a mistake to find, where it suits the lesson.
- Use names, places and things that children in the Philippines know.
- Don't reuse the numbers, pictures or questions of the lesson's own practice or exam, because the example would give the answer away.
- Where it fits, a new lesson may include one small [idea for the future](#add-an-idea-for-the-future), such as AI.

### Add an idea for the future

A new lesson may include one small idea about where the world is going, such as AI, robots, data or staying safe online. Add one only where it grows out of the lesson. Many lessons need none. `fact-or-opinion` (Grade 5 English) is the example to follow: children learn to ask "How could I check this?", and one short paragraph and one worked example ask it about an AI helper's answer.

- **Build on the lesson.** The idea uses the skill that the lesson already teaches. If the lesson would need a new skill to explain it, leave it out.
- **Keep it small.** One short paragraph and one worked example at most. The lesson stays as long and as easy as before, and still teaches its whole competency.
- **Fit the grade.** Use words for that grade, and explain a new word in the same sentence. Come back to the same ideas each year, a little deeper:

| Grades | Ideas that fit |
| --- | --- |
| 1 and 2 | Machines follow steps that people give them. A robot has parts that sense, as we have eyes and ears |
| 3 and 4 | Steps in the right order make a program. Sensors measure, and people decide what a machine does with it |
| 5 and 6 | An AI helper can be useful and can be wrong, so we check it. Machines learn from examples. Some information stays private |

- **Keep it out of the marks.** Every question in `concepts` tests the competency. The idea may have one `bonus` question at the top of the exam file, with `ask`, `choices`, `answer` and `why`.
- **Keep it safe and free.** A child needs no device, internet or AI app. If a family tries an AI helper, the note for adults says that the adult uses it.
- **Stay true.** Say what machines can do today, without promises or fear. Name no product.

Leave published lessons as they are.

### Write a mathematics lesson

Every mathematics lesson goes from real things to a drawing to numbers. DepEd's [mathematics guide](https://www.deped.gov.ph/wp-content/uploads/MATATAG-Mathematics-CG-Grades1-4-and-7.pdf) recommends the same order. Start each step in `## Explanation` with its own heading, and `npm test` checks them:

| Heading | What the child does |
| --- | --- |
| `### 1. Do it` | Moves, folds or measures something the family already has, such as bottle caps, sticks or paper |
| `### 2. Draw it` | Draws the same story: a row of boxes or a bar, or the shape, clock or number line that the lesson is about |
| `### 3. Write it` | Writes it with numbers, signs or the right words |

- Tell one story through all three steps. The examples can then drop the real things bit by bit.
- Put the practice in the same order.
- End `## Self-check` with what to do next: go on if every answer is right, or go back to the real things or the drawing.
- In the note for adults, say that taking two days is fine, and to keep small things away from babies and toddlers.
- Draw a bar for a story problem wherever it fits: one box for each thing in Grade 1, whole bars from Grade 2, equal parts for multiplying and dividing in Grade 3, and fractions, decimals and ratio after that.

| Picture | Draws |
| --- | --- |
| `row 5 3` | A row of 5 shaded and 3 white boxes |
| `bar 18 ? = 52` | One bar with its parts, and the whole under it. Write `?` for the number to find |
| `compare Ana 45 Ben 28 = ?` | Two bars from the same starting line, and the difference |
| `shapes rhombus kite` | One shape, or several with letters. The names are in `src/lessons/pictures.ts` |
| `grid 10 6 A:1,1/3,1/1,4` | A grid 10 squares wide and 6 high, with a shape drawn by its corners, in order around it, counted from the left and from the bottom. A grid is from 4 by 4 to 14 by 12. It always has a shape A, and letters go up to E. `line:5,0/5,6` adds a dashed mirror line, and `dot:5,3` a turning point |
| `protractor 60` | A protractor on an angle that opens from the right, so the child reads the inner numbers. With `protractor 60 left`, it opens from the left and the child reads the outer ones |

Use our own stories and drawings, never those of a textbook, and name no method or brand on the page.

### Write the question bank

An exam tests one lesson, whose competency is in the catalogue. Each concept in it is one skill from that lesson. Every concept has at least five easy and five hard questions, marked with `level`, and `npm test` checks it. Each try draws one of each level from every concept at random, and prefers questions the child has seen least.

- **Easy**: one step, straight from the lesson.
- **Hard**: more steps, bigger numbers, a new situation, or two ideas that are easy to mix up. Stay inside the lesson's competency.
- Follow the wording of the questions already there. For most mathematics and word exams, `tests/work-out-answers.ts` then works the answer out by itself and catches a wrong key.
- To add questions, put them after the others in their concept. Don't reword one that children have answered unless it is wrong, because its totals start again.
- An exam may have one [`bonus` question](#add-an-idea-for-the-future) about an idea for the future. It comes after the marks and changes no marks or totals.

### Word things positively

On pages for pupils and parents, say what is there or what comes next, not what is missing: "Ready for a teacher's review", not "No teacher has checked it yet". Never hide a fact to sound positive. A page must still say that AI drafted it and that a teacher's review is still to come. Safety warnings, privacy and legal facts keep their exact meaning.

### Review a lesson and its exam

Every reviewer uses the same one-page checklist, at `/review-checklist/` (`src/pages/review-checklist.astro`). Choose a teacher who knows the grade, subject and language, and who isn't the writer or from the writer's school.

Teachers find lessons to review at `/review-lessons/`, an inbox that shows each lesson and its exam beside the checklist and the teacher's answers. `/help-review/` explains the steps to people who are new to GitHub. "Send my review" opens [a form](.github/ISSUE_TEMPLATE/2-review.yml) with the answers filled in, which becomes an issue here. Anyone may send a review or report a mistake, but only an approval from [a teacher we have confirmed](docs/MAINTAINING.md#handle-reviews-and-reports) counts. One is enough for now.

The reviewer gives the lesson and the exam a result each:

| Result | What you do |
| --- | --- |
| Approve | GitHub opens a pull request with the reviewer's name. Merge it |
| Send back | Get the changes made. Ask the reviewer to look again if they want to |
| Stop: accuracy or safety fails | Never approve it until it's fixed and the reviewer has checked it again. If it was already approved, set it back to `status: pending` |

A lesson or exam says "ready for a teacher's review" until its own file names at least one reviewer. If a teacher wrote it, it says "another teacher's review", because the writer's own approval doesn't count:

```yaml
review:
  status: approved
  reviewers:
    - id: their-public-name
      date: 2027-01-15
```

Everyone on the list is shown on the lesson with the date. The writer can't be on it.

### The AI check

When a pull request adds or changes a lesson or exam, four AI agents read it before you do. Other pull requests are left alone, also when all they change in a lesson is its reviewers or the link to its video.

1. One works out every exam question without seeing the key. The script compares its answers with the key.
2. One checks accuracy and safety.
3. One checks competency, age fit, language and cultural sensitivity.
4. The approver looks again at everything the others say must be fixed, and drops what is mistaken.

The first three can't see each other's answers, and none of them sees how the lesson was written. The first runs on Claude Sonnet and the others on Claude Opus. To run them all on one model, set `LESSON_CHECK_MODEL`. A Kindergarten lesson has no exam, so the first has nothing to do there. They use the points in `src/review/checklist.ts`, the same ones that teachers see.

The result is a review on the pull request. **Approved** means that nothing must be fixed. **Changes requested** lists each problem with its place and a suggestion. If the pull request also changes files that aren't lesson work, it gets a comment and no approval. Drawings and recordings count as such, because the AI can't see or hear them. So do `catalogue.ts`, `competencies.ts` and `topics.ts` in `src/curriculum/`, because they are code that the check itself runs, and `tests/work-out-answers.ts`, because no AI reads it. A new push is checked again, and only changed lessons are read again. A person still merges.

It is not a teacher's review. AI can miss a mistake, most of all in Filipino, so lessons keep saying "ready for a teacher's review", and no AI may be added to a lesson's `reviewers`.

The code of a pull request never runs beside the key to Claude. On GitHub, `scripts/check-lessons-apart.mjs` from `main` asks the questions, and the pull request's own copy of the check runs in a container without the key or a network. So lessons can still come with the drawings and plans that they need.

It doesn't start by itself for pull requests from forks, because GitHub gives those no secrets. A maintainer can [have AI read those too](docs/MAINTAINING.md#pull-requests-from-other-people), and can see there [how to turn the check on](docs/MAINTAINING.md#turn-on-the-ai-check).

To check lessons on your computer before you open a pull request, run `npm run check:lessons`. Name a lesson to check it even if it hasn't changed: `npm run check:lessons -- grade-1/mathematics/count-to-100`. Where Claude Code isn't signed in, add `--by-hand`. It writes each prompt to a file, for you to give to an agent that hasn't seen the lesson. Run it again after each round, until it prints the result.

## Change the site

### Contributors

Writers and reviewers each have one file in `src/content/contributors/`, such as `their-public-name.yaml`:

```yaml
name: Their Public Name
```

Ask each person which name they want shown. It can be a pen name. If it is, name the file after the pen name too, because the file name is part of their page's address, and keep the real name out of commit messages. Emails, licence numbers and schools stay private, so never add them.

A lesson or exam names only its writer and the teachers who approved it as it is now. Thank people for the rest in their own file:

```yaml
name: Their Public Name
helped:
  - lesson: count-to-100       # its id in src/curriculum/catalogue.ts
    part: exam                 # or lesson
    did: asked-for-changes     # or reported-a-mistake, or approved-earlier
    date: 2027-01-15           # when they sent it
    issue: 123                 # where, if it was on GitHub. The site doesn't show it
```

Anyone can be thanked for a correction, also someone we haven't confirmed as a teacher, but only if they gave a name to show. Maintainers can see [when to add an entry](docs/MAINTAINING.md#thank-people-for-corrections).

Lessons and exams refer to people by file name, without `.yaml`. Each person's page at `/contributors/` then lists what they wrote, reviewed and helped improve. Someone with no published work yet isn't listed.

**Mulat** (`mulat.yaml`, `ai: true`) is the tarsier that stands for the AI. Anything the AI drafts has `author: mulat` and `aiUse: drafted`, and its page then says that Mulat is an AI helper and whether a teacher has checked the work. Mulat drafts too much for one page, so its page lists the grades, and each grade has a page such as `/contributors/mulat/grade-1/`. Mulat can't be listed as a reviewer. The pictures are `public/mulat.svg` and `public/mulat-face.svg`.

The preview has made-up people at `/samples/contributors/`, from `src/contributors/samples.ts`. The real site never includes them.

### English, Filipino and Cebuano pages

Every file in `src/pages` is built once for each language: at its own address in English, under `/fil/` in Filipino and under `/ceb/` in Cebuano. The teacher area, the privacy notice, the preview's sample people and the "not found" page are the exceptions, listed in `src/config/language.ts`.

- Write a page's words in every language with `say({ en, fil, ceb })`, and wrap links to other pages in `to()`. Both come from `speak(Astro.url)`.
- Where a page is mostly text, a translation can be a file of its own in `src/pages/fil/` or `src/pages/ceb/`, as for `what-we-count.astro`.
- Translated names of subjects, terms and topic groups are in `src/curriculum/names.ts`.
- Lessons, exams and their titles keep the language they are taught in, which is English or Filipino.

`npm run test:site` fails if a translated page still has its English title or description, or links back to an English page. If a page isn't translated yet, add it to `englishOnly`.

To add a language, add it to `siteLanguages` in `src/curriculum/levels.ts`. `npm run check` then lists the words that are missing.

The language a reader picks is kept on their device only.

### What the site counts

Each lesson has a total for started and finished, and each exam for not passed, passed and perfect. There is no record of a visitor or of one try, and none may be added: `/what-we-count/` promises that to families, so change that page, its translations, the exam pages' own words, `src/usage/` and `src/api/` together.

An address that anyone can write to goes in the `actions` of `src/api/worker.ts`, which limits floods and long messages. Before it writes, it asks `isDayFull` in `src/api/limits.ts`, with the number of rows, so that all of them together can't use up the database for the day. The teacher area's public forms have a daily total of their own, in `isFormFlood`. When it is used up, their tries are no longer counted, but teachers can still log in. The parents' sign-up for emails has one too, and closes for the day when it is used up.

At the end of each lesson, a card asks parents if it helped their child and teachers if they would use it in class (`src/components/AskToRate.astro`). The button they press also tells us which of the two they are. Then a window over the lesson asks how likely they are to recommend Mulat, from 0 to 10, and offers sharing after a 9 or 10. It takes that question from `/rate-mulat/` once someone presses a button, so that lessons stay light. Each lesson has a total for each answer, and each score has one for each month, both for parents and for teachers. The questions are for adults, and say so. The card is large up to Grade 2, where a parent reads along, and smaller from Grade 3. "Not now" hides it on that device for a week, and a score for three months. Once someone answers about a lesson, that lesson doesn't ask on that device again, unless the page learns that the answer didn't arrive (`src/usage/asked.ts`).

The pass mark is `passMark` in `src/usage/format.ts`. A new mark applies to new tries only.

### Add an address to the API

New addresses under `/api/` are RESTful, like `POST /api/ratings`:

- The address names a thing, in the plural. It has no verb: `/api/ratings`, not `/api/rate` or `/api/ratings/send`.
- The HTTP method says the action: `GET` reads, `POST` adds, `PUT` or `PATCH` changes and `DELETE` removes. A method that the address doesn't have gets 405, or 404 under `/api/teachers/`.
- The status code says the result, such as 201 for added, 400 for a message we can't use, 401 or 403 for someone who may not, 404 for something that isn't there and 429 for too many tries.
- What is sent and answered is JSON, or nothing.
- What nobody may read has no `GET`. The totals have no public one, so the scores and exam results stay with us. Approvers will read the lesson and exam totals in the teacher area.

Addresses from before this rule keep their names: `/api/count`, `/api/exam` and those under `/api/teachers/`. Pages that people already have open still use them.

## Check it

```sh
npm run check        # types
npm test             # lessons, exams, pictures, reading aloud, search, counting
npm run test:site    # page weight, no outside requests, how Cloudflare serves the pages, the totals and teachers' logins
npm run test:browser # the built site in a real browser. Run `npm run build` first, and once `npx playwright install chromium`
npm run test:undo    # the last release still works if this one is undone
npm run build:preview   # a clickable copy on sample data, in dist-preview/
```

GitHub runs the first five on every pull request and on `main` (`.github/workflows/checks.yml`). To add a check, add a line to the list there. **All checks** passes only when every one does. Pull requests that change only lessons skip the browser.

### The code review

When a pull request changes more than lessons, AI reviews the code before you do. Lessons have [their own check](#the-ai-check).

1. **Review.** Claude Code's built-in [`/code-review`](https://code.claude.com/docs/en/code-review-local) reads the change, with our own rules from [`REVIEW.md`](REVIEW.md) on `main`. The first time, three reviewers search the whole pull request side by side, because one alone misses much. After a later push, one reviewer reads only what is new since the last review (three if that is more than 200 lines), and looks whether the problems that were left open are gone.
2. **Fix.** Another agent fixes everything they found in one go, except in `.github/`, which GitHub lets no workflow change. It also leaves a small problem alone if the fix needs a new feature, option, rule or promise. The report lists those under **Looked at and left as it is**, with any small problem in the fixes themselves, and they don't stop the merge. The checks run on the fixes. The fixes are then reviewed as well, up to three reviews in all, and pushed to the same branch. If the checks fail with the last fixes, the agent gets up to three tries to repair them, as long as there is time left to check and review them again, and otherwise they are thrown away. The pull request's packages and tests run in a container that doesn't get the key to Claude.
3. **Merge.** If nothing is left to fix and every check is green, the pull request merges by itself, **which also puts it online**. If a check fails and passes on a second run, start **Actions > Merge** by hand.

A new feature that someone can use on the site needs a test in `tests/browser/`. If it has none, the fixer writes one. If it still has none after the fixes, the pull request doesn't merge by itself.

These always wait for a person, even with nothing left to fix. The list is `personRules` in `src/review/code-review.ts`, and the AI can add a reason but not take one away:

- a pull request that someone other than `iyanski` opened
- logins, permissions, and what we keep or count about people
- the database
- keys, GitHub workflows, and how the site goes online
- a package that is new or changes version
- payments, prices, licences, and privacy or other legal words
- pictures, fonts and other files that the AI can't read
- more than 500 changed lines, or problems that are still there after the last review
- lessons, and anything that posts to YouTube or Facebook
- the code review itself

The result is a review on the pull request. **Approved** merges by itself. A comment means that it is ready for you to merge. **Changes requested** lists what is left, or says that the review didn't finish. To hold a pull request back, turn it into a draft. Drafts, pull requests from forks and those into another branch than `main` aren't reviewed, although **Code review** can be green on them. For a pull request from a fork, a maintainer can start [another check by hand](docs/MAINTAINING.md#pull-requests-from-other-people). If a pull request is moved to `main` later, also when GitHub does it because the other branch was merged and deleted, push to it or turn it into a draft and back to get its review.

## Share and reuse

Every lesson will always be free.

| What | Licence | In short |
| --- | --- | --- |
| Lessons and exams, in `src/content/lessons/` and `src/content/exams/`, with the pictures they show | [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), in [`LICENSE-LESSONS`](LICENSE-LESSONS) | Copy, print, translate and change them. Give credit, don't sell them, and share your version under the same licence |
| The code, and everything else that isn't listed below | [MIT](https://opensource.org/license/mit), in [`LICENSE`](LICENSE) | Use it for anything, also in something you sell. Keep the copyright notice |

To credit a lesson, give its title, its writer, the name of our site, its address and the licence, and say what you changed:

> "Which has more?" by Mulat (AI helper), on Mulat, https://mulat.ph/lessons/which-has-more/, CC BY-NC-SA 4.0. Translated into Ilocano.

If you send us a lesson or a change, you agree to share it under the same licences.

**Not covered**, because it isn't ours or names us:

- **DepEd's competencies**, in `src/curriculum/competencies/` and wherever a page quotes them. Philippine law gives government works no copyright, but using them for profit needs the agency's approval first ([RA 8293, section 176](https://chanrobles.com/legal7copyright.htm)).
- **Fonts**, in `src/assets/fonts/`: SIL Open Font License, with each font's licence beside it.
- **Icons**, in `src/components/icons.ts`: they follow [Lucide](https://lucide.dev), whose licence is in `src/components/LUCIDE-LICENSE.txt`.
- **Sounds and music of the games**, in `src/games/sounds/`, made with other people's recordings and instruments: [the README there](src/games/sounds/README.md) says where each is from, and its licence.
- **The ElevenLabs recordings of the games**, in `src/content/game-voices/elevenlabs/`: [its terms](https://elevenlabs.io/terms-of-use) say how they may be used.
- **Parts of the visual style** (the type scale, spacing grid and labels), adapted from the [BETTERGOV.PH National Design Guidelines](https://bettergov.ph/design/styles), which belong to their authors. The classroom look is our own.
- **[The Cloudflare plan](docs/CLOUDFLARE-MIGRATION.md)**, until the contributor who wrote most of it agrees.
- **Lesson videos** on YouTube.
- **The name Mulat, our logo, and the pictures of Mulat the tarsier.** You may show them unchanged to give credit, or where a lesson you share already has them. Don't use them in a way that suggests we made or approved your version. If you run your own copy of the site, use your own name, logo and helper.
