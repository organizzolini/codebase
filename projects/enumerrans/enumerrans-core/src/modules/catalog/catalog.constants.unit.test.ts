import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { MEASURES, METRICS } from "./catalog-measures.constants";
import { FIELD_DEFINITIONS, FIELDS } from "./modules/groups/fields.constants";
import { GROUPS } from "./modules/groups/groups.constants";
import { OEIS_SEQUENCES } from "./modules/tags/oeis.constants";
import {
  NO_KNOWN_MEMBERS,
  NO_MEMBERS_IN_RANGE,
  TAG_DEFINITIONS,
  TAGS,
} from "./modules/tags/tags.constants";

import type {
  CatalogTagSlug,
  GroupDefinition,
  TagDefinition,
} from "./catalog.types";

/** Every OEIS ID a tag or field cites. */
function citedIds(): string[] {
  return [
    ...TAGS.flatMap((tag) => tag.oeis),
    ...FIELDS.flatMap((field) => field.oeis),
  ];
}

/** The range groups whose chains link finer to coarser, with the problems found in each link. */
function rangeChainProblems(
  groups: readonly Pick<
    GroupDefinition,
    "coarser" | "field" | "kind" | "slug" | "width"
  >[],
): string[] {
  const chains = groups.filter(
    (group) => group.kind === "field-range" || group.kind === "number-range",
  );
  return chains.flatMap((finer) => {
    if (finer.coarser === undefined) return [];
    const coarser = chains.find((group) => group.slug === finer.coarser);
    if (coarser === undefined) return [`${finer.slug}: no coarser group`];
    const problems: string[] = [];
    if (coarser.kind !== finer.kind || coarser.field !== finer.field) {
      problems.push(`${finer.slug}: different field or kind`);
    }
    const ratio = (coarser.width ?? Number.NaN) / (finer.width ?? Number.NaN);
    if (!(Math.abs(ratio - Math.round(ratio)) < 1e-9)) {
      problems.push(`${finer.slug}: width is not a multiple`);
    }
    return problems;
  });
}

/** The OEIS IDs the discussion cites, read from the checked-in fixture. */
function readDiscussionIds(): string[] {
  return readFileSync(
    new URL(
      "../../../testing/fixtures/catalog/discussion-oeis-ids.txt",
      import.meta.url,
    ),
    "utf8",
  )
    .split("\n")
    .filter((line) => line !== "");
}

/** The tag with the given slug. */
function tagOf(slug: CatalogTagSlug): TagDefinition {
  const tag = TAGS.find((entry) => entry.slug === slug);
  if (tag === undefined) throw new Error(`no tag ${slug}`);
  return tag;
}

