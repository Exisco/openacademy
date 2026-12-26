/** The choices and the message on /submit-lesson/. Nothing that a teacher chooses here leaves their device. */
import type { Choices } from '../pages/submit-lesson/[level].json';

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const root = byId('submit-lesson');
const grade = byId<HTMLSelectElement>('submit-grade');
const subject = byId<HTMLSelectElement>('submit-subject');
const lesson = byId<HTMLSelectElement>('submit-competency');
const whole = byId('submit-whole');
const status = byId('submit-status');
const message = byId<HTMLTextAreaElement>('submit-message');
const copy = byId<HTMLButtonElement>('submit-copy');
const copied = byId('submit-copied');
const names = JSON.parse(root.dataset.subjects!) as Record<string, string>;
const words = JSON.parse(root.dataset.words!) as Record<'loading' | 'offline' | 'choose' | 'term' | 'copied' | 'select', string>;

let choices: Choices | undefined;
const chosen = () => choices?.slots.find((s) => s.code === lesson.value);

function show() {
  const slot = chosen();
  whole.textContent = slot ? slot.text : '';
  if (slot) whole.lang = slot.textLanguage;
  copied.textContent = '';
  copy.disabled = !slot;
  const about = slot && choices!.messages[slot.subject];
  message.value = slot && about
    ? (slot.title ? about.planned : about.open).replaceAll('{{code}}', slot.code).replaceAll('{{title}}', () => slot.title!).replace('{{text}}', () => slot.text)
    : '';
}

function listLessons() {
  const first = new Option(words.choose, '');
  const slots = choices?.slots.filter((s) => s.subject === subject.value) ?? [];
  const terms = [...new Set(slots.map((s) => s.term))].sort();
  lesson.replaceChildren(first, ...terms.map((term) => {
    const group = document.createElement('optgroup');
    group.label = term ? `${words.term} ${term}` : names[subject.value];
    group.append(...slots.filter((s) => s.term === term).map((s) => {
      const line = s.title ? `${s.title}: ${s.text}` : s.text.split('\n')[0];
      return new Option(line.length > 110 ? `${line.slice(0, 107)}…` : line, s.code);
    }));
    return group;
  }));
  lesson.disabled = !slots.length;
  show();
}

async function chooseGrade() {
  const wanted = grade.value;
  const kept = subject.value;
  choices = undefined;
  subject.replaceChildren(new Option(words.choose, ''));
  subject.disabled = true;
  listLessons();
  if (!wanted) return;
  status.textContent = words.loading;
  try {
    const response = await fetch(new URL(`${wanted}.json`, new URL(root.dataset.home!, location.href)));
    if (!response.ok) throw new Error(`${response.status}`);
    const found = (await response.json()) as Choices;
    if (grade.value !== wanted) return;
    choices = found;
    status.textContent = '';
  } catch {
    if (grade.value === wanted) status.textContent = words.offline;
    return;
  }
  const open = Object.keys(names).filter((id) => choices!.slots.some((s) => s.subject === id));
  subject.append(...open.map((id) => new Option(names[id], id)));
  subject.value = open.includes(kept) ? kept : '';
  subject.disabled = false;
  listLessons();
}

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    copied.textContent = words.copied;
  } catch {
    // Some browsers inside apps refuse. Then the person copies it by hand.
    byId<HTMLDetailsElement>('submit-see').open = true;
    message.focus();
    message.select();
    copied.textContent = words.select;
  }
});
grade.addEventListener('change', chooseGrade);
subject.addEventListener('change', listLessons);
lesson.addEventListener('change', show);
// The browser may bring back an earlier choice when someone returns to the page.
if (grade.value) void chooseGrade();
