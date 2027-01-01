# Lesson posts for parents

Posts for [our Facebook Page](https://www.facebook.com/mulatacademy/) that invite parents to help their child with a new lesson. Each has three files, named after the lesson:

| File | What it holds |
| --- | --- |
| `<lesson>.md` | `at:`, the Philippine time it goes public. `alt:`, what the picture shows, with every word in it. Then the caption |
| `<lesson>.js` | The drawing above the board. `kit.mjs` adds the board with the grade, title and address |
| `<lesson>.png` | The picture that is posted. Draw it with `npm run post-picture -- <lesson>`, and look at it |

[docs/MAINTAINING.md](../../docs/MAINTAINING.md#invite-parents-with-lesson-posts) says how they get on Facebook.

## Write one

- **Time:** Mondays, Wednesdays and Fridays at 7 PM, one post each, when parents and children are more likely to be home together. Other days have Reels. Take the grades in turn, and give a lesson that needs a weekend a Friday.
- **Lesson:** a new one that a parent and child can enjoy together at home with things they have. Its page must be on the site before the post is public.
- **Picture:** one question that the child can answer, one line to the parent, and a drawing of what they will do. It must not answer its own question.
- **Caption:** everyday Filipino with a little English, the way one parent talks to another.
  1. A hook that parents of a child of exactly this age know from home.
  2. What the lesson is about, as a small mystery or challenge.
  3. Three steps that work as written, for someone who hasn't opened the lesson.
  4. The lesson's safety advice, how many minutes it takes, what to prepare, and that it is free.
  5. "Nasa larawan ang address ng aralin." Don't mention the comment with the link, because it comes later and can fail.
  6. A question that parents would like to answer.
- Use positive words. Say "anak mo", because the grade is on the picture's board. Don't say that a teacher reviewed a lesson whose file says `pending`.

## Review it

Two fresh AI agents that didn't make the post check it before the pull request is opened. Fix what they find, then check again what changed. They approve nothing: a person approves by merging.

### Check 1: the picture only

Give the agent only the pictures, copied under names that say nothing (a.png, b.png). No caption, no lesson, no hint of what is meant.

You are a parent in the Philippines, scrolling through Facebook on a phone. Look at each picture once, as you would there. For each one, answer:

1. In one sentence, what is this post telling you?
2. What does it want you to do, and with whom?
3. What did you notice first? Did you want to know more?
4. What could be misread, look odd, or give the wrong idea? Think of the words, the people, the objects and how they stand together.
5. Is anything unsafe for a child to copy, unkind, or likely to offend?
6. Is every word easy to read on a small phone? Does the Filipino sound natural?

### Check 2: picture, caption and lesson

Give the agent the picture, the post's file and the lesson file.

1. Do the picture, the caption and the lesson say the same thing? Count what can be counted.
2. Are the steps, the minutes, the things needed, the grade, the subject and the web address right, going by the lesson? The picture shows the title in `src/curriculum/catalogue.ts`.
3. Does the caption promise something the lesson doesn't give, or say a teacher reviewed it when the lesson file says `pending`?
4. Is the Filipino correct and natural, the way one parent talks to another?
5. Does the caption keep the lesson's safety advice?
6. Does the first line make a parent stop, without tricking them?
7. Is there a link or web address in the caption? There should be none.

8. Would a parent of a child of exactly this grade and age recognize their own child in the first lines? Would the opening fit a much younger or older child just as well? If so, it is too general. It should be warm, never embarrassing to the child or blaming to the parent.

The grade is named only on the picture's label. The caption and the picture's other words say "anak mo", and the opening moment shows the age.

Ages: Kinder 5, Grade 1 6 to 7, Grade 2 7 to 8, Grade 3 8 to 9, Grade 4 9 to 10, Grade 5 10 to 11, Grade 6 11 to 12.

### How to report

For each picture: **pass** or **fix**. For each problem: the exact words or part of the picture, why it is a problem, how sure you are, and a suggested fix. Separate what must change from what is only taste. Say plainly when there is nothing wrong.
