/**
 * The review inbox at /review-lessons/: a list of lessons, the one that is open, and the teacher's answers.
 * The list is the one that search loads, so it can grow without making the page heavier. A lesson is read from
 * its own page and shown without that page's script. So it isn't counted as a child's reading, and an exam shows
 * every question instead of one try. The address names the open lesson, as in /review-lessons/#count-to-100.
 */
import type { SiteLanguage } from '../curriculum/levels';
import { searchIn, type Item } from '../search/match';
import { emptyDraft, isEmpty, loadSaved, save, type Draft } from './drafts';
import { reviewFormUrl, type Result } from './issues';

const words = {
  en: {
    count: (n: number) => (n === 1 ? '1 lesson' : `${n} lessons`), none: 'Choose another grade or subject, or use another word.',
    loading: 'Getting the lessons ready…', opening: 'Opening…', offline: 'Connect to the internet, then load this page again.', failed: 'Connect to the internet, then open this lesson again.',
    draft: 'Started', opened: 'On GitHub', languages: { en: 'English', fil: 'Filipino' }, show: 'Show the answers', hide: 'Hide the answers',
  },
  fil: {
    count: (n: number) => `${n} aralin`, none: 'Pumili ng ibang grade o asignatura, o gumamit ng ibang salita.',
    loading: 'Inihahanda ang mga aralin…', opening: 'Binubuksan…', offline: 'Kumonekta sa internet, saka i-load ulit ang pahinang ito.', failed: 'Kumonekta sa internet, saka buksan ulit ang araling ito.',
    draft: 'Nasimulan', opened: 'Nasa GitHub', languages: { en: 'Ingles', fil: 'Filipino' }, show: 'Ipakita ang mga sagot', hide: 'Itago ang mga sagot',
  },
  ceb: {
    count: (n: number) => `${n} ka leksyon`, none: 'Pagpili og laing grade o asignatura, o gamit og laing pulong.',
    loading: 'Giandam ang mga leksyon…', opening: 'Giablihan…', offline: 'Pagkonek sa internet, unya i-load pag-usab kining panid.', failed: 'Pagkonek sa internet, unya ablihi pag-usab kining leksyona.',
    draft: 'Nasugdan', opened: 'Naa sa GitHub', languages: { en: 'Iningles', fil: 'Filipino' }, show: 'Ipakita ang mga tubag', hide: 'Itago ang mga tubag',
  },
}[document.documentElement.lang as SiteLanguage];

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const inbox = byId('inbox');
const search = byId<HTMLInputElement>('inbox-search');
const grade = byId<HTMLSelectElement>('inbox-grade');
const subject = byId<HTMLSelectElement>('inbox-subject');
const status = byId('inbox-status');
const list = byId('inbox-list');
const more = byId<HTMLButtonElement>('inbox-more');
const title = byId('inbox-title');
const place = byId('inbox-place');
const full = byId<HTMLAnchorElement>('inbox-full');
const answers = byId<HTMLButtonElement>('inbox-answers');
const note = byId('inbox-note');
const preview = byId('inbox-preview');
const tabs = [...inbox.querySelectorAll<HTMLButtonElement>('[data-tab]')];
const form = byId<HTMLFormElement>('inbox-review');
const examResult = byId<HTMLFieldSetElement>('inbox-exam-result');
const changes = byId<HTMLTextAreaElement>('inbox-changes');
const name = byId<HTMLInputElement>('inbox-name');
const sent = byId('inbox-sent');
const sentLink = byId<HTMLAnchorElement>('inbox-sent-link');
const next = byId<HTMLAnchorElement>('inbox-next');

/** Every address starts from the home page of the reader's language. In the preview, that names its index.html. */
const home = document.querySelector<HTMLAnchorElement>('#home')!.href;
const address = (path: string) => new URL(path + (home.endsWith('index.html') ? 'index.html' : ''), home).href;
const idOf = (item: Item) => item.path.split('/')[1];

const saved = loadSaved();
/** Lessons and their exams. The inbox lists those that are ready for a review, and a link can open any other. */
let lessons: Item[] = [];
let find: ReturnType<typeof searchIn>;
let shown: Item[] = [];
let open: Item | undefined;
let part: 'lesson' | 'exam' = 'lesson';
/** Rows are added this many at a time. */
const page = 50;
let limit = page;

function flagFor(id: string) {
  const draft = saved.drafts[id];
  if (!draft) return [];
  const flag = document.createElement('span');
  flag.className = draft.opened ? 'flag flag-success' : 'flag flag-tint';
  flag.textContent = draft.opened ? words.opened : words.draft;
  return [flag];
}

