// Calendar dates follow the browser's local timezone. A day can span 23 or 25
// elapsed hours, so advance the calendar date before converting to UTC.
export function reportInterval(startDate: string, endDate: string) {
  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(endDate + 'T00:00:00');
  end.setDate(end.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}
