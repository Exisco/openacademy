# What to look for in a review

Mulat is a free lesson site for children in the Philippines, mostly on cheap phones with little data. It has no learner accounts. Report a break of any rule below, also when the code works.

**Families' privacy**

- Nothing may record a child, a visitor or a single try. `/what-we-count/` and `/privacy/` promise that, so the code and those pages must agree, in all three languages.
- Public pages load nothing from other sites, except YouTube's player after someone taps a video. No tracking, no ads, no payments, no public comments, no AI chat for learners.
- No name, email, school or key in the repository, in logs or in an address.

**The server and the database**

- Every write in `src/api/` checks on the server who is asking and what they send.
- A new address under `/api/` is RESTful: a plural thing and no verb, the HTTP method for the action, and a status code for the result. "Add an address to the API" in `README.md` has the details. Leave the older addresses it lists as they are.
- A file in `migrations/` that is on `main` never changes. The last release must still work with the new tables: a new column has a default or allows `NULL`, and removing something takes two releases.
- A workflow never runs a pull request's code beside a sign-in, and puts text from titles, branches and comments into variables, not into the script.

**Pages**

- The same change in English, Filipino (`fil`) and Cebuano (`ceb`), also on pages that have a file for each language.
- Works by touch, by keyboard and with a screen reader, and on a 320 px wide phone. Follows `docs/DESIGN.md`.
- Lessons still open and print if JavaScript or `/api/` fails.
- Pages for pupils and parents say what is there or what comes next, not what is missing, and never hide a fact.
- A page that shows AI-drafted work says so. Mulat, the AI, is never a teacher or a reviewer.

**Tests and documents**

- A new feature that someone can use on the site has a test in `tests/browser/`. Fixes, new looks, words, scripts and lessons don't need one.
- `README.md`, `docs/` and the comments still say what the code does.

**Leave out**

- What `npm run check` and `npm test` already catch, matters of taste, and missing comments.
- Whether a lesson is right. The AI lesson check and teachers do that.
