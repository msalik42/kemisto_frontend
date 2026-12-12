import { ChevronDown } from "lucide-react";
import { dayNames, dayLabel, type WeeklyHours } from "../lib/opening-hours";
export default function StoreHours({
  schedule,
  legacy,
  compact = false,
}: {
  schedule?: WeeklyHours | null;
  legacy: string;
  compact?: boolean;
}) {
  if (!schedule)
    return (
      <p className="hours-legacy">
        {legacy || "Call us for current opening hours"}
      </p>
    );
  const today = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
  }).format(new Date());
  const day = schedule.days.find((day) => dayNames[day.day] === today);
  const week = (
    <div className="public-hours-week">
      <dl>
        {schedule.days.map((day) => (
          <div
            key={day.day}
            className={dayNames[day.day] === today ? "is-today" : ""}
          >
            <dt>
              {dayNames[day.day]}
              {dayNames[day.day] === today && <span> (today)</span>}
            </dt>
            <dd>{dayLabel(day)}</dd>
          </div>
        ))}
      </dl>
      <p>India Standard Time (IST)</p>
    </div>
  );
  return compact ? (
    <details className="public-hours compact-hours">
      <summary>
        <span>
          {day ? today + ": " + dayLabel(day) : "View weekly opening hours"}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </summary>
      {week}
    </details>
  ) : (
    <div className="public-hours">
      <p className="public-hours-title">Opening hours</p>
      {week}
    </div>
  );
}
