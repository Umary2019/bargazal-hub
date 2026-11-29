import type { InvitationConfig } from "./types";

type DateTimePart = "year" | "month" | "day" | "hour" | "minute" | "second";
const DEFAULT_TIME_ZONE = "Africa/Lagos";

function getNumericParts(formatter: Intl.DateTimeFormat, date: Date): Record<DateTimePart, number> {
  const parts = formatter.formatToParts(date);
  const part = (type: DateTimePart) => Number(parts.find((item) => item.type === type)?.value);
  return {
    year: part("year"),
    month: part("month"),
    day: part("day"),
    hour: part("hour"),
    minute: part("minute"),
    second: part("second"),
  };
}

export function getInvitationDate(
  config: Pick<InvitationConfig, "event_date" | "start_time" | "event_timezone">,
): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(config.event_date)) return null;
  const startTime = config.start_time || "00:00";
  if (!/^\d{2}:\d{2}$/.test(startTime)) return null;
  const [year, month, day] = config.event_date.split("-").map(Number);
  const [hour, minute] = startTime.split(":").map(Number);
  if (![year, month, day, hour, minute].every(Number.isFinite)) return null;
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  if (
    calendarDate.getUTCFullYear() !== year ||
    calendarDate.getUTCMonth() !== month - 1 ||
    calendarDate.getUTCDate() !== day ||
    hour < 0 ||
    hour > 23 ||
    minute < 0 ||
    minute > 59
  ) {
    return null;
  }

  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  const timeZone = getValidTimeZone(config.event_timezone);
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  let timestamp = targetAsUtc;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const zoned = getNumericParts(formatter, new Date(timestamp));
    const zonedAsUtc = Date.UTC(
      zoned.year,
      zoned.month - 1,
      zoned.day,
      zoned.hour,
      zoned.minute,
      zoned.second,
    );
    timestamp += targetAsUtc - zonedAsUtc;
  }
  const result = new Date(timestamp);
  const resolved = getNumericParts(formatter, result);
  if (
    resolved.year !== year ||
    resolved.month !== month ||
    resolved.day !== day ||
    resolved.hour !== hour ||
    resolved.minute !== minute
  ) {
    return null;
  }
  return Number.isNaN(result.getTime()) ? null : result;
}

export function formatInvitationDate(date: Date, timeZone = "Africa/Lagos"): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: getValidTimeZone(timeZone),
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getValidTimeZone(timeZone?: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone });
    return timeZone || DEFAULT_TIME_ZONE;
  } catch {
    return DEFAULT_TIME_ZONE;
  }
}

export function getCountdownParts(milliseconds: number) {
  const remaining = Math.max(0, Math.floor(milliseconds / 1000));
  const days = Math.floor(remaining / 86_400);
  const hours = Math.floor((remaining % 86_400) / 3_600);
  const minutes = Math.floor((remaining % 3_600) / 60);
  const seconds = remaining % 60;
  return { days, hours, minutes, seconds, isPast: milliseconds <= 0 };
}
