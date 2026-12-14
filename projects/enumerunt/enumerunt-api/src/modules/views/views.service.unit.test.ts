import { describe, expect, it } from "vitest";

import { FIELDS, GROUPS, TAGS } from "@codebase/enumerunt-core";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { VIEWS } from "./views.constants";
import { ViewsService } from "./views.service";

const GROUP_SLUGS = new Set<string>(GROUPS.map(({ slug }) => slug));
const FIELD_SLUGS = new Set<string>(FIELDS.map(({ slug }) => slug));
const TAG_SLUGS = new Set<string>(TAGS.map(({ slug }) => slug));

describe(ViewsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ViewsService);

    expect(instance).toBeInstanceOf(ViewsService);
  });

  it("lists every view in menu order with its grouping", async () => {
    const { instance } = await buildTestingModule(ViewsService);

    expect(instance.list()).toStrictEqual([
      expect.objectContaining({
        grouping: ["perfection-family"],
        slug: "perfect-family",
      }),
      expect.objectContaining({
        grouping: ["aliquot-fate", "aliquot-length-value"],
        slug: "aliquot-fates",
      }),
    ]);
  });

  describe("the view constants", () => {
    it.each(VIEWS.map((view) => [view.slug, view] as const))(
      "%s names only groups, fields and tags the catalog holds",
      (_slug, { query }) => {
        for (const group of query.grouping?.levels ?? []) {
          expect(GROUP_SLUGS.has(group)).toBe(true);
        }
        for (const { slug } of query.sorting?.levels ?? []) {
          expect(slug === "count" || FIELD_SLUGS.has(slug)).toBe(true);
        }
        for (const field of query.selecting?.fields ?? []) {
          expect(FIELD_SLUGS.has(field)).toBe(true);
        }
        for (const tag of query.selecting?.tags ?? []) {
          expect(TAG_SLUGS.has(tag)).toBe(true);
        }
      },
    );

    it("keeps every slug unique", () => {
      expect(new Set(VIEWS.map(({ slug }) => slug)).size).toBe(VIEWS.length);
    });
  });
});
