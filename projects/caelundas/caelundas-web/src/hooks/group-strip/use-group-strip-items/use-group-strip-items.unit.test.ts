import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { useGroupStrip } from "../use-group-strip/use-group-strip";

import { useGroupStripItems } from "./use-group-strip-items";

import type { TagItemRow } from "../../../components/querying/query-bar/components/group-strip/group-strip.types";
import type { FacetValueFieldsFragment } from "../../../graphql/generated/operations";
import type { CascaderNode } from "@codebase/presentation";

const {
  dropListedRows,
  isOfferedRow,
  nestTagItems,
  nestZodiacNodes,
  toRowValues,
  toTaggedIds,
} = renderHook(() => useGroupStripItems()).result.current;
const { createGroupItems } = renderHook(() => useGroupStrip()).result.current;

const BODY: FacetValueFieldsFragment[] = [
  facetValue({
    count: 3,
    depth: 1,
    id: "planet",
    name: "Planet",
    path: "Planet",
  }),
  facetValue({
    count: 2,
    depth: 2,
    id: "personal",
    isGroupable: false,
    name: "Personal",
    path: "Planet / Personal",
  }),
  facetValue({
    alsoUnder: ["Body / Benefic"],
    count: 1,
    depth: 3,
    id: "venus",
    name: "Venus",
    path: "Planet / Personal / Venus",
  }),
  facetValue({
    count: 1,
    depth: 1,
    id: "benefic",
    name: "Benefic",
    path: "Benefic",
  }),
  facetValue({
    alsoUnder: ["Body / Planet / Personal"],
    count: 1,
    depth: 2,
    id: "venus",
    name: "Venus",
    note: "Love",
    path: "Benefic / Venus",
  }),
  facetValue({
    count: 1,
    depth: 1,
    id: "point",
    isGroupable: false,
    name: "Point",
    path: "Point",
  }),
];
const GROUP = { flag: "isGroupable", leaves: true } as const;
const NO_NODE: CascaderNode = { label: "", value: "" };

/** The rows a menu lists beneath the Body root. */
function bodyRows(
  menu: Parameters<typeof createGroupItems>[1],
): CascaderNode[] {
  const fields = createEventGroupFields([
    facet({ id: "body", name: "Body", values: BODY }),
  ]);
  const [tag] = createGroupItems(fields, menu);

  return tag?.children?.[0]?.children ?? [];
}

