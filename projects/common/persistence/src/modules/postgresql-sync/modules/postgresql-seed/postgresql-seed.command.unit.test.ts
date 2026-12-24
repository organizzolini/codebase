import { afterEach, describe, expect, it, vi } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { ExecutionService } from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { runCliCommandLine } from "../../../../../testing/command-line-runner";

import { PostgresqlSeedCommand } from "./postgresql-seed.command";
import { PostgresqlSeedService } from "./postgresql-seed.service";

import type { MockInstance } from "vitest";

const moduleOptions = { mocks: [PostgresqlSeedService] };

const DATES = "events=first_day <= date {end} and last_day >= date {start}";

const NUMBERS = "numbers=value <= {maximum}";

/** Runs `postgresql-seed` for `fixture-db` with a clean seed source. */
async function runSeed(
  argv: readonly string[],
  source: null | string = "production",
): ReturnType<typeof runCliCommandLine> {
  return runCliCommandLine({
    argv: ["postgresql-seed", "--project", "fixture-db", ...argv],
    env: { POSTGRESQL_SEED_SOURCE: source ?? undefined },
  });
}

/** Stands in for the steps, so no command starts anything. */
function stubSteps(): MockInstance<PostgresqlSeedService["run"]> {
  // No step may start anything, whatever route reaches it.
  vi.spyOn(ExecutionService.prototype, "executeAsync").mockResolvedValue({
    status: 1,
    stderr: "",
    stdout: "",
    timedOut: false,
  });
  return vi.spyOn(PostgresqlSeedService.prototype, "run").mockResolvedValue();
}

