# Plan: move OpenAcademy from Firebase to Cloudflare

Status: Phases 1 and 2 are live. Of Phase 3, login by emailed link, logout (story 5.2), requests, approval and joining (story 5.3), limits on repeated requests (story 5.4), drafts (story 6.3) and returning lessons (story 6.4) are written and closed on the live site. Phase 5 is done in this repository: no Firebase code, settings or packages are left. The rest is plan only. Written 2026-12-23 against the Cloudflare documentation of that date.

## Result

One Cloudflare Worker serves the whole site. A Worker is code that runs on the Cloudflare network. Lessons and exams stay static HTML files. Teacher accounts, drafts and totals move to D1, the Cloudflare SQL database. Sign-up stays as it is today: an approved invitation and an email address. There are no passwords: the site emails a login link. The owner chose this on 2026-12-24.

```text
Browser
  |
  +-- lessons, exams, /teachers/  ->  Static Assets (no Worker code runs)
  |
  +-- /api/*                      ->  Worker  ->  D1
                                        |
                                        +-- Resend (login links)
```

## What replaces what

| Before | On Cloudflare |
| --- | --- |
| Firebase Hosting | Workers Static Assets |
| Headers in `firebase.json` | `public/_headers` for pages, Worker code for `/api/*` |
| Firebase Authentication with a password | Better Auth with emailed login links, with users and sessions in D1 |
| Firestore | D1 |
| `firestore.rules` | Permission checks in the Worker |
| Direct Firestore calls in `src/usage/count.ts` | `POST /api/count` |
| `firebase-admin` in `scripts/admin.mjs` | D1 queries through the Cloudflare CLI |
| `firebase deploy` | `wrangler deploy`, then Workers Builds from GitHub |

We use Workers and not Pages, because Cloudflare recommends Workers for new projects. We do not need KV, R2, Queues or Durable Objects.

## Decisions

### Keep the site static

The public pages do not need server rendering, so the Astro output stays static. Requests for static files are free and unlimited. If the Worker or D1 has a fault, a child can still read a lesson.

### Use Wrangler, not the `cf` CLI

Cloudflare now recommends its `cf` CLI, so we tried version 1.3.0 on 2026-12-23. For Astro, `cf init` adds the server adapter and a Worker that runs our code. Without the adapter, `cf build` stops because it finds no build output. Both go against "Keep the site static". Wrangler publishes the `dist` folder as it is, with one small file, `wrangler.jsonc`.

We kept Wrangler in Phase 2, because the Worker is one small file beside the static site. Look at `cf` again in Phase 3. `cf migrate` converts a Wrangler configuration.

### Keep the current sign-up

The steps do not change for teachers or approvers:

1. A person asks for an invitation with their name, email, type of work, and the grades or subjects they can help with.
2. An approver logs in at `/teachers/#login`, checks who the person is, and chooses "Approve" or "Decline".
3. The site makes a code of 10 characters. It works once, for 30 days, and only with the approved email.
4. The approver chooses "Email the code". A ready message opens in their own mail app, for example Gmail.
5. The person creates an account with the code, name, email, region, and type of teaching, and accepts the terms.
6. The teacher can write lessons. Without a valid code, there is no account.

Use the Better Auth library for login links and sessions. This is our choice, not a Cloudflare recommendation. Version 1.7.32 supports D1 directly. The version is fixed in `package.json`, and a test fails if an update needs other tables.

Without passwords there is no slow hash to compute, so the Workers Free plan may be enough. It allows 10 ms of CPU time per request. Measure login on the live Worker before teachers join.

### Send login links with Resend

1. The teacher types their email at `/teachers/#login`.
2. If the email has an account, the site makes a link that works once, for 15 minutes, and Resend delivers it. The database keeps only a hash of the link.
3. The link opens a page with a "Log in" button. Mail scanners open links by themselves, and the button stops them from using the link up.

The owner chose Resend on 2026-12-24. Its free plan sends 100 emails per day and 3,000 per month, and it needs a domain. Firebase's free plan sends 5 login emails per day. Brevo cannot turn off link tracking on ordinary plans. Cloudflare Email Service needs the Workers Paid plan. The code that sends is one small file, `src/api/email.ts`, so a change of service is a small job.

The approver page still opens a ready invitation in the approver's own mail app. If our emails do not reach someone, `npm run accounts` makes a login link.

## Database

Create one D1 database named `openacademy` with the `apac` location hint. Wrangler finds it by that name, so its ID is not in the repository. Keep the schema in numbered files in `migrations/`.

