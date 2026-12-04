import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import {
  INITIAL_TABLE_GROUPS,
  TableGroupsContext,
  UNPROVIDED_TABLE_GROUPS,
} from "../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.constants";
import { createEventGroupFields } from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.utilities";
import { useGroupStrip } from "../../use-group-strip";

import { useStripRuns } from "./use-strip-runs";

import type { TableGroupsState } from "../../../../../components/calendar-display/calendar-table/components/table-groups-provider/table-groups-provider.types";
const { toGrouping, toGroupValue } = renderHook(() => useGroupStrip()).result
  .current;

const toNames = (
  chips: Parameters<typeof listGroupChipNames>[0],
  state: Pick<TableGroupsState, "groupIds" | "picked">,
): string[] =>
  renderHook(() => useStripRuns().listGroupChipNames(chips), {
    wrapper: ({ children }) =>
      createElement(
        TableGroupsContext,
        {
          value: {
            ...UNPROVIDED_TABLE_GROUPS,
            state: { ...INITIAL_TABLE_GROUPS, ...state },
          },
        },
        children,
      ),
  }).result.current;

const FIELDS = createEventGroupFields([
  {
    id: "aspect",
    name: "Aspect",
    values: [
      { count: 3, depth: 1, id: "simple", name: "Simple", path: "Simple" },
      {
        count: 2,
        depth: 2,
        id: "major",
        name: "Major",
        path: "Simple / Major",
      },
      {
        count: 1,
        depth: 3,
        id: "conjunct",
        name: "Conjunct",
        path: "Simple / Major / Conjunct",
      },
      {
        count: 2,
        depth: 1,
        id: "compound",
        name: "Compound",
        path: "Compound",
      },
      {
        count: 1,
        depth: 2,
        id: "stellium",
        name: "Stellium",
        path: "Compound / Stellium",
      },
    ],
  },
]);
const ASPECT = "tag:aspect";

const {
  flattenGroupRuns,
  iconGroupRun,
  labelGroupRun,
  listGroupChipNames,
  pathGroupRun,
  toGroupRuns,
  toRunLevels,
} = renderHook(() => useStripRuns()).result.current;

