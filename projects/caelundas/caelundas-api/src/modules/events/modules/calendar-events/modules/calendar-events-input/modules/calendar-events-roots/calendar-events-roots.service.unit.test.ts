import { beforeAll, describe, expect, it } from "vitest";

import { QueryRootsService } from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createAttributeIndex } from "../../../../../../../../../testing/attributes/attribute-index";
import { AttributeRowsService } from "../../../../../../../attributes/modules/attribute-rows/attribute-rows.service";

import { CalendarEventsRootsService } from "./calendar-events-roots.service";

/** Rows of one root, a field with a value and a field that does not sort. */
async function readRows(): Promise<ReturnType<AttributeRowsService["toRows"]>> {
  const index = await createAttributeIndex([
    {
      children: [{ id: "mars", key: "body-mars", name: "Mars" }],
      id: "body",
      name: "Body",
      rank: 1,
      section: "Body",
    },
    {
      flags: { isSortable: false },
      id: "body-type",
      name: "Body Type",
      rank: 2,
      section: "Body",
    },
  ]);

  return new AttributeRowsService().toRows({ index });
}

describe(CalendarEventsRootsService, () => {
  let service: CalendarEventsRootsService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      CalendarEventsRootsService,
      { providers: [QueryRootsService] },
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CalendarEventsRootsService, {
      providers: [QueryRootsService],
    });

    expect(instance).toBeInstanceOf(CalendarEventsRootsService);
  });

  it("writes a root as its attributes, once each, in a grouping and a sort", async () => {
    expect.hasAssertions();

    const rows = await readRows();

    expect(
      service.expandGrouping({ facets: ["body", "root-body"] }, rows)?.facets,
    ).toStrictEqual(["body", "body-type"]);
    expect(
      service.expandSorting(
        [
          { field: "root-body", order: "descending" },
          { field: "body", order: "ascending" },
        ],
        rows,
      ),
    ).toStrictEqual([{ field: "body", order: "descending" }]);
  });

  it("writes a root's any as its attributes', an attribute a value of itself", async () => {
    expect.hasAssertions();

    const rows = await readRows();
    const filtering = {
      root: {
        condition: {
          field: "root-body",
          operator: "any" as const,
          values: ["body"],
        },
      },
    };

    expect(service.expandFiltering(filtering, rows)).toStrictEqual({
      root: {
        and: [
          {
            or: [{ condition: { field: "body", operator: "any", values: [] } }],
          },
          {
            not: {
              condition: { field: "body", operator: "is", values: ["body"] },
            },
          },
        ],
      },
    });
  });

  it("leaves a query with neither as it is", () => {
    expect.hasAssertions();

    expect(service.expandFiltering(null, [])).toBeNull();
    expect(service.expandGrouping(undefined, [])).toBeUndefined();
  });
});