function row(item: Item) {
  const id = idOf(item);
  const link = document.createElement('a');
  link.href = `#${id}`;
  if (item === open) link.setAttribute('aria-current', 'true');
  const heading = document.createElement('span');
  heading.className = 'inbox-row-title';
  heading.lang = item.language;
  heading.textContent = item.title;
  const about = document.createElement('span');
  about.className = 'inbox-row-place';
  about.textContent = placeOf(item);
  link.append(heading, about, ...flagFor(id));
  const li = document.createElement('li');
  li.append(link);
  return li;
}
/** A Kindergarten lesson is in both languages. */
const placeOf = (item: Item) => [item.gradeName, item.subject, item.termName, item.grade ? words.languages[item.language as 'en' | 'fil'] : Object.values(words.languages).join(', ')].filter(Boolean).join(' · ');

function showList() {
  const query = search.value.trim();
  shown = (query.length > 1 ? find(query).items : lessons.filter((item) => item.toReview))
    .filter((item) => (!grade.value || item.gradeName === grade.value) && (!subject.value || item.subject === subject.value));
  list.replaceChildren(...shown.slice(0, limit).map(row));
  more.hidden = shown.length <= limit;
  status.textContent = shown.length ? words.count(shown.length) : words.none;
}
function filter() {
  limit = page;
  Object.assign(saved, { grade: grade.value, subject: subject.value });
  save(saved);
  showList();
  list.scrollTop = 0;
}

/** Reads a lesson's or an exam's own page, and keeps what a reviewer needs. */
async function read(path: string) {
  const from = address(path);
  const response = await fetch(from);
  if (!response.ok) throw new Error(`${response.status}`);
  const main = new DOMParser().parseFromString(await response.text(), 'text/html').querySelector('main')!;
  const article = main.querySelector('article')!;
  // The bonus question waits with the marks, which are hidden. A reviewer reads it after the others.
  const bonus = article.querySelector('.exam-bonus');
  bonus?.classList.remove('no-print');
  if (bonus) article.querySelector('.exam-key')!.before(bonus);
  // The title is already above, and buttons do nothing here. What is hidden waits for the page's own script.
  for (const element of article.querySelectorAll('script, .no-print, .lesson-title, .drafter, [hidden], .print\\:inline')) element.remove();
  for (const element of article.querySelectorAll('[id]:not([id^="ask-"])')) element.removeAttribute('id');
  for (const element of article.querySelectorAll<HTMLElement>('[href], [src]')) {
    // A drawing used many times is named by an address that is only "#" and its name.
    for (const name of ['href', 'src']) {
      const value = element.getAttribute(name);
      if (value && !value.startsWith('#')) element.setAttribute(name, new URL(value, from).href);
    }
    if (element instanceof HTMLAnchorElement) element.target = '_blank';
  }
  // The answers under the questions show them all, so the separate list isn't needed.
  article.querySelector('.exam-key')?.remove();
  const sheet = main.querySelector(':scope > svg');
  return [...(sheet ? [sheet] : []), article].map((element) => document.importNode(element, true));
}

function showAnswers(show: boolean) {
  answers.setAttribute('aria-pressed', String(show));
  answers.textContent = show ? words.hide : words.show;
  for (const question of preview.querySelectorAll<HTMLElement>('.exam-question, .exam-bonus')) {
    if (show) question.dataset.result = 'review';
    else delete question.dataset.result;
  }
}

async function showPart(which: 'lesson' | 'exam') {
  const item = open!;
  part = which;
  const path = which === 'exam' ? item.exam! : item.path;
  full.href = address(path);
  answers.hidden = true;
  preview.replaceChildren();
  preview.scrollTop = 0;
  note.textContent = words.opening;
  const stillHere = () => open === item && part === which;
  try {
    const content = await read(path);
    if (!stillHere()) return;
    preview.replaceChildren(...content);
    note.textContent = '';
    answers.hidden = which !== 'exam';
    showAnswers(false);
  } catch {
    if (stillHere()) note.textContent = words.failed;
  }
}

/** On a narrow window the review is a tab like the lesson and the exam. On a wide one it is always beside them. */
const wide = matchMedia('(min-width: 80rem)');
function showTab(tab: string) {
  inbox.dataset.show = tab === 'review' ? 'review' : 'preview';
  for (const button of tabs) button.setAttribute('aria-pressed', String(button.dataset.tab === tab));
  if (tab !== 'review' && (tab !== part || !preview.hasChildNodes())) showPart(tab as typeof part);
}
wide.addEventListener('change', () => open && inbox.dataset.show === 'review' && showTab(part));

