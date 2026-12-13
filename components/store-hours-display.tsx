"use client";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { dayNames, dayLabel, type WeeklyHours } from "../lib/opening-hours";
import { openingStatus } from "../lib/opening-status";

export default function StoreHoursDisplay({
  schedule,
  legacy,
  compact,
  initialNow,
  statusOnly = false,
}: {
  schedule?: WeeklyHours | null;
  legacy: string;
  compact: boolean;
  initialNow: string;
  statusOnly?: boolean;
}) {
  // The exact server timestamp is reused on hydration, even at an opening/midnight boundary.
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    let timer: number;
    const tick = () => {
      setNow(new Date().toISOString());
      timer = window.setTimeout(tick, 60_000 - (Date.now() % 60_000) + 25);
    };
    const refresh = () => {
      if (document.visibilityState === "visible")
        setNow(new Date().toISOString());
    };
    tick();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [initialNow]);
  const status = openingStatus(schedule, new Date(now));
  const indicator = (
    <p className="opening-status" data-state={status.state}>
      <strong className="opening-status-badge">
        <span aria-hidden="true" />
        {status.label}
      </strong>
      <span className="opening-status-detail">{status.detail}</span>
    </p>
  );
  if (statusOnly)
    return (
      <div className="current-hours current-hours-status">{indicator}</div>
    );
  // Display saved hours independently of whether a complete live status can be calculated.
  const days = Array.isArray(schedule?.days) ? schedule.days : [];
  const hasWeeklyHours = days.length > 0;
  const today = status.today === null ? "" : dayNames[status.today];
  const day = days.find((day) => day.day === status.today);
  const fallback = legacy || "Call us for current opening hours";
  const week = (
    <div className="public-hours-week">
      {hasWeeklyHours ? (
        <dl>
          {dayNames.map((name, index) => {
            const savedDay = days.find((day) => day.day === index);
            return (
              <div
                key={name}
                className={index === status.today ? "is-today" : ""}
              >
                <dt>
                  {name}
                  {index === status.today && <span> (today)</span>}
                </dt>
                <dd>
                  {savedDay
                    ? dayLabel(savedDay) || "Not provided"
                    : "Not provided"}
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <p className="hours-legacy">{fallback}</p>
      )}
      <p>India Standard Time (IST)</p>
    </div>
  );
  return (
    <div className="public-hours current-hours">
      {compact ? (
        <details className="compact-hours">
          <summary>
            <span className="hours-summary-copy">
              <span className="hours-summary-day">
                {hasWeeklyHours ? today || "Weekly schedule" : "Store schedule"}
              </span>
              <span className="hours-summary-times">
                {day
                  ? dayLabel(day) || "Not provided"
                  : hasWeeklyHours
                    ? "Hours not provided for today"
                    : fallback}
              </span>
            </span>
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          {week}
        </details>
      ) : (
        <>
          <p className="public-hours-title">Opening hours</p>
          {week}
        </>
      )}
    </div>
  );
}