describe(useGroupStripItems, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useGroupStripItems());

    expect(result.current).toStrictEqual({
      describeTagItems: expect.any(Function),
      dropListedRows: expect.any(Function),
      isOfferedRow: expect.any(Function),
      isPickedRow: expect.any(Function),
      nestTagItems: expect.any(Function),
      nestZodiacNodes: expect.any(Function),
      pickCandidates: expect.any(Function),
      toFieldItem: expect.any(Function),
      toRowValues: expect.any(Function),
      toTaggedIds: expect.any(Function),
      toTagId: expect.any(Function),
      toTagItemRows: expect.any(Function),
    });
  });

  describe("tag items", () => {
    it("lists a tag under two parents as a row under each, with one id and an also-under cue", () => {
      const [planet, benefic] = bodyRows(GROUP);
      const venusUnderPlanet = planet?.children?.[0]?.children?.[0];
      const venusUnderBenefic = benefic?.children?.[0];

      expect(venusUnderPlanet?.value).toBe("venus@@Planet / Personal / Venus");
      expect(venusUnderBenefic?.value).toBe("venus@@Benefic / Venus");
      expect(venusUnderPlanet?.description).toBe("1 event · also Benefic");
      expect(venusUnderBenefic?.description).toBe(
        "Love · 1 event · also Personal",
      );
      expect(toRowValues(["venus"], [{ values: BODY }])).toStrictEqual([
        "venus@@Planet / Personal / Venus",
        "venus@@Benefic / Venus",
      ]);
    });

    it("keeps a tag the menu leaves out as a folder that only opens, when tags beneath it are offered", () => {
      const [planet] = bodyRows(GROUP);
      const personal = planet?.children?.[0];

      expect(personal?.label).toBe("Personal");
      expect(isOfferedRow(personal ?? NO_NODE)).toBe(false);
      expect(isOfferedRow(planet ?? NO_NODE)).toBe(true);
    });

    it("drops a tag the menu leaves out when nothing beneath it is offered, so no folder is empty", () => {
      expect(bodyRows(GROUP).map((item) => item.label)).toStrictEqual([
        "Planet",
        "Benefic",
      ]);
    });

    it("lists only the tags with tags beneath them, each once, when leaves are not listed", () => {
      const rows = bodyRows({ flag: "isGroupable", leaves: false });

      expect(rows.map((item) => item.label)).toStrictEqual([
        "Planet",
        "Benefic",
      ]);
      expect(rows[0]?.children).toBeUndefined();
      expect(
        bodyRows({ flag: "isSortable", leaves: false })[0]?.children?.map(
          (item) => item.label,
        ),
      ).toStrictEqual(["Personal"]);
    });

    it("offers every tag whose flag is absent", () => {
      const fields = createEventGroupFields([
        facet({
          id: "body",
          name: "Body",
          values: [
            facetValue({ count: 1, depth: 1, id: "a", name: "A", path: "A" }),
          ],
        }),
      ]);
      const [tag] = createGroupItems(fields, {
        flag: "isSortable",
        leaves: true,
      });

      expect(
        tag?.children?.[0]?.children?.map((item) => item.value),
      ).toStrictEqual(["a"]);
    });

    it("leaves a root out of a menu that offers neither it nor a tag in it, and keeps one that offers a tag as a folder", () => {
      const hidden = createEventGroupFields([
        facet({
          id: "body",
          isGroupable: false,
          name: "Body",
          values: [
            facetValue({
              count: 1,
              depth: 1,
              id: "a",
              isGroupable: false,
              name: "A",
              path: "A",
            }),
          ],
        }),
        facet({
          id: "sign",
          isGroupable: false,
          name: "Sign",
          values: [
            facetValue({ count: 1, depth: 1, id: "b", name: "B", path: "B" }),
          ],
        }),
      ]);
      const [tag] = createGroupItems(hidden, GROUP);
      const [sign] = tag?.children ?? [];

      expect(tag?.children).toHaveLength(1);
      expect(sign?.label).toBe("Sign");
      expect(isOfferedRow(sign ?? NO_NODE)).toBe(false);
    });

    describe(toTaggedIds, () => {
      const both = [
        "venus@@Planet / Personal / Venus",
        "venus@@Benefic / Venus",
      ];

      it("ticks a shared tag everywhere when one of its rows is ticked", () => {
        expect(toTaggedIds([both[0] ?? ""], [])).toStrictEqual(["venus"]);
      });

      it("clears it everywhere when one of its rows is cleared", () => {
        expect(toTaggedIds([both[1] ?? ""], both)).toStrictEqual([]);
      });

      it("keeps the other ticked tags", () => {
        expect(toTaggedIds(["sun", ...both], [...both])).toStrictEqual([
          "sun",
          "venus",
        ]);
        expect(toTaggedIds([], ["sun"])).toStrictEqual([]);
      });
    });

    it("nests Element and what lies beneath it inside Zodiac after its signs", () => {
      const row = (depth: number, label: string): TagItemRow => ({
        depth,
        id: label,
        node: { label, value: label },
      });
      const [sign] = nestTagItems([
        row(1, "Zodiac"),
        row(2, "Aries"),
        row(1, "Element"),
        row(2, "Fire"),
        row(3, "Aries"),
        row(1, "Dignity"),
      ]);

      expect(sign?.label).toBe("Zodiac");
      expect(sign?.children?.map((child) => child.label)).toStrictEqual([
        "Aries",
        "Element",
      ]);
      expect(sign?.children?.[1]?.children?.[0]?.children).toHaveLength(1);
    });

    describe(nestZodiacNodes, () => {
      const node = (label: string): CascaderNode => ({ label, value: label });
      const labels = (nodes: readonly CascaderNode[]): string[] =>
        nodes.map((entry) => entry.label);

      it("moves Element, Modality and Polarity after the signs inside Zodiac", () => {
        const zodiac: CascaderNode = {
          children: [node("Aries"), node("Taurus")],
          label: "Zodiac",
          value: "Zodiac",
        };
        const nested = nestZodiacNodes([
          zodiac,
          node("Element"),
          node("Modality"),
          node("Transit"),
          node("Polarity"),
        ]);

        expect(labels(nested)).toStrictEqual(["Zodiac", "Transit"]);
        expect(labels(nested[0]?.children ?? [])).toStrictEqual([
          "Aries",
          "Taurus",
          "Element",
          "Modality",
          "Polarity",
        ]);
      });

      it("leaves the rows as they are without Zodiac", () => {
        const rows = [node("Element"), node("Transit")];

        expect(nestZodiacNodes(rows)).toStrictEqual(rows);
      });
    });

    describe(toRowValues, () => {
      it("passes the ids of unshared tags through", () => {
        expect(toRowValues(["benefic"], [{ values: BODY }])).toStrictEqual([
          "benefic",
        ]);
      });
    });

    it("never promotes the rows beneath a repeated tag to the level above it", () => {
      const node = (label: string): CascaderNode => ({ label, value: label });
      const rows = [
        { depth: 1, id: "a", node: node("A") },
        { depth: 2, id: "s", node: node("S") },
        { depth: 1, id: "b", node: node("B") },
        { depth: 2, id: "s", node: node("S again") },
        { depth: 3, id: "t", node: node("T") },
      ];
      const nested = nestTagItems(dropListedRows(rows, false));

      expect(nested.map((item) => item.label)).toStrictEqual(["A", "B"]);
      expect(nested[0]?.children?.map((item) => item.label)).toStrictEqual([
        "S",
      ]);
      expect(nested[1]?.children).toBeUndefined();
    });

    it("holds the units of a root the menu leaves out in its folder, listing none at the top level", () => {
      const fields = createEventGroupFields([
        facet({
          id: "duration",
          isGroupable: false,
          name: "Duration",
          values: [
            facetValue({
              count: 2,
              depth: 1,
              id: "hours",
              name: "Hours",
              path: "Hours",
            }),
            facetValue({
              count: 1,
              depth: 1,
              id: "days",
              name: "Days",
              path: "Days",
            }),
          ],
        }),
      ]);
      const [tag] = createGroupItems(fields, GROUP);
      const [duration] = tag?.children ?? [];

      expect(tag?.children).toHaveLength(1);
      expect(duration?.label).toBe("Duration");
      expect(isOfferedRow(duration ?? NO_NODE)).toBe(false);
      expect(duration?.children?.map((item) => item.label)).toStrictEqual([
        "Hours",
        "Days",
      ]);
    });
  });
});
