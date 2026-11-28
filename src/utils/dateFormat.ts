/**
 * The one way the app shows dates and times. The server's messages and the
 * prescription PDF use the same style, so every screen and message agrees:
 *
 *   date "28 Nov 2026" · short date "28 Nov" · weekday date "Sat, 28 Nov"
 *   time "7:00 PM"     · date and time "28 Nov 2026, 7:00 PM"
 *
 * Two kinds of value:
 * - A moment from the API (ISO string with offset, Date, or epoch ms) is shown in
 *   clinic time (Asia/Dhaka) on every phone, so a visit booked for 7:00 PM reads
 *   7:00 PM whatever timezone the phone is set to. Bangladesh is UTC+6 all year
 *   (no daylight saving since 2009), so this is a fixed shift and does not depend
 *   on the JS engine's Intl timezone data.
 * - A calendar date ("2026-11-28" from the API, or a day picked on the phone) is
 *   printed as that day, never shifted: use the `formatCalendar*` functions.
 */
import { fromLocalDateString } from './localDate';

export const CLINIC_TIME_ZONE = 'Asia/Dhaka';
export const CLINIC_UTC_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export type Moment = Date | string | number;
type Weekday = 'short' | 'long';

interface Parts {
  year: number;
  month: number; // 0-11
  day: number;
  weekday: number; // 0 = Sunday
  hour: number;
  minute: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Clinic-time parts of a moment, or null when it is not a valid moment. */
const momentParts = (value: Moment | null | undefined): Parts | null => {
  if (value === null || value === undefined || value === '') return null;
  const ms = value instanceof Date ? value.getTime() : new Date(value).getTime();
  if (Number.isNaN(ms)) return null;
  const c = new Date(ms + CLINIC_UTC_OFFSET_MS);
  return {
    year: c.getUTCFullYear(),
    month: c.getUTCMonth(),
    day: c.getUTCDate(),
    weekday: c.getUTCDay(),
    hour: c.getUTCHours(),
    minute: c.getUTCMinutes(),
  };
};

/** Parts of a calendar day: a "YYYY-MM-DD" string or a Date picked on the phone. */
const calendarParts = (value: Date | string | null | undefined): Parts | null => {
  if (!value) return null;
  const date = typeof value === 'string' ? fromLocalDateString(value.slice(0, 10)) : value;
  if (!date || Number.isNaN(date.getTime())) return null;
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
    weekday: date.getDay(),
    hour: 0,
    minute: 0,
  };
};

const dateText = (p: Parts) => `${p.day} ${MONTHS[p.month]} ${p.year}`;
const shortDateText = (p: Parts) => `${p.day} ${MONTHS[p.month]}`;
const weekdayText = (p: Parts, style: Weekday) =>
  style === 'long' ? WEEKDAYS[p.weekday] : WEEKDAYS[p.weekday].slice(0, 3);
const clockText = (hour: number, minute: number) =>
  `${hour % 12 || 12}:${pad(minute)} ${hour < 12 ? 'AM' : 'PM'}`;

// ─── Moments (shown in clinic time) ──────────────────────────────────────────

/** "28 Nov 2026" */
export const formatDate = (value: Moment | null | undefined, fallback = ''): string => {
  const p = momentParts(value);
  return p ? dateText(p) : fallback;
};

/** "28 Nov" */
export const formatShortDate = (value: Moment | null | undefined, fallback = ''): string => {
  const p = momentParts(value);
  return p ? shortDateText(p) : fallback;
};

/** "7:00 PM" */
export const formatTime = (value: Moment | null | undefined, fallback = ''): string => {
  const p = momentParts(value);
  return p ? clockText(p.hour, p.minute) : fallback;
};

/** "28 Nov 2026, 7:00 PM" */
export const formatDateTime = (value: Moment | null | undefined, fallback = ''): string => {
  const p = momentParts(value);
  return p ? `${dateText(p)}, ${clockText(p.hour, p.minute)}` : fallback;
};

/** "Sat" or "Saturday" */
export const formatWeekday = (
  value: Moment | null | undefined,
  style: Weekday = 'short',
  fallback = '',
): string => {
  const p = momentParts(value);
  return p ? weekdayText(p, style) : fallback;
};

/** "Sat, 28 Nov" (or "Saturday, 28 Nov") */
export const formatWeekdayDate = (
  value: Moment | null | undefined,
  style: Weekday = 'short',
  fallback = '',
): string => {
  const p = momentParts(value);
  return p ? `${weekdayText(p, style)}, ${shortDateText(p)}` : fallback;
};

/** The clinic calendar day of a moment, "YYYY-MM-DD". */
export const clinicDay = (value: Moment, offsetDays = 0): string => {
  const ms = value instanceof Date ? value.getTime() : new Date(value).getTime();
  const p = momentParts(ms + offsetDays * DAY_MS);
  return p ? `${p.year}-${pad(p.month + 1)}-${pad(p.day)}` : '';
};

/** Whether two moments fall on the same clinic calendar day. */
export const isSameClinicDay = (a: Moment, b: Moment): boolean =>
  clinicDay(a) !== '' && clinicDay(a) === clinicDay(b);

// ─── Calendar days (printed as the day itself, never shifted) ────────────────

/** "28 Nov 2026" */
export const formatCalendarDate = (
  value: Date | string | null | undefined,
  fallback = '',
): string => {
  const p = calendarParts(value);
  return p ? dateText(p) : fallback;
};

/** "28 Nov" */
export const formatCalendarShortDate = (
  value: Date | string | null | undefined,
  fallback = '',
): string => {
  const p = calendarParts(value);
  return p ? shortDateText(p) : fallback;
};

/** "Sat" or "Saturday" */
export const formatCalendarWeekday = (
  value: Date | string | null | undefined,
  style: Weekday = 'short',
  fallback = '',
): string => {
  const p = calendarParts(value);
  return p ? weekdayText(p, style) : fallback;
};

/** "Sat, 28 Nov" */
export const formatCalendarWeekdayDate = (
  value: Date | string | null | undefined,
  fallback = '',
): string => {
  const p = calendarParts(value);
  return p ? `${weekdayText(p, 'short')}, ${shortDateText(p)}` : fallback;
};

// ─── Wall-clock labels ───────────────────────────────────────────────────────

/**
 * A clock label that is already in clinic time ("19:00", "19:00:00", "07:00 PM",
 * "7:00 pm"), e.g. a booking slot or a dose time, as "7:00 PM". Anything else is
 * returned unchanged.
 */
export const formatClock = (label: string | null | undefined, fallback = ''): string => {
  if (!label) return fallback;
  const match = /^\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*([AaPp][Mm])?\s*$/.exec(label);
  if (!match) return label;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3]?.toUpperCase();
  if (period) {
    if (hour < 1 || hour > 12) return label;
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
  }
  if (hour > 23 || minute > 59) return label;
  return clockText(hour, minute);
};
