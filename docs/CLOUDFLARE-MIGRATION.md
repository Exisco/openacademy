# Plan: move OpenAcademy from Firebase to Cloudflare

Status: plan only. It changes no code. Written 2026-12-23 against the Cloudflare documentation of that date.

## Result

One Cloudflare Worker serves the whole site. A Worker is code that runs on the Cloudflare network. Lessons and exams stay static HTML files. Teacher accounts, drafts and totals move to D1, the Cloudflare SQL database. Teachers sign in with Google first. After Cloudflare can send our email, we add sign-in by email code.

```text
Browser
  |
  +-- lessons, exams, /teachers/  ->  Static Assets (no Worker code runs)
  |
  +-- /api/*                      ->  Worker  ->  D1
                                        |
                                        +-- Google sign-in (now)
                                        +-- Email Service (later)
```

## What replaces what

| Today | On Cloudflare |
| --- | --- |
| Firebase Hosting | Workers Static Assets |
| Headers in `firebase.json` | `public/_headers` for pages, Worker code for `/api/*` |
| Firebase Authentication with a password | Google sign-in, with sessions in D1 |
| Firestore | D1 |
| `firestore.rules` | Permission checks in the Worker |
| Direct Firestore calls in `src/usage/count.ts` | `POST /api/count` |
| `firebase-admin` in `scripts/admin.mjs` | D1 queries through the Cloudflare CLI |
| `firebase deploy` | `cf deploy`, then Workers Builds from GitHub |

We use Workers and not Pages, because Cloudflare recommends Workers for new projects. We do not need KV, R2, Queues or Durable Objects.

## Decisions

### Keep the site static

The public pages do not need server rendering, so the Astro output stays static. Requests for static files are free and unlimited. If the Worker or D1 has a fault, a child can still read a lesson.

### Use the `cf` CLI

Cloudflare recommends `cf` for projects that have no Wrangler configuration. It supports Astro 7, which this project uses. It keeps its configuration in `cloudflare.config.ts`. `cf` is in beta. If it does not build this project, use the manual Wrangler setup in the Astro guide.

### Sign in with Google first

This plan reads "email signups with Gmail" as "Sign in with Google".

- We store no passwords and send no password reset emails.
- The Workers Free plan allows 10 ms of CPU time per request. Safe password hashing can exceed that limit.
- A teacher without a Gmail address can create a Google account with their current email address.

Invitations stay. A Google account alone gives no access. The verified Google email must match the approved email, and the code must be valid.

Use the Better Auth library for Google sign-in and sessions. This is our choice, not a Cloudflare recommendation. Before Phase 3, make sure that its current release supports D1, Google and email codes.

### Send invitations from Gmail until Email Service is ready

The approver page already opens a ready message in the approver's own mail app. Keep that button. The approver can send the message from Gmail. The Worker does not connect to Gmail, so there is no Gmail password to protect.

## Database

Create one D1 database with the `apac` location hint. Keep the schema in numbered files in `migrations/`.

| Table | Main columns | Rules |
| --- | --- | --- |
| Better Auth tables | users, accounts, sessions, verification | Created by the library |
| `approvers` | `user_id` | Added by hand only |
| `requests` | `id`, `name`, `email`, `role`, `interests`, `asked_at` | |
| `invites` | `code`, `name`, `email`, `expires_at`, `used_by`, `used_at` | `code` is the primary key |
| `teachers` | `user_id`, `name`, `email`, `region`, `teaching_status`, `status`, `invite_code`, `accepted_terms_at` | `invite_code` is unique |
| `drafts` | `user_id`, `plan_id`, `status`, `minutes`, `materials`, `ai_use`, `parts` (JSON), `updated_at` | One per teacher and plan |
| `lesson_counts` | `id`, `started`, `finished` | Totals only |
| `exam_counts` | `id`, `not_passed`, `passed`, `perfect` | Totals only |

## API

These routes match the `Backend` interface in `src/teachers/backend/types.ts`. The teacher screens keep most of their code.