describe("catalog", () => {
  describe("tag graph", () => {
    it("is acyclic, so every walk up the parents ends", () => {
      const visiting = new Set<CatalogTagSlug>();
      const done = new Set<CatalogTagSlug>();

      /** Depth-first walk up the parents; a tag reached again on the path is a cycle. */
      function visit(slug: CatalogTagSlug): void {
        if (done.has(slug)) return;
        if (visiting.has(slug)) throw new Error(`cycle through ${slug}`);
        visiting.add(slug);
        for (const parent of tagOf(slug).parents) visit(parent);
        visiting.delete(slug);
        done.add(slug);
      }

      for (const tag of TAGS) visit(tag.slug);

      expect(done.size).toBe(TAGS.length);
    });

    it("gives Perfect the parents Abundance and Aliquot fate", () => {
      expect([...tagOf("perfect").parents].toSorted()).toStrictEqual([
        "abundance",
        "aliquot-fate",
      ]);
    });

    it("gives every root a tag group", () => {
      const roots = TAGS.filter((tag) => tag.parents.length === 0)
        .map((tag) => tag.slug)
        .toSorted();
      const grouped = GROUPS.filter((group) => group.kind === "tag")
        .map((group) => group.slug)
        .toSorted();

      expect(grouped).toStrictEqual(roots);
    });

    it("names among a group's nested tags only tags the group holds", () => {
      const stray = GROUPS.flatMap((group) =>
        (group.nestedTags ?? []).filter((tag) => !group.tags?.includes(tag)),
      );

      expect(stray).toStrictEqual([]);
    });
  });

  describe("slugs", () => {
    it("are unique within each table", () => {
      const tables = [
        TAGS.map((tag) => tag.slug),
        GROUPS.map((group) => group.slug),
        FIELDS.map((field) => field.slug),
        MEASURES.map((measure) => measure.slug),
        METRICS.map((metric) => metric.slug),
        OEIS_SEQUENCES.map((sequence) => sequence.id),
      ];

      const duplicated = tables.filter(
        (slugs) => new Set(slugs).size !== slugs.length,
      );

      expect(duplicated).toStrictEqual([]);
    });

    it("are kebab case, so a query can name them without escaping", () => {
      const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;
      const slugs = [
        ...TAGS.map((tag) => tag.slug),
        ...GROUPS.map((group) => group.slug),
        ...FIELDS.map((field) => field.slug),
        ...MEASURES.map((measure) => measure.slug),
        ...METRICS.map((metric) => metric.slug),
      ];

      expect(slugs.filter((slug) => !kebab.test(slug))).toStrictEqual([]);
    });

    it("key each tag and field record by its slug", () => {
      const mismatched = [
        ...Object.entries(TAG_DEFINITIONS),
        ...Object.entries(FIELD_DEFINITIONS),
      ].filter(([key, record]) => key !== record.slug);

      expect(mismatched).toStrictEqual([]);
    });
  });

  describe("ranks", () => {
    it("are unique within the groups", () => {
      const ranks = GROUPS.map((group) => group.rank);

      expect(new Set(ranks).size).toBe(ranks.length);
    });

    it("are unique within the OEIS sequences", () => {
      const ranks = OEIS_SEQUENCES.map((sequence) => sequence.rank);

      expect(new Set(ranks).size).toBe(ranks.length);
    });
  });

  describe("names and notes", () => {
    it("are non-empty for every tag, group, field, measure, metric and OEIS sequence", () => {
      const entries = [
        ...TAGS,
        ...GROUPS,
        ...FIELDS,
        ...MEASURES,
        ...METRICS,
        ...OEIS_SEQUENCES,
      ];
      const blank = entries
        .filter((entry) => entry.name.trim() === "" || entry.note.trim() === "")
        .map((entry) => entry.name);

      expect(blank).toStrictEqual([]);
    });

    it("say none are known for every tag with no member known anywhere", () => {
      const unexplained = NO_KNOWN_MEMBERS.filter(
        (slug) => !/none are known/i.test(tagOf(slug).note),
      );

      expect(unexplained).toStrictEqual([]);
    });
  });

  describe("members", () => {
    it("keeps the no-member lists disjoint", () => {
      const shared = NO_KNOWN_MEMBERS.filter((slug) =>
        NO_MEMBERS_IN_RANGE.includes(slug),
      );

      expect(shared).toStrictEqual([]);
    });

    it("gives Quasi perfect no members, with a note saying none are known", () => {
      expect(NO_KNOWN_MEMBERS).toContain("quasi-perfect");
      expect(tagOf("quasi-perfect").note).toMatch(/none are known/i);
    });
  });

  describe("oEIS coverage", () => {
    it.each(readDiscussionIds())("cites %s on a tag or field", (id) => {
      expect(citedIds()).toContain(id);
    });

    it("lists every cited ID in OEIS_SEQUENCES", () => {
      const listed = new Set(OEIS_SEQUENCES.map((sequence) => sequence.id));

      expect(citedIds().filter((id) => !listed.has(id))).toStrictEqual([]);
    });
  });

  describe("range chains", () => {
    it("link each finer group to a coarser one on the same field, by a whole-number width", () => {
      expect(rangeChainProblems(GROUPS)).toStrictEqual([]);
    });

    it("reports each broken link: a missing coarser group, a different field, and a width that is not a multiple", () => {
      const broken: Parameters<typeof rangeChainProblems>[0] = [
        {
          coarser: "abundance",
          field: "abundancy",
          kind: "field-range",
          slug: "abundancy-by-0-1",
          width: 0.1,
        },
        {
          coarser: "abundancy-by-1",
          field: "abundancy",
          kind: "field-range",
          slug: "abundancy-by-0-5",
          width: 0.3,
        },
        {
          field: "abundancy-numerator",
          kind: "field-range",
          slug: "abundancy-by-1",
          width: 1,
        },
      ];

      expect(rangeChainProblems(broken)).toStrictEqual([
        "abundancy-by-0-1: no coarser group",
        "abundancy-by-0-5: different field or kind",
        "abundancy-by-0-5: width is not a multiple",
      ]);
    });
  });
});
