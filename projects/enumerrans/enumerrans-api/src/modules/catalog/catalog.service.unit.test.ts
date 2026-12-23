import { describe, expect, it, vi } from "vitest";

import {
  FIELDS,
  GROUPS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  ConditionOperator,
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
} from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ViewsService } from "../requests/modules/views/views.service";
import { filterNodeOf } from "../requests/requests.utilities";

import { SERVED_TAGS } from "./catalog.constants";
import { CatalogService } from "./catalog.service";

import type * as Core from "@codebase/enumerrans-core";

// Every real group filters and groups, so one is closed to both. No group names
// the added tag, as the next ones will not be until a group does.
vi.mock("@codebase/enumerrans-core", async (importOriginal) => {
  const core = await importOriginal<typeof Core>();

  return {
    ...core,
    GROUPS: core.GROUPS.map((group) =>
      group.slug === "number-hundreds"
        ? { ...group, isFilterable: false, isGroupable: false }
        : group,
    ),
    TAGS: [...core.TAGS, { ...core.TAGS[0], slug: "unnamed" }],
  };
});

const build = async (): Promise<CatalogService> => {
  const { instance } = await buildTestingModule(CatalogService, {
    providers: [ViewsService],
  });

  return instance;
};

describe(CatalogService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CatalogService, {
      providers: [ViewsService],
    });

    expect(instance).toBeInstanceOf(CatalogService);
  });

  it("lists every catalog entry by slug, from the core constants", async () => {
    const service = await build();
    const catalog = service.catalog();

    expect(catalog.groups.map(({ slug }) => slug)).toStrictEqual(
      GROUPS.map(({ slug }) => slug),
    );
    expect(catalog.fields.map(({ slug }) => slug)).toStrictEqual(
      FIELDS.map(({ slug }) => slug),
    );
    expect(catalog.measures).toHaveLength(MEASURES.length);
    expect(catalog.metrics).toHaveLength(METRICS.length);
    expect(catalog.oeis.map(({ id }) => id)).toStrictEqual(
      OEIS_SEQUENCES.map(({ id }) => id),
    );
    expect(catalog.views.map(({ slug }) => slug)).toStrictEqual([
      "perfect-family",
      "aliquot-fates",
    ]);
  });

  it("carries each entry's note and OEIS ids, a group's from its field or tag", async () => {
    const service = await build();
    const catalog = service.catalog();
    const slugOfSigma = GROUPS.find(
      (group) => "field" in group && group.field === "divisor-sum",
    )?.slug;
    const sigma = catalog.groups.find(({ slug }) => slug === slugOfSigma);
    const abundance = catalog.groups.find(({ slug }) => slug === "abundance");

    expect(catalog.attributes.every(({ note }) => note.length > 0)).toBe(true);
    expect(sigma?.oeis).toStrictEqual(
      FIELDS.find(({ slug }) => slug === "divisor-sum")?.oeis,
    );
    expect(abundance?.oeis).toStrictEqual(
      TAGS.find(({ slug }) => slug === "abundance")?.oeis,
    );
  });

  it("shares no slug between a field and a group or tag", () => {
    const sliced = new Set<string>(
      [...GROUPS, ...TAGS].map(({ slug }) => slug),
    );

    expect(FIELDS.filter(({ slug }) => sliced.has(slug))).toStrictEqual([]);
  });

  it("lists one attribute per slug, a group and its tag merged", async () => {
    const service = await build();
    const { attributes } = service.catalog();
    const slugs = attributes.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(new Set(slugs)).toStrictEqual(
      new Set([...GROUPS, ...FIELDS, ...SERVED_TAGS].map(({ slug }) => slug)),
    );
  });

  it.each([
    [
      "a group that is also a tag",
      "abundance",
      { isDiscrete: true, isNumeric: false, operators: ["is"] },
      ["filter", "group", "select"],
    ],
    [
      "a group alone",
      "number-tens",
      { isDiscrete: true, isNumeric: false, operators: ["is"] },
      ["filter", "group"],
    ],
    [
      "a field",
      "divisor-sum",
      { isDiscrete: false, isNumeric: true, operators: ["between"] },
      ["filter", "select", "sort"],
    ],
    [
      "a tag alone",
      "deficient",
      { isDiscrete: false, isNumeric: false, operators: [] },
      ["select"],
    ],
  ])("says what %s may do", async (_what, slug, kind, strips) => {
    const service = await build();
    const attribute = service
      .catalog()
      .attributes.find((candidate) => candidate.slug === slug);

    expect(attribute).toMatchObject({ ...kind, strips });
    expect(attribute?.name).not.toBe("");
    expect(attribute?.note).not.toBe("");
  });

  it("offers no strip that a group's flags forbid", async () => {
    const service = await build();
    const attribute = service
      .catalog()
      .attributes.find(({ slug }) => slug === "number-hundreds");

    expect(attribute?.strips).toStrictEqual([]);
  });

  it("lists exactly the operators a filter on each attribute takes", async () => {
    const service = await build();

    for (const { operators, slug } of service.catalog().attributes) {
      const accepted = Object.values(ConditionOperator).filter((operator) => {
        try {
          filterNodeOf({
            condition: { field: slug, operator, values: ["1", "2"] },
          });

          return true;
        } catch {
          return false;
        }
      });

      expect({ accepted, slug }).toStrictEqual({ accepted: operators, slug });
    }
  });

  it("lists the tags served today, and none that no group names", async () => {
    const service = await build();

    expect(service.catalog().tags.map(({ slug }) => slug)).toStrictEqual([
      "primality",
      "unit",
      "prime",
      "mersenne-prime",
      "composite",
      "multi-perfect",
      "deficient",
      "perfect",
      "tri-perfect",
      "quad-perfect",
      "hemi-perfect",
      "almost-perfect",
      "near-perfect",
      "quasi-deficient",
      "quasi-perfect",
      "semi-perfect",
      "unitary-perfect",
      "bi-unitary-perfect",
      "infinitary-perfect",
      "harmonic",
      "sublime",
      "highly-composite",
      "superabundant",
      "colossally-abundant",
      "robin-violator",
      "friendliness",
      "friendly",
      "solitary",
      "friendliness-unknown",
      "abundance",
      "abundant",
      "primitive-abundant",
      "weird",
      "aliquot-fate",
      "terminates",
      "amicable",
      "sociable",
      "aspiring",
      "socially-aspiring",
      "unresolved",
      "untouchable",
      "quasi-abundant",
      "quasi-aliquot-fate",
      "quasi-terminates",
      "betrothed",
      "quasi-sociable",
      "quasi-aspiring",
      "quasi-socially-aspiring",
      "quasi-unresolved",
      "quasi-untouchable",
    ]);
  });

  it("leaves a group's filters to the level query", async () => {
    const service = await build();
    const [group] = service.catalog().groups;

    expect(group).not.toHaveProperty("filters");
  });

  it("says the most a query may name, as its schema holds it", async () => {
    const service = await build();

    expect(service.catalog().limits).toStrictEqual({
      filterNodes: FILTER_MAXIMUM_NODES,
      groupingFilters: GROUPING_MAXIMUM_FILTERS,
    });
  });
});
