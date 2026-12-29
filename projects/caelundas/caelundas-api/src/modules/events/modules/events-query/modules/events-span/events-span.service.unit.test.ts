import { describe, expect, it } from "vitest";

import { QuerySqlBinder } from "@codebase/persistence";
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
    const binder = new QuerySqlBinder();
    const bounded = service.compileDays(
      ["2026-03-01", "2026-03-02"],
      "filtering",
      binder,
    );
    const inferred = service.compileDays(null, "filtering", binder);

    expect(bounded).toContain("$1::text::date as first_day");
    expect(bounded).not.toContain("filtering");
    expect(binder.parameters).toStrictEqual(["2026-03-01", "2026-03-02"]);
    expect(inferred).toContain(`${FIRST_DAY_SQL} as first_day`);
    expect(inferred).toContain(`${LAST_DAY_SQL} as last_day from filtering m`);
  });
});
