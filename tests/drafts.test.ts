import { describe, expect, it } from 'vitest';
import { emptyDraft, isEmpty, readSaved } from '../src/review/drafts';

const nothing = { grade: '', subject: '', name: '', drafts: {} };

describe('reviews begun on this device', () => {
  it('come back as they were left', () => {
    const saved = { grade: 'Grade 1', subject: '', name: 'Ma. Santos', drafts: { 'count-to-100': { lesson: 'back', exam: 'skip', changes: 'Step 2', opened: true } } };
    expect(readSaved(JSON.stringify(saved))).toEqual(saved);
  });
  it.each([null, '', '{', '[]', '7', '{"drafts":[1],"grade":4}'])('read %j as nothing saved', (json) => expect(readSaved(json)).toEqual(nothing));
  it('drop answers that the form has no choice for', () =>
    expect(readSaved('{"drafts":{"a":{"lesson":"skip","exam":"toString"},"b":3}}').drafts).toEqual({ a: { lesson: undefined, exam: undefined, changes: '', opened: false } }));
  it('are empty until something is answered', () => {
    expect(isEmpty(emptyDraft())).toBe(true);
    expect(isEmpty({ ...emptyDraft(), exam: 'approve' })).toBe(false);
  });
});