| Route | Who | Replaces |
| --- | --- | --- |
| `/api/auth/*` | Anyone | `signUp`, `logIn`, `logOut`, `resetPassword` |
| `GET /api/session` | Anyone | `watchSession` |
| `POST /api/requests` | Anyone | `requestInvite` |
| `POST /api/invites/redeem` | Signed in | `useInvite` |
| `GET /api/drafts` | Teacher | `listDrafts` |
| `PUT /api/drafts/:planId` | Active teacher | `saveDraft` |
| `/api/approvals/*` | Approver | `approvals` |
| `GET /api/counts/:kind` | Approver | `readCounts` |
| `POST /api/count` | Anyone | `count` |

`watchSession` gets live updates today. The new version asks for the session at page load and at each return to the page. The Worker still checks status on every write, so a paused teacher is blocked immediately.

## Security rules to keep

`firestore.rules` protects all data today. D1 has no such rules, so the Worker must enforce each one.

- Take the user ID from the session. Never accept it from the request body.
- Teachers read and change only their own drafts.
- A submitted draft is locked until an admin returns it.
- A paused teacher can read drafts but cannot write.
- An approver can change only a teacher's status, and not their own.
- No route can create an approver.
- An invitation works once, before it expires, and for one email address. Mark it used and create the teacher in one D1 `batch()`, which is a transaction.
- A failed code returns the same message for every cause.
- Keep every length and value limit from the rules file.
- Accept only known lesson and exam IDs in `/api/count`, and add exactly 1.

Also add these controls:

- Use prepared statements with bound values for all SQL.
- Set session cookies to `HttpOnly`, `Secure` and `SameSite=Lax`.
- If the `Origin` header of a write is not our site, reject the write.
- Add a rate limit to `/api/requests`, `/api/invites/redeem` and `/api/auth/*`.
- Store the Google client secret and the session secret as Worker secrets.

## Privacy

`src/pages/what-we-count.astro` promises no cookies for learners, no stored IP addresses and no list of the times of tries.

- Set cookies only in the teacher area.
- Turn on Workers Logs and Traces, as Cloudflare recommends, but keep `/api/count` out of both. A log entry for each count makes a list of those times. If one route cannot be excluded, turn off automatic request logs and traces, and log errors only.
- Never log names, email addresses, codes or draft text.
- Leave Cloudflare Web Analytics off.
- Replace the paragraph about Google's Firebase service on that page. Name Cloudflare as the host and Google as the teacher sign-in service.

## Phases

### Phase 0: prepare

1. Get the answers to the questions at the end of this plan.
2. Create the Cloudflare account and add the domain to Cloudflare DNS. Email Service needs Cloudflare DNS.
3. Create a Google OAuth client for the web. Request only `openid`, `email` and `profile`.
4. Add the callback URLs for local development and production.

### Phase 1: host the static site

1. Run `cf init .` on a branch and read every change that it makes.
2. Make sure that Astro still builds static files to `dist`.
3. Set trailing slashes to match `trailingSlash: 'always'`, and serve `404.html` for missing pages.
4. Move the headers from `firebase.json` to `public/_headers`. Remove the three Google addresses from `connect-src`.
5. Add `.cloudflare/` to `.gitignore`.
6. Deploy to a `workers.dev` address.

Exit test: `npm run test:site` passes. A lesson, an exam and a missing page work on a phone.

### Phase 2: add D1 and the counts

1. Add the Worker entry file and the D1 binding.
2. Send `/api/*` to the Worker before static files, with `run_worker_first`. Without it, the Google callback can receive the 404 page.
3. Write the first migration.
4. Build `/api/count` and update `src/usage/count.ts`. Keep the retry after a lost connection.

Exit test: a finished exam adds 1 to one total. The logs show no record of it.

### Phase 3: move the teacher area

1. Add Google sign-in and sessions.
2. Build the remaining routes with their permission checks.
3. Add `src/teachers/backend/cloudflare.ts` and select it in `index.ts`. Keep the demo backend.
4. Replace the password forms in `Account.tsx` with a "Continue with Google" button.
5. Rewrite `tests/rules/firestore.test.ts` as API tests that run in the Workers runtime.
6. Rewrite `scripts/admin.mjs`. Keep `drafts`, `collect` and `return`.

Exit test: every rule in the old test file has a passing API test.

