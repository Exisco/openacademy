# OpenAcademy

Free lessons for Filipino children, by grade. Anyone can read or print them without an account. Teachers join with an invitation code and draft lessons from a fixed plan.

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
| Grades, and the font, size and wording for each | `src/curriculum/levels.ts`, styles in `src/styles/global.css` |
| Subjects, lessons and DepEd competencies teachers can choose | `src/curriculum/catalogue.ts` |
| Topics on the Subjects pages | `src/curriculum/topics.ts` |
| Published lessons, one Markdown file each | `src/content/lessons/` |
| Practice exams, one YAML file each | `src/content/exams/`, rules in `src/exams/format.ts` |
| Lesson pictures, drawn from one line of text | `src/lessons/pictures.ts` |
| Reading aloud | `src/lessons/listen.ts` |
| Teacher area | `src/teachers/` |
| Who may read and write what | `firestore.rules` |
| Design system and product documents | `docs/` |

Public pages are plain HTML built by Astro. They load no framework and nothing from other sites.

Firebase keeps only teacher accounts, invitation codes, requests for a code and unfinished lessons. A finished lesson is a file in this repository.

## Turn on teacher accounts

Do this once. It fits Firebase's free plan.

1. In the [Firebase console](https://console.firebase.google.com), create a project. Leave Google Analytics off, because the site promises not to track learners.
2. **Security > Authentication > Sign-in method**: turn on **Email/password**. Under **Settings > Password policy**, require at least 8 characters.
3. **Databases & Storage > Firestore**: create a database in production mode, in a location near the Philippines such as Singapore (`asia-southeast1`). The location can't be changed later.
4. **Project settings > Your apps**: add a web app. Copy `.env.example` to `.env` and fill in its values. They are not secret.
5. Publish the access rules and the site:

   ```sh
   npx firebase login
   npx firebase use --add
   npm run deploy          # runs the tests first; needs Java 25 or newer
   ```

6. For the admin commands, use **Project settings > Service accounts > Generate new private key**. This file gives full access to the project, so keep it out of this folder, chats and email.

   ```sh
   export GOOGLE_APPLICATION_CREDENTIALS=~/keys/openacademy.json
   ```

## Run it day to day

| To | Run |
| --- | --- |
| See who asked for an invitation | `npm run admin -- requests` |
| Make 5 single-use codes | `npm run admin -- invite 5` |
| Make a code, but approve the teacher yourself | `npm run admin -- invite --check-first`, then `npm run admin -- approve <email>` |
| Stop a teacher from writing | `npm run admin -- pause <email>` |
| See lessons sent for review | `npm run admin -- drafts` |
| Send a lesson back for changes | `npm run admin -- return <lesson> <email>` |
| Bring a lesson into the site | `npm run admin -- collect <lesson>` |

Send codes yourself, by email or message. The site sends none. Anyone holding a code can use it, so send each one to a single person.

After `collect`, read the lesson, check it has a topic in `src/curriculum/catalogue.ts`, and commit it. It says "not yet reviewed" until its front matter names a reviewer:

```yaml
review:
  status: approved
  reviewer: Full Name
  date: 2027-01-15
```

## Check it

```sh
npm run check        # types
npm test             # lessons, pictures, reading aloud
npm run test:rules   # access rules, on a local copy of Firestore (needs Java 25)
npm run test:site    # page weight and no outside requests
npm run build:preview   # a clickable copy on sample data, in dist-preview/
```
