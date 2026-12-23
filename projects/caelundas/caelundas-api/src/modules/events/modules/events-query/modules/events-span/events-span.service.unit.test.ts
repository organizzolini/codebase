import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FIRST_DAY_SQL, LAST_DAY_SQL } from "./events-span.constants";
import { EventsSpanService } from "./events-span.service";

/** The service under test. */
async function create(): Promise<EventsSpanService> {
  const { instance } = await buildTestingModule(EventsSpanService);

  return instance;
}

describe(EventsSpanService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(EventsSpanService);

    expect(instance).toBeInstanceOf(EventsSpanService);
  });

  it("binds the dates, else reads the matched days", async () => {
    expect.hasAssertions();

    const service = await create();
    const parameters: unknown[] = [];
    const bounded = service.compileDays(
      ["2026-03-01", "2026-03-02"],
      "filtering",
      parameters,
    );
    const inferred = service.compileDays(null, "filtering", []);

    expect(bounded).toContain("cast($1::text as date) as first_day");
    expect(bounded).not.toContain("filtering");
    expect(parameters).toStrictEqual(["2026-03-01", "2026-03-02"]);
    expect(inferred).toContain(`${FIRST_DAY_SQL} as first_day`);
    expect(inferred).toContain(`${LAST_DAY_SQL} as last_day from filtering m`);
  });

  it("measures During keys over their periods, clipped to given dates", async () => {
    expect.hasAssertions();

    const service = await create();
    const zone = "'UTC'";
    const clipped = service.compilePeriod(["g0"], { clipped: true, zone });
    const open = service.compilePeriod(["g0"], { clipped: false, zone });
    const plain = service.compilePeriod([], { clipped: false, zone });

    expect(clipped).toContain("greatest(s.span_start, ");
    expect(clipped).toContain("least(s.span_end, ");
    expect(open).toContain("g0.from_day");
    expect(open).not.toContain("least(s.span_end, ");
    expect(plain).toBe("s.span_start as ss, s.span_end as se");
  });
});
