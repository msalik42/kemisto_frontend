import StoreHoursDisplay from "./store-hours-display";
import type { WeeklyHours } from "../lib/opening-hours";

export default function StoreHours({
  schedule,
  legacy,
  compact = false,
  statusOnly = false,
}: {
  schedule?: WeeklyHours | null;
  legacy: string;
  compact?: boolean;
  statusOnly?: boolean;
}) {
  return (
    <StoreHoursDisplay
      schedule={schedule}
      legacy={legacy}
      compact={compact}
      statusOnly={statusOnly}
      initialNow={new Date().toISOString()}
    />
  );
}
