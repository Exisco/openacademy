import { expect, it } from 'vitest';
import { isSnowSeason } from '../src/components/snow';

it('snows from 1 December to Three Kings, and on no other day', () => {
  const day = (month: number, date: number) => isSnowSeason(new Date(2026, month - 1, date, 12));
  expect([day(12, 1), day(12, 31), day(1, 1), day(1, 6)]).toEqual([true, true, true, true]);
  expect([day(11, 30), day(1, 7), day(6, 15)]).toEqual([false, false, false]);
});
