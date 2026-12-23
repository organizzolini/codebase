import { describe, expect, it } from "vitest";

import { DEFAULT_SEQUENCE_CAPS, GROUPS } from "@codebase/enumerrans-core";
import { NumberEntity } from "@codebase/enumerrans-db";

import { numberRows } from "../numbers-ingest/numbers-ingest.utilities";

import {
  bucketKey,
  bucketRow,
  filterRowsOf,
  membersByTagOf,
} from "./filters-ingest.utilities";

import type { CatalogIds } from "../catalog-ingest/catalog-ingest.types";
import type { GroupSpec } from "./filters-ingest.types";

/** The first group of a kind, from enumerrans-core. */
const groupOf = (kind: GroupSpec["kind"]): GroupSpec => {
  const group = GROUPS.find((candidate) => candidate.kind === kind);
  if (group === undefined) throw new Error(`no ${kind} group`);

  return group;
};

const catalogIds = (): CatalogIds => ({
  groups: new Map(GROUPS.map(({ slug }) => [slug, `${slug}-id`])),
  tags: new Map(),
});

describe("filters ingest utilities", () => {
  describe(membersByTagOf, () => {
    it("maps each tag to the numbers carrying it", () => {
      const rows = numberRows(6, DEFAULT_SEQUENCE_CAPS);

      expect(membersByTagOf(rows.numbers).get("perfect")).toContain(6);
    });
  });

  describe(filterRowsOf, () => {
    const rows = numberRows(12, DEFAULT_SEQUENCE_CAPS);
    const membersByTag = membersByTagOf(rows.numbers);

    it("builds, for every group over 1..300, exactly the filters served today", () => {
      const range = numberRows(300, DEFAULT_SEQUENCE_CAPS);
      const rangeMembers = membersByTagOf(range.numbers);

      // Each filter as `slug:count`, in order; parentheses mark a non-heading.
      const built = GROUPS.map((group) => [
        group.slug,
        filterRowsOf({
          group,
          groupId: "g",
          ids: catalogIds(),
          membersByTag: rangeMembers,
          numbers: range.numbers,
        })
          .map(({ isHeading, members, slug }) => {
            const filter = `${slug}:${members.length}`;

            return isHeading ? filter : `(${filter})`;
          })
          .join(" "),
      ]);

      expect(Object.fromEntries(built)).toStrictEqual({
        abundance:
          "deficient:229 perfect:2 abundant:69 (primitive-abundant:5) (weird:1) quasi-abundant:69 quasi-deficient:231",
        "abundancy-by-0-1":
          "1-0:62 1-5:37 1-3:22 1-7:19 1-2:19 2-0:15 1-1:14 1-8:18 1-4:11 2-3:7 1-6:12 1-9:15 2-1:9 2-5:7 2-4:7 2-2:8 2-8:5 2-7:5 2-6:5 3-0:2 3-1:1",
        "abundancy-by-0-5": "1-0:128 1-5:101 2-0:46 2-5:22 3-0:3",
        "abundancy-by-1": "1:229 2:68 3:3",
        "abundancy-records":
          "highly-composite:12 superabundant:12 colossally-abundant:5 robin-violator:21",
        "aliquot-fate":
          "perfect:2 terminates:291 aspiring:4 amicable:2 sociable:0 socially-aspiring:0 unresolved:1",
        "aliquot-length-value":
          "1:4 2:65 3:41 0:2 4:29 7:25 5:22 6:23 15:3 8:16 14:3 9:17 13:4 11:12 12:7 10:9 18:1 17:4 16:4 178:1 177:1 175:2 52:2 176:1 31:1",
        "aliquot-sum-by-100":
          "0-99:188 100-199:64 200-299:30 300-399:11 500-599:3 400-499:4",
        "aliquot-sum-by-1000": "0-999:300",
        "divisor-count-value":
          "1:1 2:62 3:7 4:90 6:40 5:2 8:49 9:5 10:7 12:22 7:1 16:7 15:1 18:4 14:1 20:1",
        "divisor-sum-by-100":
          "0-99:68 100-199:67 200-299:66 300-399:46 400-499:24 500-599:19 600-699:3 700-799:5 800-899:2",
        "divisor-sum-by-1000": "0-999:300",
        friendliness: "friendly:21 solitary:150 friendliness-unknown:129",
        "number-hundreds": "1-99:99 100-199:100 200-299:100 300-399:1",
        "number-tens":
          "1-9:9 10-19:10 20-29:10 30-39:10 40-49:10 50-59:10 60-69:10 70-79:10 80-89:10 90-99:10 100-109:10 110-119:10 120-129:10 130-139:10 140-149:10 150-159:10 160-169:10 170-179:10 180-189:10 190-199:10 200-209:10 210-219:10 220-229:10 230-239:10 240-249:10 250-259:10 260-269:10 270-279:10 280-289:10 290-299:10 300-309:1",
        "number-thousands": "1-999:300",
        "perfection-family":
          "semi-perfect:70 near-perfect:11 multi-perfect:3 (tri-perfect:1) (quad-perfect:0) hemi-perfect:2 almost-perfect:9 harmonic:5 sublime:1 unitary-perfect:3 bi-unitary-perfect:3 infinitary-perfect:3",
        primality: "prime:62 (mersenne-prime:4) composite:237 unit:1",
        "quasi-aliquot-fate":
          "quasi-terminates:289 quasi-perfect:0 betrothed:4 quasi-sociable:0 quasi-socially-aspiring:7 quasi-aspiring:0 quasi-unresolved:0",
        "quasi-aliquot-length-value":
          "0:1 1:66 2:49 3:28 5:24 4:26 7:29 6:32 8:20 9:14 10:6 11:4 12:1",
        "quasi-untouchable": "quasi-untouchable:22",
        "unitary-divisor-count-value": "1:1 2:79 4:162 8:57 16:1",
        untouchable: "untouchable:22",
      });
    });

    it("builds a tag group's filters from the tags it names, not the tag tree", () => {
      const filters = filterRowsOf({
        group: {
          ...groupOf("tag"),
          nestedTags: ["weird"],
          tags: ["abundant", "weird"],
        },
        groupId: "g",
        ids: catalogIds(),
        membersByTag: new Map([
          ["abundant", [12, 70]],
          ["primitive-abundant", [20]],
          ["weird", [70]],
        ]),
        numbers: [],
      });

      expect(
        filters.map(({ isHeading, members, slug }) => ({
          isHeading,
          members,
          slug,
        })),
      ).toStrictEqual([
        { isHeading: true, members: [12, 70], slug: "abundant" },
        { isHeading: false, members: [70], slug: "weird" },
      ]);
    });

    it("slugs a fractional field's whole-width bucket by its start", () => {
      const group = GROUPS.find(({ slug }) => slug === "abundancy-by-1");
      if (group === undefined) throw new Error("No abundancy-by-1 group");

      expect(
        bucketRow({ group, groupId: "g", key: 1, members: [2], width: 1 }),
      ).toMatchObject({
        end: 2,
        slug: "1",
        start: 1,
      });
    });

    it("makes no filter for a tag group with no tags", () => {
      const { tags: _tags, ...untagged } = groupOf("tag");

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
});
