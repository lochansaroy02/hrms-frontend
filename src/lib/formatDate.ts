/**
 * Formats a stored date string for display as "08 Jan 1997".
 *
 * The data holds dates in two shapes — a plain "YYYY-MM-DD" and a full ISO
 * timestamp like "1997-01-08T00:00:00.000Z". Both are formatted from their
 * calendar date only, with no timezone conversion, so the day never shifts.
 * Anything that isn't a recognisable date is returned unchanged, so no value
 * is ever lost.
 */
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(value: unknown): string {
    if (value === null || value === undefined) return "";
    const raw = String(value).trim();
    if (!raw) return "";

    // Take the leading YYYY-MM-DD, whether or not a time part follows.
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return raw;

    const [, y, m, d] = match;
    const month = Number(m);
    const day = Number(d);
    if (month < 1 || month > 12 || day < 1 || day > 31) return raw;

    return `${d} ${MONTHS[month - 1]} ${y}`;
}