describe(PostgresqlSeedCommand, () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PostgresqlSeedCommand,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PostgresqlSeedCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(PostgresqlSeedCommand, moduleOptions);
  });

  it.each([
    ["the current month", "2026-02-10", [], ["2026-02-01", "2026-02-28"]],
    [
      "one month from start",
      "2026-02-10",
      ["--limit", "start=2026-03-15"],
      ["2026-03-15", "2026-04-14"],
    ],
    [
      "one month from the end of a long month",
      "2026-02-10",
      ["--limit=start=2026-01-31"],
      ["2026-01-31", "2026-02-27"],
    ],
    [
      "one month from December into the next year",
      "2026-02-10",
      ["--limit", "start=2026-12-01"],
      ["2026-12-01", "2026-12-31"],
    ],
    [
      "one month from mid-December",
      "2026-02-10",
      ["--limit", "start=2026-12-15"],
      ["2026-12-15", "2027-01-14"],
    ],
    [
      "start to end",
      "2026-02-10",
      ["--limit=start=2026-03-01", "--limit=end=2026-03-01"],
      ["2026-03-01", "2026-03-01"],
    ],
  ])("limits dates to %s", async (_name, today, argv, [start, end]) => {
    expect.hasAssertions();

    vi.useFakeTimers({ now: new Date(`${today}T12:00:00Z`), toFake: ["Date"] });
    const steps = stubSteps();

    const { exitCode } = await runSeed([...argv, "--filter", DATES]);

    expect(exitCode).toBe(0);
    expect(steps).toHaveBeenCalledWith({
      filters: [
        `events=first_day <= date '${String(end)}' and last_day >= date '${String(start)}'`,
      ],
      ingest: false,
      period: `${String(start)} to ${String(end)}`,
      project: "fixture-db",
      source: "production",
      tables: [],
    });
  });

  it("fills each limit into every filter that names it, the last value winning, and passes tables and --ingest on", async () => {
    expect.hasAssertions();

    const steps = stubSteps();

    await runSeed([
      "--limit=maximum=10",
      "--limit",
      "since-year=1999",
      "--limit",
      "maximum=1000",
      "--filter",
      NUMBERS,
      "--filter",
      "number_tags=value <= {maximum} and year >= {since-year}",
      "--table",
      "numbers",
      "--ingest",
    ]);

    expect(steps).toHaveBeenCalledWith(
      expect.objectContaining({
        filters: [
          "numbers=value <= '1000'",
          "number_tags=value <= '1000' and year >= '1999'",
        ],
        ingest: true,
        period: undefined,
        tables: ["numbers"],
      }),
    );
  });

  it("fills a value as one quoted literal, whatever it holds", async () => {
    expect.hasAssertions();

    const steps = stubSteps();

    await runSeed(["--limit", "maximum=grc, Ελ 0_.:+--", "--filter", NUMBERS]);

    expect(steps).toHaveBeenCalledWith(
      expect.objectContaining({
        filters: ["numbers=value <= 'grc, Ελ 0_.:+--'"],
      }),
    );
  });

  it("has no source when POSTGRESQL_SEED_SOURCE is unset", async () => {
    expect.hasAssertions();

    const steps = stubSteps();

    await runSeed([], null);

    expect(steps).toHaveBeenCalledWith(
      expect.objectContaining({ source: undefined }),
    );
  });

  it.each([
    ["start=yesterday", DATES, "--limit start must be a date, as YYYY-MM-DD"],
    ["start=2026-02-30", DATES, "--limit start must be a date, as YYYY-MM-DD"],
    ["end=2026-03-31", DATES, "--limit end needs --limit start"],
    ["maximum=1000 or 1=1", NUMBERS, "--limit maximum may hold only"],
    ["maximum=1'", NUMBERS, "--limit maximum may hold only"],
    ["maximum=$(id)", NUMBERS, "--limit maximum may hold only"],
    ["maximum=", NUMBERS, "--limit maximum may hold only"],
    ["maximum", NUMBERS, "--limit maximum must be <name>=<value>"],
    ["maximum=1\n2", NUMBERS, "--limit maximum may hold only"],
    ['maximum=1"', NUMBERS, "--limit maximum may hold only"],
    ["1st=1", NUMBERS, "--limit 1st=1 must be <name>=<value>"],
    ["maximum=1000", DATES, "no --filter of fixture-db names {maximum}"],
    ["start=2026-03-01", NUMBERS, "no --filter of fixture-db names {start}"],
    ["slug=a", "tags=slug = '{slug}'", "write {slug} outside quotes"],
    ["slug=a", "tags=x = 'it''s' and slug like '%{slug}%'", "outside quotes"],
  ])("refuses --limit %s", async (limit, filter, message) => {
    expect.hasAssertions();

    const steps = stubSteps();

    const { exitCode, stderr } = await runSeed([
      "--limit",
      limit,
      "--filter",
      filter,
    ]);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(steps).not.toHaveBeenCalled();
  });

  it.each([
    [
      ["start=2026-03-02", "end=2026-03-01"],
      DATES,
      "--limit end is before --limit start",
    ],
    [
      ["start=2026-03-01", "end=2026-03-32"],
      DATES,
      "--limit end must be a date, as YYYY-MM-DD",
    ],
    [[], NUMBERS, "fixture-db needs --limit maximum=<value>"],
  ])("refuses the limits %j", async (limits, filter, message) => {
    expect.hasAssertions();

    const steps = stubSteps();

    const { exitCode, stderr } = await runSeed([
      ...limits.flatMap((limit) => ["--limit", limit]),
      "--filter",
      filter,
    ]);

    expect(exitCode).toBe(1);
    expect(stderr).toContain(message);
    expect(steps).not.toHaveBeenCalled();
  });

  it("refuses a source other than production", async () => {
    expect.hasAssertions();

    const steps = stubSteps();

    const { exitCode, stderr } = await runSeed([], "staging");

    expect(exitCode).toBe(1);
    expect(stderr).toContain(
      "POSTGRESQL_SEED_SOURCE must be production or unset",
    );
    expect(steps).not.toHaveBeenCalled();
  });
});
