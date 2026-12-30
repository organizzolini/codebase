import { beforeAll, describe, expect, it } from "vitest";

import { QueryPathsService, QueryRootsService } from "@codebase/interface";
import { QuerySqlBinder } from "@codebase/persistence";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RequestsService } from "../../../requests/requests.service";

import { NumbersPagingService } from "./numbers-paging.service";

const PROVIDERS = [RequestsService, QueryPathsService, QueryRootsService];

describe(NumbersPagingService, () => {
  let service: NumbersPagingService;

  beforeAll(async () => {
    const built = await buildTestingModule(NumbersPagingService, {
      providers: PROVIDERS,
    });
    service = built.instance;
  });

  /** The clauses paging by a field, the tie alone when none. */
  function clausesBy(field?: string, binder = new QuerySqlBinder()): string {
    const { clauses } = service.page({
      binder,
      keys: [{ direction: "asc", field, name: `"key_1"` }],
      limit: 10,
      offset: 20,
      source: `"sorting"`,
    });

    return clauses.join(" ");
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(NumbersPagingService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(NumbersPagingService);
  });

  it.each(["aliquot-sum", undefined])(
    "buckets keys of many values of %s by range, and the low ones alone",
    (field) => {
      const clauses = clausesBy(field);

      expect(clauses).toContain(`k."key" % 4096`);
      expect(clauses).toContain(`case when k."key" < 16 then k."id"`);
    },
  );

  it.each(["divisor-count", "abundance"])(
    "buckets %s, a key of few values, by itself, split by number",
    (field) => {
      expect(clausesBy(field)).toContain(
        `coalesce(k."key", 0) as "major", case when true then`,
      );
    },
  );

  it("buckets a fraction by parts of a whole, never split", () => {
    expect(clausesBy("abundancy")).toContain(
      `coalesce(trunc(k."key" * 1024), 0) as "major", case when false then`,
    );
  });

  it("binds the offset and limit, and never pages by offset", () => {
    const binder = new QuerySqlBinder();
    const clauses = clausesBy("value", binder);

    expect(clauses).toContain(`"before" < $1::text::bigint + $2::text::bigint`);
    expect(clauses).not.toContain("offset");
    expect(binder.parameters).toStrictEqual([20, 10]);
  });

  it("refuses to page by no key", () => {
    expect(() =>
      service.page({
        binder: new QuerySqlBinder(),
        keys: [],
        limit: 1,
        offset: 0,
        source: `"sorting"`,
      }),
    ).toThrow("Numbers page by a key.");
  });
});
