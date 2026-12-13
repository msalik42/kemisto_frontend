import { dayNames, timeLabel, type WeeklyHours } from "./opening-hours";

const DAY = 1440;
const WEEK = DAY * 7;
export type OpeningStatus = {
  state: "open" | "closed" | "unknown";
  label: string;
  detail: string;
  today: number | null;
};
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  weekday: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Regular weekly hours, evaluated in IST. Intervals include opening, exclude closing. */
export function openingStatus(
  schedule: WeeklyHours | null | undefined,
  now = new Date(),
): OpeningStatus {
  const unknown = (today: number | null): OpeningStatus => ({
    state: "unknown",
    label: "Hours not confirmed",
    detail: "Call the pharmacy for current opening hours.",
    today,
  });
  if (!Number.isFinite(now.getTime())) return unknown(null);
  const parts = clock.formatToParts(now);
  const part = (name: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === name)?.value || "";
  const today = dayNames.indexOf(part("weekday"));
  const current =
    today * DAY + Number(part("hour")) * 60 + Number(part("minute"));
  if (
    !schedule ||
    schedule.timezone !== "Asia/Kolkata" ||
    !Array.isArray(schedule.days) ||
    schedule.days.length !== 7 ||
    new Set(schedule.days.map((d) => d.day)).size !== 7
  )
    return unknown(today);
  const intervals: { start: number; end: number }[] = [];
  for (const day of schedule.days) {
    if (!Number.isInteger(day.day) || day.day < 0 || day.day > 6)
      return unknown(today);
    if (day.status === "closed") continue;
    if (day.status === "24hours") {
      intervals.push({ start: day.day * DAY, end: (day.day + 1) * DAY });
      continue;
    }
    if (
      day.status !== "open" ||
      !Array.isArray(day.periods) ||
      !day.periods.length
    )
      return unknown(today);
    for (const period of day.periods) {
      const validTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
      if (!validTime.test(period.open) || !validTime.test(period.close))
        return unknown(today);
      const minutes = (time: string) =>
        Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
      const open = minutes(period.open),
        close = minutes(period.close);
      if (
        (!period.nextDay && close <= open) ||
        (period.nextDay && close >= open)
      )
        return unknown(today);
      intervals.push({
        start: day.day * DAY + open,
        end: day.day * DAY + close + (period.nextDay ? DAY : 0),
      });
    }
  }
  // Repeat the week to cover Sunday spillover and the next scheduled opening.
  const repeated = [-WEEK, 0, WEEK, WEEK * 2]
    .flatMap((offset) =>
      intervals.map((slot) => ({
        start: slot.start + offset,
        end: slot.end + offset,
      })),
    )
    .sort((a, b) => a.start - b.start);
  const merged: typeof intervals = [];
  for (const slot of repeated) {
    const previous = merged.at(-1);
    if (previous && slot.start <= previous.end)
      previous.end = Math.max(previous.end, slot.end);
    else merged.push({ ...slot });
  }
  const boundary = (verb: "Opens" | "Closes", minute: number) => {
    const daysAhead = Math.floor(minute / DAY) - today;
    const time = minute % DAY;
    const label = timeLabel(
      `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(time % 60).padStart(2, "0")}`,
    );
    if (daysAhead === 0) return `${verb} at ${label}`;
    if (daysAhead === 1) return `${verb} at ${label} tomorrow`;
    return `${verb} ${dayNames[Math.floor(minute / DAY) % 7]} at ${label}`;
  };
  const active = merged.find(
    (slot) => slot.start <= current && current < slot.end,
  );
  if (active)
    return {
      state: "open",
      label: "Open now",
      detail:
        active.end - active.start >= WEEK
          ? "Open 24 hours, every day"
          : boundary("Closes", active.end),
      today,
    };
  const next = merged.find((slot) => slot.start > current);
  return {
    state: "closed",
    label: "Closed",
    detail: next
      ? boundary("Opens", next.start)
      : "No scheduled opening this week.",
    today,
  };
}
