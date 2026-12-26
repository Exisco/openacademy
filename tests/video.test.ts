import { expect, it } from 'vitest';
import { pieceOf } from '../src/api/video';

it.each([
  ['bytes=0-1', { from: 0, to: 1 }],
  ['bytes=40-', { from: 40, to: 99 }],
  ['bytes=40-900', { from: 40, to: 99 }],
  ['bytes=-10', { from: 90, to: 99 }],
  ['bytes=-900', { from: 0, to: 99 }],
  ['bytes=100-', null],
  [null, 'whole'],
  ['bytes=-', 'whole'],
  ['bytes=9-3', 'whole'],
  ['bytes=0-1,5-6', 'whole'],
  ['lines=0-1', 'whole'],
])('%s of a 100-byte video is %o', (range, piece) => {
  expect(pieceOf(range, 100)).toEqual(piece);
});
