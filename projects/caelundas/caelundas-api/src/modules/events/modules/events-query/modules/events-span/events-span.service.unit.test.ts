import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  toFirstDaySql,
  toLastDaySql,
} from "../../../grouping/modules/grouping-sql/grouping-sql.constants";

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
    const bounded = service
      .compileScope(["2026-03-01", "2026-03-02"], "'UTC'", parameters)
      .join(",");
    const inferred = service.compileScope(null, "'UTC'", []).join(",");

    expect(bounded).toContain("cast($1::text as date) as first_day");
    expect(parameters).toStrictEqual(["2026-03-01", "2026-03-02"]);
    expect(inferred).toContain(`${toFirstDaySql("m")} as first_day`);
    expect(inferred).toContain(`${toLastDaySql("m")} as last_day`);
  });

  it("measures During keys over their periods, clipped to given dates", async () => {
    expect.hasAssertions();

    const service = await create();
    const clipped = service
      .compileSpanned({ clipped: true, isSpanned: true, isThrough: false })
      .join(",");
    const open = service
      .compileSpanned({ clipped: false, isSpanned: true, isThrough: false })
      .join(",");
    const plain = service
      .compileSpanned({ clipped: false, isSpanned: false, isThrough: false })
      .join(",");

    expect(clipped).toContain("greatest(s.span_start, ");
    expect(clipped).toContain("least(s.span_end, ");
    expect(open).toContain("as first_day");
    expect(open).not.toContain("least(s.span_end, ");
    expect(plain).toContain("s.span_start as ss, s.span_end as se");
    expect(plain).not.toContain("first_day");
  });

  it("reads each event's last local day only for span counts", async () => {
    expect.hasAssertions();

    const service = await create();
    const options = { clipped: false, isSpanned: false };
    const through = service
      .compileSpanned({ ...options, isThrough: true })
      .join(",");
    const plain = service
      .compileSpanned({ ...options, isThrough: false })
      .join(",");

    expect(through).toContain("interval '1 millisecond'");
    expect(through).toContain("as through_day");
    expect(plain).not.toContain("through_day");
  });
});
