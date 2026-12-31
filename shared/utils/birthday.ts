const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const monthOptions = [{ value: '', label: 'Month' }, ...MONTHS.map((label, n) => ({ value: String(n + 1), label }))];
export const dayOptions = (month: string) => [
  { value: '', label: 'Day' },
  ...Array.from({ length: month ? DAYS_IN[Number(month) - 1] : 31 }, (_, n) => ({ value: String(n + 1), label: String(n + 1) })),
];
export const monthName = (month: number | null) => (month ? MONTHS[month - 1] : undefined);
/** True when only one of the two is chosen. */
export const halfBirthday = (month: string, day: string) => !month !== !day;
/** A day the new month does not have (such as 31 April) is cleared. */
export const fitDay = (month: string, day: string) => (month && Number(day) > DAYS_IN[Number(month) - 1] ? '' : day);
