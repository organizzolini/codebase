import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { NumberPageSqlService } from "./number-page-sql.service";

describe(NumberPageSqlService, () => {
  let service: NumberPageSqlService;

  beforeAll(async () => {
    const built = await buildTestingModule(NumberPageSqlService);
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumberPageSqlService);

    expect(instance).toBeInstanceOf(NumberPageSqlService);
  });

  it("buckets keys of many values by range, and the low ones alone", () => {
    const { bucket, tied } = service.sortKey("aliquot-sum");

    expect(bucket).toContain(`k."key" % 4096`);
    expect(tied).toBe(`k."key" < 16`);
  });

  it("buckets a key of few values by itself, split by number", () => {
    expect(service.sortKey("divisor-count")).toMatchObject({
      bucket: `k."key"`,
      tied: "true",
    });
  });

  it("buckets a fraction by parts of a whole, never split", () => {
    expect(service.sortKey("abundancy")).toMatchObject({
      bucket: `trunc(k."key" * 1024)`,
      tied: "false",
    });
  });

  it("binds the page after the parameters it is given", () => {
    const parameters: unknown[] = [2];
    const clauses = service.compile(
      { limit: 10, offset: 20 },
      { direction: "asc", parameters, sort: service.sortKey("value") },
    );

    expect(clauses.join(" ")).toContain(`"before" < $2::text::bigint + $3`);
    expect(parameters).toStrictEqual([2, 20, 10]);
  });
});
