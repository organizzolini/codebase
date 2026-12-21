import { describe, expect, it } from "vitest";

import {
  createRangeContext,
  DEFAULT_SEQUENCE_CAPS,
  follow,
  followWithExceptions,
  GROUPS,
  METRICS,
} from "@codebase/enumerunt-core";
import { NumberEntity } from "@codebase/enumerunt-db";

import {
  aliquotEdgesOf,
  allExpressionNodes,
  bucketKey,
  bucketRow,
  childrenOf,
  descendantsOf,
  divisorEdgesOf,
  expressionNodesOf,
  fateOf,
  filterRowsOf,
  ingestedNumber,
  membersBeneath,
  membersByTagOf,
  numberRows,
} from "./ingest.utilities";

import type { CatalogIds, GroupSpec } from "./ingest.types";

const SMALL_CAPS = { maxSteps: 2, maxValue: 1000n };

/** The first group of a kind, from enumerunt-core. */
const groupOf = (kind: GroupSpec["kind"]): GroupSpec => {
  const group = GROUPS.find((candidate) => candidate.kind === kind);
  if (group === undefined) throw new Error(`no ${kind} group`);

  return group;
};

const catalogIds = (): CatalogIds => ({
  groups: new Map(GROUPS.map(({ slug }) => [slug, `${slug}-id`])),
  tags: new Map(),
});