### Phase 4: move data and switch

If there is no live Firebase project, skip steps 1 to 3.

1. Pause teacher changes and export Firestore.
2. Import the data into D1. Compare the number of records in each table.
3. Link each old teacher to their new account by verified Google email. Passwords do not move.
4. Add the first approver by hand.
5. Point the domain to the Worker.
6. Connect the GitHub repository to Workers Builds. Run the tests before each deployment.
7. Give branch previews their own D1 database, so that tests never change live data.

To undo the switch, point the domain back to Firebase. Changes made in D1 after the switch do not copy back. Keep Firebase unchanged for 30 days.

### Phase 5: remove Firebase

1. Delete `firebase.json`, `firestore.rules` and the Firebase backend file.
2. Remove `firebase`, `firebase-admin`, `firebase-tools` and `@firebase/rules-unit-testing`.
3. Update `README.md`, `.env.example` and the privacy page.
4. Delete the service account key, then the Firebase project.

### Phase 6: send email with Cloudflare

Before this phase, move the account to the Workers Paid plan and set up the domain for sending. On the free plan, Email Service sends only to addresses that you verified in your own account.

1. Add a `send_email` binding named `EMAIL`. It needs no API key.
2. After an approver chooses "Approve", send the invitation. Include text and HTML versions.
3. Keep the Gmail button for failed sends.
4. Add sign-in by a one-time email code for teachers who do not want Google.
5. Handle the daily limit error, `E_DAILY_LIMIT_EXCEEDED`. New accounts start with a low limit.

The paid plan includes 3,000 emails per month. More emails cost $0.35 per 1,000.

## Handover to the owner

The code for Phases 1 to 3 comes first. A developer builds it on a branch and tests most of it locally, before the owner creates any account. Real Google sign-in needs the owner's client ID and secret.

The owner holds the Cloudflare account, the Google Cloud project and the domain. The owner can invite a developer to the Cloudflare account to do the technical steps.

### Owner setup, one time

1. Create the Cloudflare account and add the domain to it.
2. Create the Google sign-in client in Google Cloud. Copy the client ID and the client secret.
3. Create the D1 database and run the migrations. The migrations create the tables.
4. Connect the GitHub repository to the Worker in the Cloudflare dashboard. Each push to `main` then builds and deploys the site.
5. Add two secrets to the Worker: the Google client secret and a random session secret. Never put them in the repository, chat or email.
6. Sign in once with Google on the new site.
7. Add your user ID to the `approvers` table by hand.

### Switch day

1. Test the full site on the `workers.dev` address. If Firebase is live, leave it running.
2. If there is live data, pause teacher changes and copy the data to D1. Phase 4 gives the steps.
3. Point the domain to the Worker.
4. Test a lesson, an exam, Google sign-in and an approval on the real domain.

If the new site fails, point the domain back to Firebase. Changes made in D1 after the switch do not copy back.

### After the switch

The owner does not need a copy of the repository for normal deployments. Command-line work needs one, for example new migrations or `npm run admin` to collect finished lessons.

## Cost and limits

The free plan can cover Phases 1 to 5 at low traffic.

| Item | Workers Free limit |
| --- | --- |
| Static file requests | Unlimited |
| Worker requests | 100,000 per day |
| CPU time | 10 ms per request |
| D1 database size | 500 MB |
| D1 recovery | Any minute in the last 7 days |

Each lesson start, lesson finish and exam finish uses one Worker request. Measure the CPU time of sign-in in Phase 3. If it exceeds 10 ms, move to the paid plan.

## Questions to answer first

1. Does "email signups with Gmail" mean "Sign in with Google"? This plan assumes yes.
2. Is there a live Firebase project with real teachers or drafts? This repository does not show one.
3. Which domain will the site use?

## Sources

- [Astro on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/astro/)
- [Start `cf` from an existing project](https://developers.cloudflare.com/cf/get-started/first-worker/)
- [Workers best practices](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/)
- [Run the Worker before static files](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/)
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Email Service pricing](https://developers.cloudflare.com/email-service/platform/pricing/)
- [Email Service limits](https://developers.cloudflare.com/email-service/platform/limits/)
- [Google OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect)
