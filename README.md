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
| Published lessons, one Markdown file each | `src/content/lessons/` |
| Practice exams, one YAML file each | `src/content/exams/`, rules in `src/exams/format.ts` |
| Lesson pictures, drawn from one line of text | `src/lessons/pictures.ts` |
| Design system and product documents | `docs/` |

Public pages are plain HTML built by Astro. They load no framework and nothing from other sites.