describe("ingest utilities", () => {
  describe(fateOf, () => {
    it("applies the known exceptions under the default caps", () => {
      expect(fateOf(6n, "aliquot", DEFAULT_SEQUENCE_CAPS)).toStrictEqual(
        followWithExceptions(6n, "aliquot"),
      );
    });

    it("applies the known exceptions to a copy of the default caps, which equals them by value", () => {
      const copy = { ...DEFAULT_SEQUENCE_CAPS };

      expect(fateOf(840n, "aliquot", copy).tag).toBe("terminates");
    });

    it("follows the sequence under caps other than the default", () => {
      expect(fateOf(12n, "aliquot", SMALL_CAPS)).toStrictEqual(
        follow(12n, "aliquot", SMALL_CAPS),
      );
    });
  });

  describe(ingestedNumber, () => {
    it("writes the arithmetic of 12 onto its row", () => {
      const { row, tags } = ingestedNumber(
        12,
        createRangeContext(12),
        DEFAULT_SEQUENCE_CAPS,
      );

      expect(row).toMatchObject({
        aliquotSum: "16",
        divisorCount: 6,
        divisorSum: "28",
        value: "12",
      });
      expect(tags.size).toBeGreaterThan(0);
    });

    it("leaves the length null and tags the sequence unresolved when a cap ends it", () => {
      const { row, tags } = ingestedNumber(
        12,
        createRangeContext(12),
        SMALL_CAPS,
      );

      expect(row.aliquotLength).toBeNull();
      expect(tags.has("unresolved")).toBe(true);
    });

    it("counts the steps of an uncapped sequence", () => {
      const { row } = ingestedNumber(
        6,
        createRangeContext(6),
        DEFAULT_SEQUENCE_CAPS,
      );

      expect(row.aliquotLength).not.toBeNull();
    });
  });

  describe(numberRows, () => {
    it("builds one number per value, with edges, under the caps", () => {
      const rows = numberRows(12, DEFAULT_SEQUENCE_CAPS);

      expect(rows.numbers).toHaveLength(12);
      expect(rows.divisorEdges).toContainEqual({ source: "6", target: "12" });
      expect(rows.aliquotEdges).toContainEqual({
        kind: "aliquot",
        source: "12",
        target: "16",
      });
    });

    it("passes small caps through to every number's row", () => {
      const rows = numberRows(12, SMALL_CAPS);
      const twelve = rows.numbers.find(({ row }) => row.value === "12");

      expect(twelve?.row.aliquotLength).toBeNull();
    });
  });

  describe(divisorEdgesOf, () => {
    it("writes one edge from n / p to n for each distinct prime p", () => {
      expect(divisorEdgesOf(12n)).toStrictEqual([
        { source: "6", target: "12" },
        { source: "4", target: "12" },
      ]);
    });

    it("writes none for 1", () => {
      expect(divisorEdgesOf(1n)).toStrictEqual([]);
    });
  });

  describe(aliquotEdgesOf, () => {
    it("writes both kinds for a composite", () => {
      expect(aliquotEdgesOf(12n)).toHaveLength(2);
    });

    it("skips the quasi-aliquot edge of a prime, whose quasi sum is 0", () => {
      expect(aliquotEdgesOf(2n)).toStrictEqual([
        { kind: "aliquot", source: "2", target: "1" },
      ]);
    });

    it("gives 1 no edge, since its aliquot sum is 0 and its quasi sum is -1", () => {
      expect(aliquotEdgesOf(1n)).toStrictEqual([]);
    });
  });

  describe("tag closure", () => {
    it("lists the children of a parent tag", () => {
      expect(childrenOf("abundance")).toContain("abundant");
    });

    it("collects the members of a tag and of every tag beneath it", () => {
      const membersByTag = new Map([
        ["abundant", [20]],
        ["deficient", [1]],
        ["perfect", [6]],
      ]);

      expect(membersBeneath("abundance", membersByTag)).toStrictEqual([
        1, 6, 20,
      ]);
    });

    it("maps each tag to the numbers carrying it", () => {
      const rows = numberRows(6, DEFAULT_SEQUENCE_CAPS);

      expect(membersByTagOf(rows.numbers).get("perfect")).toContain(6);
    });
  });

  describe(descendantsOf, () => {
    it("lists every tag beneath a slug once, at any depth", () => {
      const beneath = descendantsOf("abundance");

      expect(beneath).toContain("abundant");
      expect(beneath).toContain("weird");
      expect(new Set(beneath).size).toBe(beneath.length);
    });

    it("lists nothing for a tag with no children", () => {
      expect(descendantsOf("untouchable")).toStrictEqual([]);
    });
  });

  describe(filterRowsOf, () => {
    const rows = numberRows(12, DEFAULT_SEQUENCE_CAPS);
    const membersByTag = membersByTagOf(rows.numbers);

    it("makes one filter per child of a tag group's root", () => {
      const group = GROUPS.find(({ slug }) => slug === "abundance");
      if (group === undefined) throw new Error("no abundance group");

      const filters = filterRowsOf({
        group,
        groupId: "g",
        ids: catalogIds(),
        membersByTag,
        numbers: rows.numbers,
      });

      expect(filters.map(({ slug }) => slug)).toContain("abundant");
      expect(
        filters.every(({ start, value }) => value === null && start === null),
      ).toBe(true);
    });

    describe("a tag group's filters", () => {
      const range = numberRows(70, DEFAULT_SEQUENCE_CAPS);
      const rangeMembers = membersByTagOf(range.numbers);

      /** The filters of the group `slug` over 1..70, by tag slug. */
      const filtersOf = (slug: string): Map<string, readonly number[]> => {
        const group = GROUPS.find((candidate) => candidate.slug === slug);
        if (group === undefined) throw new Error(`no ${slug} group`);

        return new Map(
          filterRowsOf({
            group,
            groupId: "g",
            ids: catalogIds(),
            membersByTag: rangeMembers,
            numbers: range.numbers,
          }).map(({ members, slug: tag }) => [tag, members]),
        );
      };

      it("makes one filter for a childless root, holding its numbers", () => {
        // 5 is untouchable: no number's proper divisors sum to 5.
        expect(filtersOf("untouchable").get("untouchable")).toContain(5);
      });

      it("makes a filter for a tag nested below the group's children", () => {
        // 70 is the first weird number: abundant, yet no sum of its divisors is 70.
        expect(filtersOf("abundance").get("weird")).toStrictEqual([70]);
        // 3 = 2^2 - 1 is the first Mersenne prime.
        expect(filtersOf("primality").get("mersenne-prime")).toContain(3);
      });

      it("makes only a root's direct children, or a childless root, headings", () => {
        const headings = (slug: string): string[] =>
          filterRowsOf({
            group:
              GROUPS.find((candidate) => candidate.slug === slug) ??
              groupOf("tag"),
            groupId: "g",
            ids: catalogIds(),
            membersByTag: rangeMembers,
            numbers: range.numbers,
          })
            .filter(({ isHeading }) => isHeading)
            .map(({ slug: tag }) => tag);

        expect(headings("primality").toSorted()).toStrictEqual(
          [...childrenOf("primality")].toSorted(),
        );
        expect(headings("primality")).not.toContain("mersenne-prime");
        expect(headings("abundance")).not.toContain("weird");
        expect(headings("untouchable")).toStrictEqual(["untouchable"]);
      });

      it("makes one filter for a tag several parents share", () => {
        const slugs = filterRowsOf({
          group: groupOf("tag"),
          groupId: "g",
          ids: catalogIds(),
          membersByTag: rangeMembers,
          numbers: range.numbers,
        }).map(({ slug }) => slug);

        expect(new Set(slugs).size).toBe(slugs.length);
      });
    });

    it("makes no filter for a tag group with no tag", () => {
      const { tag: _tag, ...untagged } = groupOf("tag");

      expect(
        filterRowsOf({
          group: untagged,
          groupId: "g",
          ids: catalogIds(),
          membersByTag: new Map(),
          numbers: [],
        }),
      ).toStrictEqual([]);
    });

    it("makes one value filter per distinct value of a field-value group", () => {
      const filters = filterRowsOf({
        group: groupOf("field-value"),
        groupId: "g",
        ids: catalogIds(),
        membersByTag,
        numbers: rows.numbers,
      });

      expect(filters.length).toBeGreaterThan(0);
      expect(filters.every(({ value }) => typeof value === "number")).toBe(
        true,
      );
    });

    it("makes one range filter per non-empty bucket of a range group", () => {
      const filters = filterRowsOf({
        group: groupOf("number-range"),
        groupId: "g",
        ids: catalogIds(),
        membersByTag,
        numbers: rows.numbers,
      });

      expect(filters.length).toBeGreaterThan(0);
      expect(
        filters.every(({ end, start }) => start !== null && end !== null),
      ).toBe(true);
    });

    it("makes no filter for a field group when no number has that field", () => {
      const bare = [
        {
          row: Object.assign(new NumberEntity(), { value: "7" }),
          tags: new Set<string>(),
        },
      ];

      expect(
        filterRowsOf({
          group: groupOf("field-value"),
          groupId: "g",
          ids: catalogIds(),
          membersByTag: new Map(),
          numbers: bare,
        }),
      ).toStrictEqual([]);
    });
  });

  describe(bucketKey, () => {
    it("reads no bucket from a field group whose field a number lacks", () => {
      expect(
        bucketKey(groupOf("field-value"), new NumberEntity(), 1),
      ).toBeNull();
    });

    it("reads no bucket from a tag group, which has no field", () => {
      expect(bucketKey(groupOf("tag"), new NumberEntity(), 1)).toBeNull();
    });

    it("buckets a number-range number by its width", () => {
      const row = Object.assign(new NumberEntity(), { value: "25" });

      expect(bucketKey(groupOf("number-range"), row, 10)).toBe(2);
    });
  });

  describe(bucketRow, () => {
    it("keys a value filter by its value", () => {
      expect(
        bucketRow({
          group: groupOf("field-value"),
          groupId: "g",
          key: 4,
          members: [4],
          width: 1,
        }),
      ).toMatchObject({ end: null, slug: "4", start: null, value: 4 });
    });

    it("names an integer range by its inclusive ends", () => {
      const row = bucketRow({
        group: groupOf("number-range"),
        groupId: "g",
        key: 0,
        members: [1],
        width: 10,
      });

      expect(row.slug).toBe("1-9");
    });

    it("names a fractional range by its start, with each dot written as a dash", () => {
      const row = bucketRow({
        group: groupOf("field-range"),
        groupId: "g",
        key: 3,
        members: [],
        width: 0.1,
      });

      expect(row.slug).toBe("0-3");
    });

    it("keeps as many decimals in the start as the width has", () => {
      const halfWidth = (key: number): string =>
        bucketRow({
          group: groupOf("field-range"),
          groupId: "g",
          key,
          members: [],
          width: 0.5,
        }).slug;

      expect(halfWidth(3)).toBe("1-5");
      expect(halfWidth(4)).toBe("2-0");
    });

    it("gives every filter slug of every group a kebab slug unique within its group", () => {
      const numbers = numberRows(1000, DEFAULT_SEQUENCE_CAPS).numbers;
      const kebab = /^[a-z0-9]+(-[a-z0-9]+)*$/;

      for (const group of GROUPS) {
        const slugs = filterRowsOf({
          group,
          groupId: "g",
          ids: catalogIds(),
          membersByTag: membersByTagOf(numbers),
          numbers,
        }).map(({ slug }) => slug);

        expect(slugs.filter((slug) => !kebab.test(slug))).toStrictEqual([]);
        expect(new Set(slugs).size).toBe(slugs.length);
      }
    });

    it("starts a number range's first bucket at 1, since numbers start there", () => {
      const row = bucketRow({
        group: groupOf("number-range"),
        groupId: "g",
        key: 0,
        members: [1],
        width: 10,
      });

      expect(row.start).toBe(0);
    });
  });

  describe("expression nodes", () => {
    it("names the root by the metric's slug and each operand by its position", () => {
      const metric = METRICS[0];
      if (metric === undefined) throw new Error("no metric");
      const nodes = expressionNodesOf(metric);

      expect(nodes[0]).toMatchObject({
        parentPath: null,
        path: metric.slug,
        position: 0,
      });

      for (const node of nodes.slice(1)) {
        expect(node.path.startsWith(`${metric.slug}/`)).toBe(true);
      }
    });

    it("lists every node of every metric, parents before their operands", () => {
      const nodes = allExpressionNodes();
      const paths = nodes.map(({ path }) => path);
      const parentsFirst = nodes.every(
        ({ parentPath, path }) =>
          parentPath === null ||
          paths.indexOf(parentPath) < paths.indexOf(path),
      );

      expect(new Set(paths).size).toBe(paths.length);
      expect(parentsFirst).toBe(true);
    });
  });
});
