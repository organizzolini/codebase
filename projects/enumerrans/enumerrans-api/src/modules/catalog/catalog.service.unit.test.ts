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
  FILTER_MAXIMUM_NODES,
  GROUPING_MAXIMUM_FILTERS,
} from "@codebase/interface";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ViewsService } from "../views/views.service";

import { CatalogService } from "./catalog.service";

// A tag no group names, as the next ones will be until a group does.
vi.mock("@codebase/enumerrans-core", async (importOriginal) => {
  const core =
    await importOriginal<Record<"TAGS", readonly { slug: string }[]>>();

  return {
    ...core,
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
    const sigma = catalog.groups.find(({ field }) => field === "divisor-sum");
    const abundance = catalog.groups.find(({ slug }) => slug === "abundance");

    expect(catalog.groups.every(({ note }) => note.length > 0)).toBe(true);
    expect(sigma?.oeis).toStrictEqual(
      FIELDS.find(({ slug }) => slug === "divisor-sum")?.oeis,
    );
    expect(abundance?.oeis).toStrictEqual(
      TAGS.find(({ slug }) => slug === "abundance")?.oeis,
    );
    expect(abundance?.field).toBeNull();
    expect(abundance?.width).toBeNull();
  });

  it("lists the tags served today, and none that no group names", async () => {
    const service = await build();

    expect(service.catalog().tags.map(({ slug }) => slug)).toStrictEqual([
      "primality",
      "prime",
      "composite",
      "unit",
      "mersenne-prime",
      "abundance",
      "deficient",
      "perfect",
      "abundant",
      "primitive-abundant",
      "weird",
      "quasi-abundant",
      "quasi-deficient",
      "aliquot-fate",
      "terminates",
      "aspiring",
      "amicable",
      "sociable",
      "socially-aspiring",
      "unresolved",
      "perfection-family",
      "semi-perfect",
      "near-perfect",
      "multi-perfect",
      "tri-perfect",
      "quad-perfect",
      "hemi-perfect",
      "almost-perfect",
      "harmonic",
      "sublime",
      "unitary-perfect",
      "bi-unitary-perfect",
      "infinitary-perfect",
      "quasi-aliquot-fate",
      "quasi-terminates",
      "quasi-perfect",
      "betrothed",
      "quasi-sociable",
      "quasi-socially-aspiring",
      "quasi-aspiring",
      "quasi-unresolved",
      "abundancy-records",
      "highly-composite",
      "superabundant",
      "colossally-abundant",
      "robin-violator",
      "friendliness",
      "friendly",
      "solitary",
      "friendliness-unknown",
      "untouchable",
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
