const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const ts = require("typescript");
Module._extensions[".ts"] = (module, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
};
Module._extensions[".tsx"] = Module._extensions[".ts"];
const { openingStatus } = require("../lib/opening-status.ts");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const StoreHoursDisplay =
  require("../components/store-hours-display.tsx").default;
const empty = () => ({
  timezone: "Asia/Kolkata",
  days: Array.from({ length: 7 }, (_, day) => ({
    day,
    status: "closed",
    periods: [],
  })),
});
const period = (open, close, nextDay = false) => ({ open, close, nextDay });
const at = (hours, iso) => openingStatus(hours, new Date(iso));
function open(hours, day, ...periods) {
  hours.days[day] = { day, status: "open", periods };
  return hours;
}

test("IST opening is inclusive, closing exclusive, independent of the server timezone", () => {
  const h = open(empty(), 0, period("09:00", "21:00"));
  assert.equal(at(h, "2026-12-14T03:29:59Z").state, "closed");
  assert.equal(at(h, "2026-12-14T03:30:00Z").state, "open");
  assert.equal(at(h, "2026-12-14T15:29:59Z").detail, "Closes at 9:00 pm");
  assert.equal(at(h, "2026-12-14T15:30:00Z").state, "closed");
  assert.equal(at(h, "2026-12-13T20:00:00Z").today, 0);
});
test("split shifts show closed during the break and the next opening today", () => {
  const h = open(
    empty(),
    0,
    period("09:00", "13:00"),
    period("16:00", "21:00"),
  );
  const status = at(h, "2026-12-14T08:30:00Z");
  assert.equal(status.label, "Closed");
  assert.equal(status.detail, "Opens at 4:00 pm");
  assert.equal(at(h, "2026-12-14T10:30:00Z").state, "open");
});
test("overnight Sunday hours remain open on a closed Monday until their closing boundary", () => {
  const h = open(empty(), 6, period("22:00", "02:00", true));
  assert.equal(at(h, "2026-12-13T20:29:59Z").state, "open");
  assert.equal(at(h, "2026-12-13T20:29:59Z").detail, "Closes at 2:00 am");
  assert.equal(at(h, "2026-12-13T20:30:00Z").state, "closed");
  assert.equal(
    at(h, "2026-12-13T20:30:00Z").detail,
    "Opens Sunday at 10:00 pm",
  );
});
test("adjacent overnight and next-day periods report the actual continuous closing time", () => {
  const h = open(
    open(empty(), 0, period("22:00", "02:00", true)),
    1,
    period("02:00", "06:00"),
  );
  assert.equal(
    at(h, "2026-12-14T18:00:00Z").detail,
    "Closes at 6:00 am tomorrow",
  );
  assert.equal(at(h, "2026-12-15T00:30:00Z").state, "closed");
});
test("24-hour days and all-week service do not invent a closing time", () => {
  const h = empty();
  h.days[0] = { day: 0, status: "24hours", periods: [] };
  assert.equal(
    at(h, "2026-12-14T12:00:00Z").detail,
    "Closes at 12:00 am tomorrow",
  );
  h.days.forEach((day) => (day.status = "24hours"));
  assert.equal(
    at(h, "2026-12-13T20:00:00Z").detail,
    "Open 24 hours, every day",
  );
});
test("next opening can be tomorrow or later in the weekly schedule", () => {
  const h = open(empty(), 2, period("10:00", "18:00"));
  assert.equal(
    at(h, "2026-12-15T04:00:00Z").detail,
    "Opens at 10:00 am tomorrow",
  );
  assert.equal(
    at(h, "2026-12-14T04:00:00Z").detail,
    "Opens Wednesday at 10:00 am",
  );
  assert.equal(
    at(empty(), "2026-12-14T04:00:00Z").detail,
    "No scheduled opening this week.",
  );
});
test("missing schedules and invalid data stay unknown rather than giving a false opening status", () => {
  assert.equal(at(null, "2026-12-14T04:00:00Z").state, "unknown");
  assert.equal(
    at({ timezone: "Asia/Kolkata", days: [] }, "2026-12-14T04:00:00Z").state,
    "unknown",
  );
  assert.equal(
    at(open(empty(), 0, period("25:00", "26:00")), "2026-12-14T04:00:00Z")
      .state,
    "unknown",
  );
  assert.equal(openingStatus(empty(), new Date("invalid")).state, "unknown");
});
test("server-rendered opening status is separate from compact and weekly opening hours", () => {
  const props = {
    schedule: open(empty(), 0, period("09:00", "21:00")),
    legacy: "",
    compact: true,
    initialNow: "2026-12-14T04:00:00Z",
  };
  const status = renderToStaticMarkup(
    React.createElement(StoreHoursDisplay, { ...props, statusOnly: true }),
  );
  assert(status.includes("Open now"));
  assert(status.includes("Closes at 9:00 pm"));
  assert(!status.includes("<details"));
  for (const compact of [false, true]) {
    const hours = renderToStaticMarkup(
      React.createElement(StoreHoursDisplay, { ...props, compact }),
    );
    assert(!hours.includes("opening-status-badge"));
    assert(!hours.includes("Open now"));
    assert(hours.includes("9:00 am - 9:00 pm"));
    assert(hours.includes("Monday"));
  }
});
test("saved weekly hours remain visible when the live status cannot be calculated", () => {
  const schedule = {
    timezone: "Asia/Kolkata",
    days: [{ day: 0, status: "open", periods: [period("09:00", "21:00")] }],
  };
  assert.equal(at(schedule, "2026-12-14T04:00:00Z").state, "unknown");
  const html = renderToStaticMarkup(
    React.createElement(StoreHoursDisplay, {
      schedule,
      legacy: "",
      compact: true,
      initialNow: "2026-12-14T04:00:00Z",
    }),
  );
  assert(html.includes("<details"));
  assert(html.includes("<summary>"));
  assert(html.includes("Monday"));
  assert(html.includes("9:00 am - 9:00 pm"));
  assert(html.includes("Not provided"));
  assert(!html.includes("opening-status-badge"));
});
test("legacy opening hours also have an accessible expandable schedule without inventing a week", () => {
  const html = renderToStaticMarkup(
    React.createElement(StoreHoursDisplay, {
      schedule: null,
      legacy: "Monday to Saturday, 9 am to 9 pm",
      compact: true,
      initialNow: "2026-12-14T04:00:00Z",
    }),
  );
  assert(html.includes("<details"));
  assert(html.includes("<summary>"));
  assert(html.includes("Monday to Saturday, 9 am to 9 pm"));
  assert(!html.includes("<dt>"));
  assert(!html.includes("opening-status-badge"));
});