describe(useStripRuns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useStripRuns());

    expect(result.current).toStrictEqual({
      flattenGroupRuns: expect.any(Function) as unknown,
      iconGroupRun: expect.any(Function) as unknown,
      labelGroupRun: expect.any(Function) as unknown,
      listGroupChipNames: expect.any(Function) as unknown,
      pathGroupRun: expect.any(Function) as unknown,
      toGroupRuns: expect.any(Function) as unknown,
      toRunLevels: expect.any(Function) as unknown,
    });
  });

  describe(toGroupRuns, () => {
    it("gathers consecutive levels of one field into one run", () => {
      const runs = toGroupRuns([
        { field: ASPECT },
        { field: ASPECT, parent: "compound" },
        { field: "period" },
      ]);

      expect(runs.map((run) => run.levels.length)).toStrictEqual([2, 1]);
    });

    it("round-trips through flattenGroupRuns", () => {
      const levels = [{ field: ASPECT }, { field: ASPECT, parent: "simple" }];

      expect(flattenGroupRuns(toGroupRuns(levels))).toStrictEqual(levels);
    });
  });

  describe(toRunLevels, () => {
    it("lists the grouping's level indexes each run covers", () => {
      const runs = toGroupRuns([
        { field: ASPECT },
        { field: ASPECT, parent: "compound" },
        { field: "period" },
      ]);

      expect(toRunLevels(runs)).toStrictEqual([[0, 1], [2]]);
    });
  });

  describe(labelGroupRun, () => {
    it("names a run by the tags it groups beneath, not their path", () => {
      const [run] = toGroupRuns([
        { field: ASPECT },
        { field: ASPECT, parent: "compound" },
      ]);

      expect(run === undefined ? "" : labelGroupRun(run, FIELDS)).toBe(
        "Compound",
      );
    });

    it("names a run of the root's own children by the root", () => {
      const [run] = toGroupRuns([{ field: ASPECT }]);

      expect(run === undefined ? "" : labelGroupRun(run, FIELDS)).toBe(
        "Aspect",
      );
    });
  });

  describe(pathGroupRun, () => {
    it("writes the root, then the tags beneath it", () => {
      const [run] = toGroupRuns([
        { field: ASPECT },
        { field: ASPECT, parent: "compound" },
      ]);

      expect(run === undefined ? "" : pathGroupRun(run, FIELDS)).toBe(
        "Aspect › Compound",
      );
    });

    it("writes the root alone for its own children", () => {
      const [run] = toGroupRuns([{ field: ASPECT }]);

      expect(run === undefined ? "" : pathGroupRun(run, FIELDS)).toBe("Aspect");
    });
  });

  describe(iconGroupRun, () => {
    it("leads with the tag's own icon beneath a tag, else the root's", () => {
      const [beneath] = toGroupRuns([{ field: ASPECT, parent: "compound" }]);
      const [own] = toGroupRuns([{ field: ASPECT }]);
      const compound = FIELDS.find((field) => field.id === ASPECT)?.nodes.find(
        (node) => node.id === "compound",
      );

      expect(beneath === undefined ? "" : iconGroupRun(beneath, FIELDS)).toBe(
        compound?.icon,
      );
      expect(own === undefined ? "" : iconGroupRun(own, FIELDS)).toBe(
        FIELDS.find((field) => field.id === ASPECT)?.icon,
      );
    });
  });

  describe(toGrouping, () => {
    it("keeps one level of picked tags as more are ticked", () => {
      const first = toGrouping(["compound", "simple"], [], FIELDS);
      const second = toGrouping(
        [...toGroupValue(first, FIELDS), "stellium"],
        first,
        FIELDS,
      );

      expect(second).toStrictEqual([
        { field: ASPECT, tags: ["simple", "compound", "stellium"] },
      ]);
    });
  });

  describe("the name of picked tags", () => {
    const every = FIELDS[0]?.values.map((value) => value.id) ?? [];
    const run = (tags: string[]): ReturnType<typeof toGroupRuns>[number] => ({
      field: ASPECT,
      levels: [{ field: ASPECT, tags }],
    });

    it("counts every leaf beneath the root as its plural, with the root's own icon", () => {
      expect(labelGroupRun(run(["conjunct", "stellium"]), FIELDS)).toBe(
        "2 Aspects",
      );
      expect(iconGroupRun(run(["conjunct", "stellium"]), FIELDS)).toBe(
        FIELDS[0]?.icon,
      );
    });

    it("names a parent picked itself beside the leaves, and counts no tag between", () => {
      expect(labelGroupRun(run(every), FIELDS)).toBe(
        "Simple, Compound, 2 Aspects",
      );
      expect(labelGroupRun(run(["simple", "major", "conjunct"]), FIELDS)).toBe(
        "Simple, Conjunct",
      );
      expect(labelGroupRun(run(["compound", "stellium"]), FIELDS)).toBe(
        "Compound, Stellium",
      );
    });

    it("shows one tag by its own name and lists the names for the tooltip", () => {
      expect(labelGroupRun(run(["stellium"]), FIELDS)).toBe("Stellium");
      expect(pathGroupRun(run(["stellium", "conjunct"]), FIELDS)).toBe(
        "Aspect › Conjunct, Stellium",
      );
    });
  });

  describe(listGroupChipNames, () => {
    const state = {
      groupIds: ["/0:alpha", "/0:beta"],
      picked: [
        { color: undefined, id: "/0:alpha", label: "Alpha" },
        { color: undefined, id: "/0:gone", label: "Gone" },
      ],
    };

    it("names a chip for each run, then each group picked that the layout still holds", () => {
      expect(
        toNames(
          {
            fields: FIELDS,
            isDefaultGrouping: false,
            runs: toGroupRuns([{ field: ASPECT }, { field: "year" }]),
            view: "charts",
          },
          state,
        ),
      ).toStrictEqual(["Aspect", "Start / Year", "Alpha"]);
    });

    it("names no picked group in a view that lists none", () => {
      expect(
        toNames(
          {
            fields: FIELDS,
            isDefaultGrouping: false,
            runs: toGroupRuns([{ field: ASPECT }]),
            view: "month",
          },
          state,
        ),
      ).toStrictEqual(["Aspect"]);
    });

    it("names the one Tags chip of the default grouping", () => {
      expect(
        toNames(
          {
            fields: FIELDS,
            isDefaultGrouping: true,
            runs: [],
            view: "table",
          },
          { groupIds: [], picked: [] },
        ),
      ).toStrictEqual(["Tags"]);
    });
  });
});
