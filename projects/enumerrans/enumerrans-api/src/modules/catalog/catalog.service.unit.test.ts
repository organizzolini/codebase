import { describe, expect, it } from "vitest";

import {
  FIELDS,
  GROUPS,
  MEASURES,
  METRICS,
  OEIS_SEQUENCES,
  TAGS,
} from "@codebase/enumerrans-core";
import {
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
} from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ViewsService } from "../views/views.service";

import { CatalogService } from "./catalog.service";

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
    expect(catalog.tags.map(({ slug }) => slug)).toStrictEqual(
      TAGS.map(({ slug }) => slug),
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
      new Set([...GROUPS, ...FIELDS, ...TAGS].map(({ slug }) => slug)),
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
