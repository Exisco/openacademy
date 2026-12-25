/** GitHub ignores a form with a fault and a link to a field that isn't there, without telling anyone. */
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { plannedLessons } from '../src/curriculum/catalogue';
import { forms, formUrl, lessonFormUrl } from '../src/review/issues';

interface Field { type: string; id?: string; attributes: { label?: string; value?: string; options?: (string | { label: string })[] } }
const folder = '.github/ISSUE_TEMPLATE';
const read = (file: string) => parse(readFileSync(`${folder}/${file}`, 'utf8')) as { name: string; description: string; title: string; labels: string[]; body: Field[] };

it('every form has a link, and every link a form', () =>
  expect(Object.values(forms).map((f) => f.file as string).sort()).toEqual(readdirSync(folder).filter((f) => f !== 'config.yml').sort()));

describe.each(Object.values(forms))('$file', ({ file, title }) => {
  const form = read(file);
  const fields = form.body.filter((f) => f.type !== 'markdown');

  it('has what GitHub asks of a form', () => {
    expect(form.name && form.description).toBeTruthy();
    expect(form.title).toBe(title);
    expect(form.labels).toHaveLength(1);
    for (const { type, attributes } of form.body) {
      expect(['markdown', 'input', 'textarea', 'dropdown', 'checkboxes']).toContain(type);
      expect(type === 'markdown' ? attributes.value : attributes.label).toBeTruthy();
      if (type === 'dropdown') expect(new Set(attributes.options).size).toBe(attributes.options!.length);
    }
    for (const key of [(f: Field) => f.id, (f: Field) => f.attributes.label]) expect(new Set(fields.map(key)).size).toBe(fields.length);
  });

  it('says that everyone can read it', () => expect(form.body[0].attributes.value).toContain('Everyone can read'));
});

it.each(['mistake', 'review'] as const)('a "%s" link fills in the lesson, in a field that takes text', (kind) => {
  const plan = plannedLessons.find((p) => p.id === 'count-to-100')!;
  const { searchParams } = new URL(lessonFormUrl(kind, plan));
  expect(searchParams.get('template')).toBe(forms[kind].file);
  expect(searchParams.get('lesson')).toContain('/lessons/count-to-100/');
  expect(read(forms[kind].file).body.find((f) => f.id === 'lesson')?.type).toBe('input');
});

it('a plain link opens the form', () => expect(formUrl('reviewer')).toMatch(/\/issues\/new\?template=3-reviewer\.yml$/));