| Table | Main columns | Rules |
| --- | --- | --- |
| Better Auth tables | users, accounts, sessions, verification | Created by the library |
| `approvers` | `user_id` | Added by the admin script only |
| `requests` | `id`, `name`, `email`, `role`, `interests`, `asked_at` | |
| `invites` | `code`, `name`, `email`, `expires_at`, `used_by`, `used_at` | `code` is the primary key |
| `teachers` | `user_id`, `region`, `teaching_status`, `status`, `invite_code`, `accepted_terms_at` | `invite_code` is unique. The name and email are in the users table |
| `tries` | `key`, `n`, `ends_at` | Counts for the limits, and the wait of one minute between two login links. `key` is a hash with the session secret, or with the Resend key for the parents' sign-up, so no internet address is stored. Three keys a day can be read, `rows <day>` for counts, exams and ratings, `forms <day>` for the teacher area's public forms, and `sign-up <day>` for parents who ask for new lessons by email: their `n` is the number of rows set aside that day by everyone together, and deleting one starts that day's limit again. Deleted within a day after the hour, day or wait ends |
| `drafts` | `user_id`, `plan_id`, `status`, `minutes`, `materials`, `ai_use`, `parts` (JSON), `saved_by`, `updated_at`, `note` | One per teacher and plan. `saved_by` is a random code for the open page that saved last. `note` says what to fix in a returned lesson |
| `lesson_counts` | `id`, `started`, `finished` | Totals only |
| `exam_counts` | `id`, `not_passed`, `passed`, `perfect` | Totals only |

## API

These routes match the `Backend` interface in `src/teachers/backend/types.ts`. The teacher screens keep most of their code. All routes for the teacher area start with `/api/teachers/`, so the browser sends the login cookie there and never with a lesson or a count.

| Route | Who | Replaces |
| --- | --- | --- |
| `GET /api/teachers/session` | Anyone | `watchSession` (done) |
| `POST /api/teachers/login`, `logout` | Anyone | `logIn`, `logOut` (done) |
| `POST /api/teachers/login-links` | Anyone | `askForLink` (done) |
| `GET /api/teachers/approvals` | Approver | `approvals.list` (done) |
| `POST /api/teachers/status` | Approver | `approvals.setStatus` (done) |
| `POST /api/teachers/approve`, `decline`, `cancel-code` | Approver | `approvals.approve`, `decline`, `cancelInvite` (done) |
| `POST /api/teachers/requests` | Anyone | `requestInvite` (done) |
| `POST /api/teachers/join` | Anyone with a valid code | `signUp` (done) |
| `GET /api/teachers/drafts` | Teacher | `listDrafts` (done) |
| `POST /api/teachers/drafts` | Active teacher | `saveDraft` (done) |
| `GET /api/teachers/counts/:kind` | Approver | `readCounts` |
| `POST /api/count` | Anyone | `count` |

`watchSession` got live updates from Firebase. The new version asks for the session at page load and at each return to the page. The Worker still checks status on every write, so a paused teacher is blocked immediately.

## Security rules to keep

`firestore.rules` protected all data on Firebase. D1 has no such rules, so the Worker must enforce each one. The file and its tests are deleted, and `tests/site/teachers.test.ts` and `tests/site/count.test.ts` test the same rules on the Worker. One is still to come: `GET /api/teachers/counts/:kind` isn't built, and when it is, only approvers may read it.

- Take the user ID from the session. Never accept it from the request body.
- Teachers read and change only their own drafts.
- A submitted draft is locked until an admin returns it.
- A page can save over a draft only if it has seen its newest version, or saved it last itself. Otherwise a page left open on one device would erase work done on another.
- A paused teacher can read drafts but cannot write.
- An approver can change only a teacher's status, and not their own.
- No route can create an approver.
- An invitation works once, before it expires, and for one email address. Mark it used and create the teacher in one D1 `batch()`, which is a transaction.
- Turn off open sign-up in Better Auth. Only `/api/teachers/join` creates an account.
- Joining also logs the person in, because the code went only to their email. It never opens an account that a teacher or an approver already uses, since approvers can see the codes.
- A failed code returns the same message for every cause.
- Asking for a login link returns the same message for known and unknown email addresses.
- A login link works once, for 15 minutes, and never creates an account. One email address gets at most one link per minute, and 30 a day, of which 10 from one internet connection. One connection gets at most 80 a day for everyone on it.
- Keep every length and value limit that the rules file had.
- Accept only known lesson and exam IDs in `/api/count`, and add exactly 1.

Also add these controls:

