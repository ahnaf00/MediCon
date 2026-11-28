import {
  clinicDay,
  formatCalendarDate,
  formatCalendarShortDate,
  formatCalendarWeekday,
  formatCalendarWeekdayDate,
  formatClock,
  formatDate,
  formatDateTime,
  formatShortDate,
  formatTime,
  formatWeekday,
  formatWeekdayDate,
  isSameClinicDay,
} from '../dateFormat';

// One style everywhere, in clinic (Dhaka, UTC+6) time on any phone timezone.
describe('moments from the API are shown in Dhaka time', () => {
  const visit = '2026-11-28T13:00:00Z'; // 7:00 PM in Dhaka

  it('formats date, time and both together', () => {
    expect(formatDate(visit)).toBe('28 Nov 2026');
    expect(formatShortDate(visit)).toBe('28 Nov');
    expect(formatTime(visit)).toBe('7:00 PM');
    expect(formatDateTime(visit)).toBe('28 Nov 2026, 7:00 PM');
    expect(formatWeekday(visit)).toBe('Sat');
    expect(formatWeekday(visit, 'long')).toBe('Saturday');
    expect(formatWeekdayDate(visit)).toBe('Sat, 28 Nov');
  });

  it('reads the same for any offset the API sends', () => {
    expect(formatDateTime('2026-11-28T19:00:00+06:00')).toBe('28 Nov 2026, 7:00 PM');
    expect(formatDateTime(new Date(visit))).toBe('28 Nov 2026, 7:00 PM');
    expect(formatDateTime(Date.parse(visit))).toBe('28 Nov 2026, 7:00 PM');
  });

  it('moves to the next Dhaka day at 18:00 UTC', () => {
    expect(formatDate('2026-11-28T17:59:00Z')).toBe('28 Nov 2026');
    expect(formatDateTime('2026-11-28T18:00:00Z')).toBe('29 Nov 2026, 12:00 AM');
    expect(clinicDay('2026-11-28T18:00:00Z')).toBe('2026-11-29');
    expect(clinicDay('2026-11-28T18:00:00Z', -1)).toBe('2026-11-28');
    expect(isSameClinicDay('2026-11-28T00:30:00Z', '2026-11-28T17:00:00Z')).toBe(true);
    expect(isSameClinicDay('2026-11-28T17:00:00Z', '2026-11-28T18:30:00Z')).toBe(false);
  });

  it('uses 12-hour time without a leading zero', () => {
    expect(formatTime('2026-11-28T03:05:00Z')).toBe('9:05 AM');
    expect(formatTime('2026-11-28T06:00:00Z')).toBe('12:00 PM');
    expect(formatTime('2026-11-27T18:30:00Z')).toBe('12:30 AM');
  });

  it('returns the fallback for a missing or invalid value', () => {
    expect(formatDate(null)).toBe('');
    expect(formatDate(undefined, 'in 30 days')).toBe('in 30 days');
    expect(formatTime('not a date', '-')).toBe('-');
  });
});

describe('calendar days are printed as that day', () => {
  it('formats YYYY-MM-DD strings and picked days without shifting', () => {
    expect(formatCalendarDate('2026-09-17')).toBe('17 Sep 2026');
    expect(formatCalendarShortDate('2026-09-17')).toBe('17 Sep');
    expect(formatCalendarWeekday('2026-11-28')).toBe('Sat');
    expect(formatCalendarWeekdayDate('2026-11-28')).toBe('Sat, 28 Nov');
    expect(formatCalendarDate(new Date(2026, 0, 1))).toBe('1 Jan 2026');
    expect(formatCalendarDate('2026-02-30', '—')).toBe('—');
  });
});

describe('clock labels', () => {
  it('turns any slot or dose label into the same 12-hour style', () => {
    expect(formatClock('19:00')).toBe('7:00 PM');
    expect(formatClock('08:30:00')).toBe('8:30 AM');
    expect(formatClock('07:00 PM')).toBe('7:00 PM');
    expect(formatClock('12:00 AM')).toBe('12:00 AM');
    expect(formatClock('00:15')).toBe('12:15 AM');
    expect(formatClock('12:00')).toBe('12:00 PM');
  });

  it('leaves anything else alone', () => {
    expect(formatClock(undefined, 'Not set')).toBe('Not set');
    expect(formatClock('soon')).toBe('soon');
    expect(formatClock('25:00')).toBe('25:00');
  });
});
