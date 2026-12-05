import test from 'node:test';
import assert from 'node:assert/strict';
import { TermCalendarManager } from '../src/lib/termCalendar';

test('getPeriodProgress reports exact progress for Dec 2, 2026 in Third Term 2026', () => {
  const dec2 = new Date(2026, 11, 2, 12, 0, 0);
  const progress = TermCalendarManager.getPeriodProgress(dec2);

  assert.equal(progress.isHoliday, false);
  assert.equal(progress.period.name, 'Third Term 2026');
  assert.equal(progress.period.startDate, '2026-09-07');
  assert.equal(progress.period.endDate, '2026-12-03');
  assert.equal(progress.totalDays, 88);
  assert.equal(progress.elapsedDays, 87);
  assert.equal(progress.daysRemaining, 1);
  assert.equal(progress.progressPercent, 99);
  assert.equal(progress.nextTermStart, '2027-01-11');
});

test('getPeriodProgress reports start and mid-term boundaries accurately', () => {
  const termStart = new Date(2026, 8, 7, 9, 0, 0);
  const startProgress = TermCalendarManager.getPeriodProgress(termStart);
  assert.equal(startProgress.elapsedDays, 1);
  assert.equal(startProgress.daysRemaining, 87);
  assert.equal(startProgress.progressPercent, 1);

  const termEnd = new Date(2026, 11, 3, 18, 0, 0);
  const endProgress = TermCalendarManager.getPeriodProgress(termEnd);
  assert.equal(endProgress.elapsedDays, 88);
  assert.equal(endProgress.daysRemaining, 0);
  assert.equal(endProgress.progressPercent, 100);
});

test('getPeriodProgress reports holiday period progress after Third Term ends', () => {
  const dec10 = new Date(2026, 11, 10, 12, 0, 0);
  const progress = TermCalendarManager.getPeriodProgress(dec10);

  assert.equal(progress.isHoliday, true);
  assert.equal(progress.period.name, 'Holiday Break (End of Year)');
  assert.equal(progress.period.startDate, '2026-12-03');
  assert.equal(progress.period.endDate, '2027-01-11');
  assert.equal(progress.nextTermStart, '2027-01-11');
  assert.ok(progress.progressPercent > 0 && progress.progressPercent < 100);
  assert.ok(progress.daysRemaining > 0);
});