const chosen = (group: string) => form.querySelector<HTMLInputElement>(`[name="${group}"]:checked`)?.value as Result | undefined;
function choose(group: string, value?: Result) {
  for (const input of form.querySelectorAll<HTMLInputElement>(`[name="${group}"]`)) input.checked = input.value === value;
}
/** Asks what to change only when something needs a change. */
function askForChanges() {
  changes.required = [chosen('lesson'), open?.exam && chosen('exam')].some((result) => result === 'back' || result === 'stop');
  byId('inbox-changes-optional').hidden = changes.required;
}
function fillIn(draft: Draft) {
  choose('lesson', draft.lesson);
  choose('exam', draft.exam);
  changes.value = draft.changes;
  name.value = saved.name;
  sent.hidden = !draft.opened;
  if (draft.opened) sentLink.href = formUrl();
  askForChanges();
}
const formUrl = () =>
  reviewFormUrl(
    { id: idOf(open!), title: open!.title, level: open!.grade ? `grade-${open!.grade}` : 'kinder' },
    { lesson: (chosen('lesson') ?? 'back') as Exclude<Result, 'skip'>, exam: (open!.exam && chosen('exam')) || 'skip', changes: changes.value, name: name.value },
  );

function remember(opened: boolean) {
  const id = idOf(open!);
  const draft: Draft = { lesson: chosen('lesson') as Draft['lesson'], exam: chosen('exam'), changes: changes.value, opened };
  if (isEmpty(draft)) delete saved.drafts[id];
  else saved.drafts[id] = draft;
  saved.name = name.value;
  save(saved);
  const link = list.querySelector(`a[href="#${id}"]`);
  link?.querySelector('.flag')?.remove();
  link?.append(...flagFor(id));
}

form.addEventListener('input', () => {
  remember(false);
  sent.hidden = true;
  askForChanges();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const url = formUrl();
  remember(true);
  sentLink.href = url;
  const after = shown.slice(shown.indexOf(open!) + 1).find((item) => !saved.drafts[idOf(item)]);
  next.hidden = !after;
  if (after) next.href = `#${idOf(after)}`;
  sent.hidden = false;
  sent.focus();
  window.open(url, '_blank', 'noopener');
});
byId('inbox-clear').addEventListener('click', () => {
  delete saved.drafts[idOf(open!)];
  save(saved);
  fillIn(emptyDraft());
  remember(false);
});

/** Follows the address: a lesson, a grade such as "#grade-1", or the list. */
function follow(byReader: boolean) {
  const id = decodeURIComponent(location.hash.slice(1));
  const option = [...grade.options].find((o) => o.value && o.value.toLowerCase().replace(' ', '-') === id);
  if (option) {
    grade.value = option.value;
    subject.value = search.value = '';
    filter();
  }
  open = lessons.find((item) => idOf(item) === id);
  for (const link of list.querySelectorAll('a')) {
    if (open && link.hash === `#${id}`) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  inbox.dataset.view = open ? 'lesson' : 'list';
  byId('inbox-empty').hidden = !!open;
  byId('inbox-open').hidden = !open;
  form.hidden = !open;
  if (!open) return;

  title.textContent = open.title;
  title.lang = open.language;
  place.textContent = placeOf(open);
  for (const button of tabs) button.hidden = button.dataset.tab === 'exam' && !open.exam;
  examResult.hidden = examResult.disabled = !open.exam;
  next.hidden = true;
  fillIn(saved.drafts[id] ?? emptyDraft());
  form.scrollTop = 0;
  preview.replaceChildren();
  showTab('lesson');
  if (!byReader) return;
  title.focus({ preventScroll: true });
  // On a phone the lesson takes the list's place, so start at its top.
  if (inbox.getBoundingClientRect().top < 0) inbox.scrollIntoView({ behavior: 'instant' });
}

function options(select: HTMLSelectElement, values: string[], value: string) {
  select.append(...[...new Set(values)].map((each) => new Option(each, each)));
  if (values.includes(value)) select.value = value;
}

async function start() {
  status.textContent = words.loading;
  try {
    const response = await fetch(new URL('search.json', home));
    if (!response.ok) throw new Error(`${response.status}`);
    lessons = ((await response.json()) as Item[]).filter((item) => !item.isExam && !item.isGame);
  } catch {
    status.textContent = words.offline;
    return;
  }
  const waiting = lessons.filter((item) => item.toReview);
  find = searchIn(waiting);
  options(grade, waiting.map((item) => item.gradeName), saved.grade);
  options(subject, waiting.map((item) => item.subject), saved.subject);
  showList();
  follow(false);

  search.addEventListener('input', filter);
  for (const select of [grade, subject]) select.addEventListener('change', filter);
  more.addEventListener('click', () => {
    const first = limit;
    limit += page;
    showList();
    list.querySelectorAll('a')[first]?.focus();
  });
  for (const button of tabs) button.addEventListener('click', () => showTab(button.dataset.tab!));
  answers.addEventListener('click', () => showAnswers(answers.getAttribute('aria-pressed') !== 'true'));
  addEventListener('hashchange', () => follow(true));
}
start();