- Use prepared statements with bound values for all SQL.
- Set session cookies to `HttpOnly`, `Secure` and `SameSite=Lax`.
- If the `Origin` header of a write is not our site, reject the write.
- Limit `requests`, `join`, `login-links` and `login` for each internet connection, login links for each account, requests from everyone together, and the rows that counting these tries writes in a day. (Done, in `src/api/limits.ts`.) When those rows are used up, the hourly limits for each connection stop until midnight UTC and the forms stay open, so a flood can't keep teachers out. The other limits still hold, also the links a day from one connection, 10 to one person and 80 to everyone. The parents' sign-up for emails has its own rows for the day, and answers 503 when they are used up. We count in D1 and not with Cloudflare's rate limiting binding: that one counts for a minute at most, separately in each location, and its page does not say if the free plan includes it.
- Limit `/api/count`, `/api/exam`, `/api/lesson-ratings`, `/api/ratings` and any later address that anyone can write to: messages in a minute from each internet connection and from each kind of browser on it, their length, and rows written by all of them in a day. A child who finishes a lesson and its exam writes about 13 rows, so the day's 75,000 are enough for about 5,500 children. (Done, in `src/api/worker.ts` and `src/api/limits.ts`.) The first uses Cloudflare's binding, because `/what-we-count/` promises that we keep no internet addresses. It is approximate and a script can use many connections, so the daily total is what protects the database. One connection can still use up that total in about half an hour, which stops counting until midnight UTC. We accept this, because a daily limit for each connection would mean storing something about its address. A refused message still uses one of the day's Worker requests, which only a rule in Cloudflare's dashboard can prevent: see "Lesson and exam numbers" in `docs/MAINTAINING.md`.
- Store the session secret and the Resend key as Worker secrets.

## Privacy

`src/pages/what-we-count.astro` promises no cookies for learners, no stored IP addresses, no list of the times of tries, and no record of one child's answers together. `/api/exam` receives a whole try, so never store or log its body.

- Set cookies only in the teacher area.
- Keep Workers Logs and Traces off. A log entry for each count makes a list of those times, with the visitor's IP address in its headers. One route cannot be excluded. The dashboard still shows the number of requests and errors. Before Phase 3 turns on logs for the teacher routes, find a way to leave `/api/count`, `/api/exam`, `/api/lesson-ratings` and `/api/ratings` out, for example a second Worker.
- D1 can restore the database to any minute of the last 7 days, or 30 on the paid plan. It holds totals only, and the "What we count" page says that older copies exist.
- Never log names, email addresses, codes or draft text.
- Leave Cloudflare Web Analytics off.
- Replace the paragraph about Google's Firebase service on that page. Name Cloudflare as the host. (Done.)

### What the privacy notice promises

`src/pages/privacy.astro` is the live notice for teachers and parents. A lawyer still has to check it. Phase 3 must make these true before teacher accounts open:

- Delete a request after 90 days without an answer. Approving or declining deletes it, as today. (Done.)
- Delete an invitation 30 days after it is used or expires. (Done.)
- Give the owner a command that closes an account. It deletes the login, profile, sessions, drafts, requests and codes. (Done: `npm run accounts -- close`.)
- Delete ended sessions and old login links. (Done.)
- Store no IP address or browser name with a session. Better Auth has a column for each and fills them in by default.
- Keep names and email addresses out of the logs, as above.

The deletions run once a day, in `src/api/cleanup.ts`.

D1 keeps recovery copies for 30 days on the paid plan, and the notice says so.

## Phases

### Phase 0: prepare

1. Get the answers to the questions at the end of this plan.
2. Create the Cloudflare account and add the domain to it.

### Phase 1: host the static site

1. Add `wrangler.jsonc`, which publishes `dist` with no Worker code.
2. Set trailing slashes to match `trailingSlash: 'always'`, and serve `404.html` for missing pages.
3. Move the headers from `firebase.json` to `public/_headers`. Remove the three Google addresses from `connect-src`.
4. Name Cloudflare as the host on the "What we count" page.
5. Test the built site on Cloudflare's local server, in `tests/site/cloudflare.test.ts`.
6. Connect the GitHub repository to Workers Builds and deploy to a `workers.dev` address. The steps are in `docs/MAINTAINING.md`.

From this phase the site can't reach Firebase, so teacher accounts and counts stay off until Phases 2 and 3.

Exit test: `npm run test:site` passes. A lesson, an exam and a missing page work on a phone.

### Phase 2: add D1 and the counts

1. Add the Worker entry file and the D1 binding.
2. Send `/api/*` to the Worker before static files, with `run_worker_first`. Without it, a link that opens an API address can show the 404 page.
3. Write the first migration.
4. Build `/api/count` and update `src/usage/count.ts`. Keep the retry after a lost connection. A lesson or exam is known if its page exists.
5. Add `npm run numbers`, so that the owner can see the totals before Phase 3 brings the approver page.
6. Test it on Cloudflare's local server, in `tests/site/count.test.ts`.

