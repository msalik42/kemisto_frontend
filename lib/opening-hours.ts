export const dayNames = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
export type HoursPeriod = { open: string; close: string; nextDay: boolean };
export type WeeklyHours = {
  timezone: "Asia/Kolkata";
  days: {
    day: number;
    status: "open" | "closed" | "24hours";
    periods: HoursPeriod[];
  }[];
};
export function timeLabel(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${hour < 12 ? "am" : "pm"}`;
}
export function dayLabel(day: WeeklyHours["days"][number]) {
  return day.status === "closed"
    ? "Closed"
    : day.status === "24hours"
      ? "Open 24 hours"
      : day.periods
          .map(
            (slot) =>
              timeLabel(slot.open) +
              " - " +
              timeLabel(slot.close) +
              (slot.nextDay ? " (next day)" : ""),
          )
          .join(", ");
}
