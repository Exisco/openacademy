/** The search window. It is made on the first tap, so pages stay light for readers who never search. */
import { icons } from '../components/icons';
import type { SiteLanguage } from '../curriculum/levels';
import { searchIn, type Found, type Item } from './match';

const words = {
  en: {
    label: 'Search lessons', close: 'Close', exam: 'Practice exam', game: 'Game', loading: 'Getting the lessons ready…',
    hint: 'Type a topic, a subject, a grade or a term. For example: shapes, or Grade 3 science.',
    none: 'Try another word, such as a topic, a subject or a grade. For example: shapes, or Grade 3 science.',
    offline: 'Connect to the internet, then type again to search.',
    found: (n: number) => (n === 1 ? '1 result' : `${n} results`), near: (n: number) => (n === 1 ? '1 close match' : `${n} close matches`),
  },
  fil: {
    label: 'Maghanap ng aralin', close: 'Isara', exam: 'Pagsusulit', game: 'Laro', loading: 'Inihahanda ang mga aralin…',
    hint: 'Mag-type ng paksa, asignatura, grade o termino. Halimbawa: shapes, o Grade 3 agham.',
    none: 'Subukan ang ibang salita, tulad ng paksa, asignatura o grade. Halimbawa: shapes, o Grade 3 agham.',
    offline: 'Kumonekta sa internet, saka mag-type ulit para maghanap.',
    found: (n: number) => `${n} resulta`, near: (n: number) => `${n} malapit na resulta`,
  },
  ceb: {
    label: 'Pangita og leksyon', close: 'Isira', exam: 'Pasulit', game: 'Dula', loading: 'Giandam ang mga leksyon…',
    hint: 'Pag-type og hilisgutan, asignatura, grade o termino. Pananglitan: shapes, o Grade 3 siyensya.',
    none: 'Sulayi ang laing pulong, sama sa hilisgutan, asignatura o grade. Pananglitan: shapes, o Grade 3 siyensya.',
    offline: 'Pagkonek sa internet, unya pag-type pag-usab aron mangita.',
    found: (n: number) => `${n} ka resulta`, near: (n: number) => `${n} ka duol nga resulta`,
  },
}[document.documentElement.lang as SiteLanguage];

/** Every address starts from the home page of the reader's language. In the preview, that names its index.html. */
const home = document.querySelector<HTMLAnchorElement>('#home')!.href;
const address = (path: string) => new URL(path + (home.endsWith('index.html') ? 'index.html' : ''), home).href;

function make<K extends keyof HTMLElementTagNameMap>(tag: K, set: Record<string, unknown> = {}, ...inside: (Node | string)[]) {
  const element = Object.assign(document.createElement(tag), set);
  element.append(...inside);
  return element;
}

const input = make('input', { type: 'search', className: 'input', autocomplete: 'off', enterKeyHint: 'search', maxLength: 80 });
input.setAttribute('aria-label', words.label);
input.placeholder = words.label;
const close = make('button', { type: 'button', className: 'btn btn-ghost' });
close.setAttribute('aria-label', words.close);
close.innerHTML = `<svg class="icon" viewBox="${icons.x.viewBox}" aria-hidden="true">${icons.x.body}</svg>`;
const form = make('form', {}, input, close);
const status = make('p', { className: 'search-status' });
status.setAttribute('role', 'status');
const list = make('ul');
const dialog = make('dialog', { className: 'window search no-print' }, form, status, list);
dialog.setAttribute('aria-label', words.label);
document.body.append(dialog);

function row(item: Item) {
  const link = make('a', { className: 'card-link', href: address(item.path), lang: item.language }, item.title);
  const places = [item.gradeName, item.termName, item.subject, item.isExam && words.exam, item.isGame && words.game].filter((place) => !!place) as string[];
  const li = make('li', {}, make('h2', { className: 'card-title' }, link), make('p', { className: 'search-place' }, ...places.map((place) => make('span', { className: 'flag' }, place))));
  if (item.about) li.append(make('p', { className: 'card-desc', lang: item.language }, item.about));
  if (item.exam) {
    const exam = make('a', { className: 'link', href: address(item.exam) }, words.exam);
    exam.setAttribute('aria-label', `${words.exam}: ${item.title}`);
    li.append(exam);
  }
  return li;
}

let search: Promise<(query: string) => Found> | undefined;
/** Loads the list once, and tries again after a failure. */
const ready = () =>
  (search ??= fetch(new URL('search.json', home))
    .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`${response.status}`))))
    .then((items: Item[]) => searchIn(items))
    .catch((error) => {
      search = undefined;
      throw error;
    }));

async function show() {
  const query = input.value.trim();
  if (query.length < 2) {
    list.replaceChildren();
    status.textContent = words.hint;
    return;
  }
  if (!search) status.textContent = words.loading;
  try {
    const find = await ready();
    if (query !== input.value.trim()) return; // More was typed meanwhile, and that search shows its own.
    const { items, close } = find(query);
    list.replaceChildren(...items.map(row));
    list.scrollTop = 0;
    status.textContent = items.length ? (close ? words.near : words.found)(items.length) : words.none;
  } catch {
    list.replaceChildren();
    status.textContent = words.offline;
  }
}

input.addEventListener('input', show);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  // Also puts a phone's keyboard away.
  list.querySelector('a')?.focus();
});
close.addEventListener('click', () => dialog.close());
// The window itself is only its edge and what is around it. Everything inside is another element.
dialog.addEventListener('click', (event) => event.target === dialog && dialog.close());

export function open() {
  if (dialog.open) return;
  dialog.showModal();
  input.focus();
  input.select();
  ready().catch(() => {});
  show();
}
