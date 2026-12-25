# OpenAcademy

Free lessons for Filipino children, by grade. Anyone can read or print them without an account. Teachers ask to join, a person approves them, and they draft lessons from a fixed plan.

## Run it

Needs Node 22.23 or newer.

```sh
npm install
PUBLIC_DEMO=1 npm run dev   # http://localhost:4321, teacher area on sample data
```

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
| People who write and review, one YAML file each | `src/content/contributors/`, rules in `src/contributors/format.ts` |
| Practice exams, one YAML file each. Every lesson must have one, named after the lesson, with [a bank of easy and hard questions](#write-the-question-bank) for each concept | `src/content/exams/`, rules in `src/exams/format.ts` |
| Lesson pictures, drawn from one line of text | `src/lessons/pictures.ts` |
| Search: how words are matched, the window, and what can be found | `src/search/`. The lists are built to `/search.json`, `/fil/search.json` and `/ceb/search.json` |
| Reading aloud | `src/lessons/listen.ts` |
| Lesson videos, played from YouTube | `src/components/LessonVideo.astro`, `src/lessons/video.ts`. Uploads: `scripts/video.mjs` |
| Counting lessons and exams, and the pass mark | `src/usage/`, `src/api/`, tables in `migrations/` |
| What reviewers check, and the AI check of new lessons | `src/review/`, `scripts/check-lessons.mjs`, `.github/workflows/lesson-check.yml` |
| Teacher area | `src/teachers/`, and its server side in `src/api/teachers.ts` and `src/api/auth.ts` |
| Hosting and security settings | `wrangler.jsonc`, `public/_headers` |
| Who may read and write what | `src/api/teachers.ts`. `firestore.rules` is from before, and goes once the numbers page has moved |
| Design system and product documents | `docs/` |

Public pages are plain HTML built by Astro. They load no framework and nothing from other sites, except YouTube's player after someone taps a [lesson video](#add-a-video-to-a-lesson).

The site runs on Cloudflare as plain files. Our only code on the server is `src/api/`, which answers `/api/` addresses and keeps the totals and teachers' logins in a D1 database, Cloudflare's SQL database. If it fails, pages still open. The settings are in `wrangler.jsonc` and `public/_headers`.

The teacher area isn't open yet, and says so. Asking to join, approving, joining with a code, logging in with a link that we email, logging out, saving drafts, sending them for review and returning them work on Cloudflare. The numbers page doesn't yet: see Phase 3 of [the plan](docs/CLOUDFLARE-MIGRATION.md). The area stays closed until the owner adds two secrets: see [Open the teacher area](#open-the-teacher-area). A finished lesson is a file in this repository.

## Put the site online

Do this once. The public pages and the totals fit Cloudflare's free plan.

1. Create an account at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up) and confirm your email.
2. Go to **Storage & databases > D1** and create a database named `openacademy`, with **Asia-Pacific** as its location. The location can't be changed later.
3. Go to **Workers & Pages > Create application > GitHub**, and allow Cloudflare to read this repository only.
4. Choose the repository, and set:

   | Setting | Value |
   | --- | --- |
   | Name | `openacademy`, the same as in `wrangler.jsonc` |
   | Production branch | `main` |
   | Build command | `npm test && npm run test:site` |
   | Deploy command | `npx wrangler d1 migrations apply openacademy --remote && npx wrangler deploy` |

5. Choose **Save and Deploy**. The first try stops at the database, because the key that Cloudflare made for these builds can't change databases. Go to **My Profile > API Tokens**, edit that token and add the permission **Account > D1 > Edit**. Then run the build again.
6. The site opens at an address that ends in `workers.dev`. Anyone with the address can open it.
7. On a phone, open an address that doesn't exist, go through a lesson step by step and finish an exam. Then check [the numbers](#lesson-and-exam-numbers).
8. When you have a domain, add it to the same Cloudflare account. Then open the Worker and add it under **Settings > Domains & Routes**.

After that, each merge to `main` updates the database's tables and puts the site online if the tests pass. A site built from another branch has no database, so it counts nothing. Leave Cloudflare Web Analytics off, because the site promises no tracking tools. Leave the Worker's logs off too, because they hold visitors' internet addresses.

To put the site online from a computer instead, run `npx wrangler login` once, then `npm run deploy`.

## Undo a release

If a merge to `main` breaks the live site, bring back the previous version first and look for the cause after.

1. In the Cloudflare dashboard, open the `openacademy` Worker, then **Deployments**. Open the menu beside the previous version and choose **Rollback**. From a computer that has run `npx wrangler login`, `npm run undo` does the same.
2. On GitHub, open the pull request that broke the site, choose **Revert**, and merge the new pull request. Until then `main` still holds the fault, and the next merge puts it back online.

If the pull request added a file to `migrations/`, keep that file when you revert. It has already run on the live database, and the **Undo** check fails without it.

- To go back further than one version, choose an older one in the dashboard. `npm run undo` always picks the version that was live before the current one, so running it twice brings the fault back.

**The database is not undone.** The old version runs with the new tables, and every total stays, including those counted since the release. That works only if the old code can use the new tables, so on every pull request the **Undo** check runs the last release's own tests against them. It covers one step back.

To remove or rename something in the database, take two releases: first stop using it, then remove it. A new column needs a default value or must allow `NULL`.

Restoring an earlier copy of the database is a separate, last step, for when a release has damaged the totals themselves. It overwrites the live database, so everything counted since that moment is lost. Cloudflare keeps the last 7 days on the free plan:

```sh
npx wrangler d1 time-travel info openacademy      # note this bookmark first: it undoes the restore
npx wrangler d1 time-travel restore openacademy --timestamp=2027-01-15T08:00:00+08:00
```

A restore also takes the tables back. Roll the site back first, to a version from before that moment.

## Open the teacher area

Don't do this yet. The [privacy notice](#privacy-notice) must be ready first.

People log in with a link that we email them, so there are no passwords. [Resend](https://resend.com) delivers the emails. Its free plan sends 100 a day.

1. In Resend, add your domain under **Domains**, and copy the records it shows into the domain's DNS settings. Leave click and open tracking off, because tracking sends each login link through Resend's own address. Wait until it says **Verified**.
2. In `wrangler.jsonc`, change `EMAIL_FROM` to an address at that domain, and merge it. With Resend's test address, emails reach only the owner of the Resend account.
3. In Resend, create an API key with **Sending access** to that domain only.
4. In a copy of this repository, run `npx wrangler login` once. Then run `npx wrangler secret put RESEND_API_KEY` and paste the key. Keep it out of this repository, chat and email.
5. Make yourself an approver: `npm run accounts -- approver you@example.com "Your Name"`. It prints a private login link.
6. Run `openssl rand -base64 32 | npx wrangler secret put BETTER_AUTH_SECRET`. The teacher area opens at once. Nobody needs to know this secret, so don't save it anywhere.
7. Open the link from step 5 within an hour. Then log out, and ask for a link at `/teachers/#login` to check that emails arrive.

Cloudflare's free plan allows 10 ms of computing time for each request. Check under the Worker's **Metrics** that logins stay below it, because nobody has measured them there yet.

To close the area again, run `npx wrangler secret delete BETTER_AUTH_SECRET`. Accounts stay in the database. A new secret logs everyone out.

To try it on your computer, put `BETTER_AUTH_SECRET=` and any 32 characters in a file named `.dev.vars`, then:

```sh
npm run build
npx wrangler d1 migrations apply openacademy --local
npm run accounts -- approver you@example.com "Your Name" --local --site http://localhost:8787
npx wrangler dev
```

Without a Resend key, nothing is emailed from your computer. Login links show in the window that runs `wrangler dev`.

## Run it day to day

This works once teacher accounts are live. Until then, try it on sample data.

Nobody can create an account until you approve them.

1. A teacher asks for an invitation on the site.
2. You log in at `/teachers/#login` as the approver. Check who they are, then choose **Approve** or **Decline**. Requests are deleted after 90 days.
3. **Email the code** opens a ready message in your own mail app. The site itself emails only login links.
4. The teacher creates an account with that code. It works once, for 30 days, and only with the email you approved.

The same page pauses a teacher who shouldn't write any more. A paused teacher can't open or change drafts.

Drafts save as the teacher types, and open on any device they log in on. A page left open on another device can't write over newer work: it asks the teacher to reload. Once sent for review, a lesson is locked until you return it.

To log in, a teacher types their email at `/teachers/#login` and opens the link we send. It works once, for 15 minutes. If our emails don't reach someone, run `npm run accounts -- login-link <email>` and send them the link it prints. That one works for one hour.

If someone asks you to close their account or delete their request, check that the message really comes from them. Then run `npm run accounts -- close <email>`. It shows what we keep about them, and deletes it only when you add `--yes`. The privacy notice gives you 30 days to do it. An invitation you sent from your own mailbox stays there until you delete it.

Nothing a teacher writes appears on the site by itself. These commands read lessons sent for review from the live database. Run `npx wrangler login` once first:

| To | Run |
| --- | --- |
| See lessons sent for review | `npm run admin -- drafts` |
| Read one | `npm run admin -- read <lesson>` |
| Send a lesson back for changes | `npm run admin -- return <lesson> <email> "<what to fix>"` |
| Bring a lesson into the site | `npm run admin -- collect <lesson> <contributor>` |

The teacher sees the note of a returned lesson in the editor, but the site doesn't email them, so let them know. Add the teacher's email to `read` and `collect` if two teachers sent the same lesson.

`collect` saves the lesson and, beside it in `src/content/exams/`, a blank exam. Before you commit them:

1. Read the lesson. Check that it has a topic in `src/curriculum/catalogue.ts`, and [enough examples](#write-enough-examples).
2. Fill in every `""` in the exam. The notes at the top of the file say how. Name whoever writes the questions as its `author`.
3. Run `npm test`. It lists what is still blank, and fails for any lesson without an exam. The site can't be built until the exam is complete.

### Write the next lessons

The goal is a lesson and an exam for every DepEd competency. `npm run next-lessons` shows what to write next, one per subject, and how many competencies each subject has left. `npm run next-lessons -- 2` shows two per subject. Lessons already in the plan come first, then the grade with the fewest lessons.

A competency counts as covered once it has one lesson. Some are broad and need more than one, so check the long ones again at the end.

### Add a video to a lesson

A lesson can have one video, shown at the top of its explanation. It lives on YouTube, not in this repository.

```sh
npm run video -- show which-has-more                            # the title and description it would get
npm run video -- watermark ~/Movies/which-has-more.mp4        # saves which-has-more-watermark.mp4 beside it
npm run video -- upload which-has-more ~/Movies/which-has-more-watermark.mp4
```

This uploads the video as unlisted and made for kids, and adds its id to the lesson's file. Then open a pull request with that change. YouTube allows 100 uploads a day.

**Give it a thumbnail**, or YouTube picks a frame of the video:

```sh
npm run video -- thumbnail which-has-more scripts/thumbnail/which-has-more.html   # saves which-has-more-thumbnail.png
npm run video -- use-thumbnail which-has-more which-has-more-thumbnail.png
```

The first command adds the title, the grade and Mulat, in the look for that age: yellow for Grades 1 and 2, green for 3 and 4, dark blue for 5 and 6. You draw only the picture, as a small HTML file. `scripts/thumbnail/` has an example for each look, and the colors are in `look.css`. YouTube may first ask you to [verify your phone number](https://www.youtube.com/verify).

**Set it up once**, on your own computer:

1. In [Google Cloud](https://console.cloud.google.com/projectcreate), create a project, such as "OpenAcademy videos".
2. Open the [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) and choose **Enable**.
3. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview) and choose **Get started**. Give the app a name and your email, and choose **External**.
4. Under **Audience**, choose **Publish app**. While the app is in testing, Google ends your sign-in after 7 days.
5. Under **Clients**, create a client of the type **Desktop app** and download its JSON file.
6. Run `npm run video -- login ~/Downloads/<that file>`. Pick the account and then the OpenAcademy channel. Google warns that it hasn't verified the app, which is your own: choose **Advanced** and go on. Tick both boxes: one to upload, one to see which channel you picked.

Videos go only to the channel whose id is `channelId` in `src/lessons/video-upload.ts`. If you're signed in to another one, the command stops before it uploads anything. Run `npm run video -- login` again and pick the right channel.

The sign-in is saved in `~/.config/openacademy/youtube.json`. It can upload videos and look at that YouTube account, but not change or delete anything. Keep that file and the JSON file out of this repository, chat and email. To take the permission back, remove the app from your [Google account](https://myaccount.google.com/connections).

**To upload by hand instead**, choose **Yes, it's made for kids** under **Audience**, and leave **Allow embedding** on. **Unlisted** plays on the site, but **Private** doesn't. Then add the 11 characters that name the video to the top of the lesson's file, in quotes: `https://youtu.be/AbCdEfGh123` becomes `youtube: "AbCdEfGh123"`.

The AI check can't watch videos, so a person must. The lesson has to work without the video too, because some children have little data or a school that blocks YouTube.

### Write enough examples

Every lesson has at least five worked examples, and `npm test` checks it. Give each one its own heading inside `## Worked examples`, numbered in order: `### Example 1`, or `### Halimbawa 1` in a Filipino lesson.

- Go from simple to harder. End with a mistake to find, where it suits the lesson.
- Use names, places and things that children in the Philippines know.
- Don't reuse the numbers, pictures or questions of the lesson's own practice or exam, because the example would give the answer away.

### Write the question bank

An exam tests one lesson, whose competency is in the catalogue. Each concept in it is one skill from that lesson. Every concept has at least five easy and five hard questions, marked with `level`, and `npm test` checks it. Each try draws one of each level from every concept at random, and prefers questions the child has seen least.

- **Easy**: one step, straight from the lesson.
- **Hard**: more steps, bigger numbers, a new situation, or two ideas that are easy to mix up. Stay inside the lesson's competency.
- Follow the wording of the questions already there. For most mathematics and word exams, `tests/work-out-answers.ts` then works the answer out by itself and catches a wrong key.
- To add questions, put them after the others in their concept. Don't reword one that children have answered unless it is wrong, because its totals start again.

### Word things positively

On pages for pupils and parents, say what is there or what comes next, not what is missing: "Ready for a teacher's review", not "No teacher has checked it yet". Never hide a fact to sound positive. A page must still say that AI drafted it and that a teacher's review is still to come. Safety warnings, privacy and legal facts keep their exact meaning.

### Review a lesson and its exam

Every reviewer uses the same one-page checklist, at `/review-checklist/` (`src/pages/review-checklist.astro`). Choose a teacher who knows the grade, subject and language, and who isn't the writer or from the writer's school.

The reviewer gives the lesson and the exam a result each:

| Result | What you do |
| --- | --- |
| Approve | Add the reviewer, as shown below |
| Send back | Get the changes made. Ask the reviewer to look again if they want to |
| Stop: accuracy or safety fails | Never approve it until it's fixed and the reviewer has checked it again. If it was already approved, set it back to `status: pending` |

A lesson or exam says "ready for a teacher's review" until its own file names at least one reviewer:

```yaml
review:
  status: approved
  reviewers:
    - id: their-public-name
      date: 2027-01-15
```

Everyone on the list is shown on the lesson with the date. The writer can't be on it.

### The AI check

When a pull request adds or changes a lesson or exam, four AI agents read it before you do. Other pull requests are left alone, also when all they change in a lesson is the link to its video.

1. One works out every exam question without seeing the key. The script compares its answers with the key.
2. One checks accuracy and safety.
3. One checks competency, age fit, language and cultural sensitivity.
4. The approver looks again at everything the others say must be fixed, and drops what is mistaken.

The first three can't see each other's answers, and none of them sees how the lesson was written. The first runs on Claude Sonnet and the others on Claude Opus. To run them all on one model, set `LESSON_CHECK_MODEL`. They use the points in `src/review/checklist.ts`, the same ones that teachers see.

The result is a review on the pull request. **Approved** means that nothing must be fixed. **Changes requested** lists each problem with its place and a suggestion. If the pull request also changes files that aren't lesson work, it gets a comment and no approval. A new push is checked again, and only changed lessons are read again. A person still merges.

It is not a teacher's review. AI can miss a mistake, most of all in Filipino, so lessons keep saying "ready for a teacher's review", and no AI may be added to a lesson's `reviewers`.

To turn it on, once:

1. On a computer with Claude Code, run `claude setup-token` and copy the token. The check then uses that person's Claude plan and its limits, not a paid API key.
2. On GitHub, open **Settings > Secrets and variables > Actions > New repository secret**. Name it `CLAUDE_CODE_OAUTH_TOKEN` and paste the token. Keep it out of this repository, chat and email.
3. Open **Settings > Actions > General**, turn on **Allow GitHub Actions to create and approve pull requests**, and save. If it is greyed out, turn it on in the organization's settings first.

Without the token, the check says so and stops. It can't check pull requests from other people's copies of the repository, because GitHub gives those no secrets.

To check lessons on your computer before you open a pull request, run `npm run check:lessons`. Name a lesson to check it even if it hasn't changed: `npm run check:lessons -- grade-1/mathematics/count-to-100`. Where Claude Code isn't signed in, add `--by-hand`. It writes each prompt to a file, for you to give to an agent that hasn't seen the lesson. Run it again after each round, until it prints the result.

### Lesson and exam numbers

Counting starts when the site goes online. To see the numbers, run `npx wrangler login` once, then `npm run numbers`. A lesson or exam that nobody has used isn't listed. The approver's **Lesson and exam numbers** page will show them once teacher accounts are live. The preview shows made-up numbers and counts nothing.

Each lesson has a total for started and finished, and each exam for not passed, passed and perfect. There is no record of a visitor or of one try, and none may be added: `/what-we-count/` promises that to families, so change that page, its translations, the exam pages' own words, `src/usage/` and `src/api/` together.

- The numbers count tries, not children.
- The pass mark is `passMark` in `src/usage/format.ts`. A new mark applies to new tries only.
- Anyone can add to the totals, because children don't log in. The server refuses everything else, but can't stop someone sending made-up tries again and again. Those writes use up Cloudflare's free daily allowance. Counting then stops until the next day, and pages still open.
- If a total looks wrong, correct it in the Cloudflare dashboard, in the tables `lesson_counts` and `exam_counts` of the `openacademy` database.

### Do the lessons help?

Bring your copy of `main` up to date, then run `npm run results`. For a file, run `npm run --silent results > results.md`. The report shows, for each exam:

- average marks on a first try, by how much of the lesson was read on that device first
- points gained on a later try, by how much of the lesson was read since the last one
- the hardest questions, the wrong choice picked most, and questions that look faulty
- marks before and after you change the wording of the lesson or exam, because each wording ("edition") is kept apart.

Read it with care:

- It compares children who chose to read with children who didn't. Later tries are the fairer sign.
- "Finished" means step by step. Someone who read the full page counts as "opened", because the site can't tell if they reached the end.
- "Not opened" means not on that device. A child may have read the lesson in class or on another phone, and children who share a device look like one.
- A difference shows only from 30 tries on each side, and "no clear difference" means that it could be luck. With many exams, a few will still look clear by chance.
- "Practise more" rounds and exams with no answers aren't kept.
- A finished exam writes about 10 rows, and Cloudflare's free plan allows 100,000 a day, so about 10,000 finished exams a day are free.

The tables are `exam_results` and `answer_results`, explained in `migrations/0002_exam_results.sql`.

### Privacy notice

`/privacy/` (`src/pages/privacy.astro`) tells teachers what is kept, why, for how long and who can see it. It's a draft until a Philippine lawyer has checked it.

- Before teacher accounts open, put the person responsible in `dataContact` in `src/config/site.ts`, build what [the plan](docs/CLOUDFLARE-MIGRATION.md) lists under "What the privacy notice promises", and take the draft note off the page.
- Change the page whenever the site keeps something new. A new field on the request or profile form fails `npm run check` until the page names it.

### Contributors

Writers and reviewers each have one file in `src/content/contributors/`, such as `their-public-name.yaml`:

```yaml
name: Their Public Name
```

Ask each person which name they want shown. It can be a pen name. If it is, name the file after the pen name too, because the file name is part of their page's address, and keep the real name out of commit messages. The file holds nothing else, so emails, licence numbers and schools stay private.

Lessons and exams refer to people by file name, without `.yaml`. Each person's page at `/contributors/` then lists what they wrote and reviewed. Someone with no published work yet isn't listed.

**Mulat** (`mulat.yaml`, `ai: true`) is the tarsier that stands for the AI. Anything the AI drafts has `author: mulat` and `aiUse: drafted`, and its page then says that Mulat is an AI helper and whether a teacher has checked the work. Mulat can't be listed as a reviewer. The pictures are `public/mulat.svg` and `public/mulat-face.svg`.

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

## Check it

```sh
npm run check        # types
npm test             # lessons, exams, pictures, reading aloud, search, counting
npm run test:rules   # access rules, on a local copy of Firestore (needs Java 25)
npm run test:site    # page weight, no outside requests, how Cloudflare serves the pages, the totals and teachers' logins
npm run test:undo    # the last release still works if this one is undone
npm run build:preview   # a clickable copy on sample data, in dist-preview/
```

GitHub runs the first five on every pull request and on `main` (`.github/workflows/checks.yml`). To add a check, add a line to the list there. **All checks** passes only when every one does.