Previews of other branches have no database, because Wrangler does not pass bindings on to them. They count nothing.

Exit test: a finished exam adds 1 to one total. The logs show no record of it.

### Phase 3: move the teacher area

1. Add login links and sessions (done). The teacher area stays closed until the owner adds the secrets `BETTER_AUTH_SECRET` and `RESEND_API_KEY`.
2. Build the remaining routes with their permission checks.
3. Add `src/teachers/backend/cloudflare.ts` and select it in `index.ts`. Keep the demo backend. (Done. `firebase.ts` is deleted, because the site already blocked it.)
4. Keep the forms in `Account.tsx`, without the passwords. (Done.)
5. Rewrite `tests/rules/firestore.test.ts` as API tests that run in the Workers runtime. (Done, in `tests/site/`. The numbers page needs its own test when its route is built.)
6. Rewrite `scripts/admin.mjs`. Keep `drafts`, `collect` and `return`. (Done. `return` now needs a note, and `read` is new.) The commands to create an approver and to make a login link are in `scripts/accounts.mjs`. (Done.)

Exit test: every rule in the old test file has a passing API test.

### Phase 4: move data and switch

If there is no live Firebase project, skip steps 1 to 3.

1. Pause teacher changes and export Firestore.
2. Import the data into D1. Compare the number of records in each table.
3. Create an account for each old teacher with the same email. They log in with an emailed link.
4. Create the first approver with `npm run accounts`.
5. Point the domain to the Worker.
6. Connect the GitHub repository to Workers Builds. Run the tests before each deployment.
7. Give branch previews their own D1 database, so that tests never change live data.

If the new site fails, `npm run undo` brings back the version of the Worker before it. Only if a Firebase project was live, you can point the domain back to it instead. Changes made in D1 after the switch do not copy back. Keep that project unchanged for 30 days.

### Phase 5: remove Firebase

1. Delete `firebase.json` and `firestore.rules`. (Done.)
2. Remove `firebase`, `firebase-tools` and `@firebase/rules-unit-testing`. (Done.)
3. Update `README.md`, `.env.example` and the privacy page. (Done.)
4. If there ever was a Firebase project, delete its service account key, then the project. This repository does not show one.

### Phase 6: email invitations

After an approver chooses "Approve", send the invitation with `src/api/email.ts`. Keep the button that opens the approver's own mail app, for invitations that do not arrive.

## Handover to the owner

The code for Phases 1 to 3 comes first. A developer builds it on a branch and tests most of it locally, before the owner creates any account.

The owner holds the Cloudflare account and the domain. The owner can invite a developer to the Cloudflare account to do the technical steps.

### Owner setup, one time

1. Create the Cloudflare account and add the domain to it.
2. Create the Resend account and add the domain to it.
3. Create the D1 database and run the migrations. The migrations create the tables.
4. Connect the GitHub repository to the Worker in the Cloudflare dashboard. Each push to `main` then builds and deploys the site.
5. Add two secrets to the Worker: a random session secret and the Resend key. Never put them in the repository, chat or email.
6. Create the first approver with `npm run accounts`. The site cannot create one.

### Switch day

1. Test the full site on the `workers.dev` address. If Firebase is live, leave it running.
2. If there is live data, pause teacher changes and copy the data to D1. Phase 4 gives the steps.
3. Point the domain to the Worker.
4. Test a lesson, an exam, a login and an approval on the real domain.

If the new site fails, undo it as at the end of Phase 4.

### After the switch

The owner does not need a copy of the repository for normal deployments. Command-line work needs one, for example new migrations or `npm run admin` to collect finished lessons.

## Cost and limits

The free plan can cover Phases 1 and 2 at low traffic. It may cover Phase 3 too: see "Keep the current sign-up".

| Item | Workers Free limit |
| --- | --- |
| Static file requests | Unlimited |
| Worker requests | 100,000 per day |
| CPU time | 10 ms per request |
| D1 database size | 500 MB |
| D1 recovery | Any minute in the last 7 days |

Each lesson start, lesson finish and exam finish uses one Worker request. Measure the CPU time of login in Phase 3.

## Questions to answer first

1. Is there a live Firebase project with real teachers or drafts? This repository does not show one.
2. Which domain will the site use?

## Sources

- [Astro on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)
- [Start `cf` from an existing project](https://developers.cloudflare.com/cf/get-started/first-worker/)
- [Workers best practices](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/)
- [Run the Worker before static files](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/)
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Resend limits](https://resend.com/docs/knowledge-base/account-quotas-and-limits)
- [Email Service limits](https://developers.cloudflare.com/email-service/platform/limits/)
- [Better Auth: magic link](https://www.better-auth.com/docs/plugins/magic-link)
