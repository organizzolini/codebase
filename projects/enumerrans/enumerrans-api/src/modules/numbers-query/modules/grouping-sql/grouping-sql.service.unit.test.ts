import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { FilteringSqlService } from "../filtering-sql/filtering-sql.service";

import { GroupingSqlService } from "./grouping-sql.service";

import type { GroupingRequest } from "./grouping-sql.types";

/** A request for one level, with nothing chosen or measured. */
function at(
  level: string,
  request: Partial<GroupingRequest> = {},
): GroupingRequest {
  return {
    chosenHeadings: [],
    level,
    metrics: [],
    parameters: [],
    ...request,
  };
}

describe(GroupingSqlService, () => {
  let service: GroupingSqlService;

  beforeAll(async () => {
    const built = await buildTestingModule(GroupingSqlService, {
      providers: [FilteringSqlService],
    });
    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GroupingSqlService, {
      providers: [FilteringSqlService],
    });

    expect(instance).toBeInstanceOf(GroupingSqlService);
  });

  it("joins a branch's children and other once, to rows summed by tag", () => {
    const sql = service.compile(at("primality"));

    expect(sql?.grouping).toContain(
      `group by n."unit", n."prime", n."composite"`,
    );
    expect(sql?.measures).toContain(
      `join (values ('unit', 0), ('prime', 1), ('composite', 2), ('other', null::integer)) as h("slug", "rank")`,
    );
    expect(sql?.grouping).not.toContain("union");
    expect(sql?.columns).toStrictEqual(["unit", "prime", "composite"]);
    expect(sql?.metrics).toBeUndefined();
  });

  it("sums a measure by tag, then over each heading's sums", () => {
    const sql = service.compile(
      at("primality", { metrics: ["mean-aliquot-sum"] }),
    );

    expect(sql?.grouping).toContain(
      `sum(n."aliquot_sum") as "sum-aliquot-sum"`,
    );
    expect(sql?.measures).toContain(
      `sum(n."sum-aliquot-sum")::double precision as "sum-aliquot-sum"`,
    );
    expect(sql?.measures).toContain(`sum(n."count")::integer as "count"`);
  });

  it("reads only the columns of the measures asked", () => {
    const sql = service.compile(
      at("divisor-count-by-10", { metrics: ["mean-aliquot-sum"] }),
    );

    expect(sql?.columns).toStrictEqual(["divisor_count", "aliquot_sum"]);
    expect(sql?.measures).not.toContain("divisor_sum");
    expect(sql?.metrics).toContain(`as "mean-aliquot-sum"`);
  });

  it("ranks chosen headings of any depth in catalog order", () => {
    const sql = service.compile(
      at("abundance", {
        chosenHeadings: ["abundance/weird", "abundance/deficient"],
      }),
    );

    expect(sql?.measures).toContain(
      `join (values ('deficient', 0), ('weird', 1)) as h("slug", "rank")`,
    );
    expect(sql?.columns).toStrictEqual(["deficient", "weird"]);
  });

  it("lists only direct children when none is chosen", () => {
    expect(service.compile(at("abundance"))?.measures).not.toContain("weird");
  });

  it("leaves a disabled child out, even when chosen", () => {
    expect(service.compile(at("near-misses"))?.measures).not.toContain(
      "quasi-perfect",
    );
    expect(
      service.compile(
        at("near-misses", {
          chosenHeadings: ["near-misses/quasi-perfect"],
        }),
      ),
    ).toBeUndefined();
  });

  it("binds the chosen bucket starts of its own level", () => {
    const parameters: unknown[] = [7];
    const sql = service.compile(
      at("abundancy-by-0-5", {
        chosenHeadings: ["abundancy-by-0-5/1-5", "primality/prime"],
        parameters,
      }),
    );

    expect(sql?.measures).toContain(
      `join (values ($2::text::bigint)) as c("rank") on c."rank" = coalesce(g."rank", -1)`,
    );
    expect(parameters).toStrictEqual([7, 15]);
  });

  it("refuses a level or a chosen heading it cannot group by", () => {
    expect(() => {
      service.check(["abundancy-numerator"], []);
    }).toThrow(RangeError);
    expect(() => {
      service.check(["nothing"], []);
    }).toThrow("No group is named nothing.");
    expect(() => {
      service.check(["primality"], ["primality/nothing"]);
    }).toThrow("No filter is named primality/nothing.");
  });
});
