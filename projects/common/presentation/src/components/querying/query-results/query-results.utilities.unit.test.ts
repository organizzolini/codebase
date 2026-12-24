import { act, render } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";

import { RELEVANCE_SORT } from "../query-bar/query-bar.constants";
import { toQueryInput } from "../query-bar/query-bar.utilities";

import { QueryResults } from "./query-results";
import {
  CATALOG,
  COLUMNS,
  renderCard,
  renderCells,
  serveReads,
  toMemory,
  withClient,
} from "./query-results.fixtures";
import {
  formatValue,
  toBusyClassName,
  toError,
  toIndent,
} from "./query-results.utilities";

import type { QueryState } from "../query-bar/query-bar.types";
import type { FakeReads, Item } from "./query-results.fixtures";
import type { ReactElement } from "react";

const RULE = { field: "weight", operator: "IS" as const, values: ["1"] };
const ASCENDING = { field: "weight", order: "ASCENDING" as const };
const RELEVANCE = { field: RELEVANCE_SORT, order: "DESCENDING" as const };

const QUERY: QueryState = {
  display: [],
  filtering: { rules: [RULE] },
  grouping: { levels: ["color"] },
  layout: "list",
  selecting: { attributes: ["weight"] },
  sorting: { levels: [ASCENDING] },
  viewing: { view: "first" },
};

/** What the API is sent of a query, apart from its page. */
function sent(value: QueryState): string {
  const { pagination: _pagination, ...input } = toQueryInput(value);

  return JSON.stringify(input);
}

/** Lets the reads asked so far answer. */
async function settle(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

/** Draws the results of one query after another, over the same memory. */
async function show(
  values: readonly [QueryState, ...QueryState[]],
  depth: number,
): Promise<FakeReads> {
  const reads = serveReads();
  const results = toMemory();
  const toPage = (value: QueryState): ReactElement =>
    createElement(QueryResults<Item>, {
      catalog: CATALOG,
      columns: COLUMNS,
      depth,
      noun: "items",
      onChange: () => undefined,
      onTotal: () => undefined,
      readLevel: reads.readLevel,
      readRows: reads.readRows,
      renderCard,
      renderCells,
      results,
      rowKey: (item) => item.id,
      value,
    });
  const [first, ...rest] = values;
  const view = render(toPage(first), { wrapper: withClient() });
  await settle();

  for (const value of rest) {
    view.rerender(toPage(value));
    await settle();
  }

  return reads;
}

describe("query-results utilities", () => {
  describe("a changed query", () => {
    it.each<[string, Partial<QueryState>, boolean]>([
      [
        "another filter value",
        { filtering: { rules: [{ ...RULE, values: ["2"] }] } },
        true,
      ],
      [
        "an excluded filter",
        { filtering: { rules: [{ ...RULE, negated: true }] } },
        true,
      ],
      [
        "a filter not excluded",
        { filtering: { rules: [{ ...RULE, negated: false }] } },
        false,
      ],
      [
        "a blank value beside a filled one",
        { filtering: { rules: [{ ...RULE, values: ["1", " "] }] } },
        false,
      ],
      [
        "a filter with no value",
        {
          filtering: {
            rules: [
              RULE,
              { field: "color", operator: "BETWEEN", values: ["", ""] },
            ],
          },
        },
        false,
      ],
      ["no filter", { filtering: undefined }, true],
      ["another group", { grouping: { levels: ["shape"] } }, true],
      [
        "a chosen heading",
        { grouping: { filters: ["color/red"], levels: ["color"] } },
        true,
      ],
      ["another attribute", { selecting: { attributes: ["color"] } }, true],
      [
        "a metric",
        { selecting: { attributes: ["weight"], metrics: ["mean-weight"] } },
        false,
      ],
      [
        "another order",
        { sorting: { levels: [{ ...ASCENDING, order: "DESCENDING" }] } },
        true,
      ],
      [
        "a relevance sort with nothing scored",
        { sorting: { levels: [ASCENDING, RELEVANCE] } },
        false,
      ],
      ["another view", { viewing: { view: "second" } }, true],
      ["another layout", { layout: "table" }, false],
      ["an opened heading", { open: { "color/red": 2 } }, false],
      ["a folded strip", { folded: ["select"] }, false],
      ["another display", { display: ["large"] }, false],
    ])("reads rows again for %s: %j %s", async (_name, change, isAgain) => {
      const next = { ...QUERY, ...change };
      const reads = await show([QUERY, next], 0);

      expect(sent(next) !== sent(QUERY)).toBe(isAgain);
      expect(reads.rowRequests).toHaveLength(isAgain ? 2 : 1);
    });

    it("reads headings again for a metric", async () => {
      const reads = await show(
        [
          QUERY,
          {
            ...QUERY,
            selecting: { attributes: ["weight"], metrics: ["mean-weight"] },
          },
        ],
        1,
      );

      expect(reads.levelRequests).toHaveLength(2);
    });
  });

  describe(toBusyClassName, () => {
    it("dims only what is busy, keeping its other classes", () => {
      expect(toBusyClassName(true, "row")).toBe("row opacity-50");
      expect(toBusyClassName(true)).toBe("opacity-50");
      expect(toBusyClassName(false, "row")).toBe("row");
    });
  });

  describe(toError, () => {
    it("keeps an Error, and makes one of anything else", () => {
      const error = new Error("Down.");

      expect(toError(error)).toBe(error);
      expect(toError("offline").message).toBe("offline");
    });
  });

  describe(toIndent, () => {
    it("indents by a step and a half rem a depth", () => {
      expect(toIndent(0)).toBe("0.5rem");
      expect(toIndent(2)).toBe("3.5rem");
    });
  });

  describe(formatValue, () => {
    it.each([
      [7 / 3, "2.3333"],
      [2, "2"],
      [null, "—"],
      [undefined, "—"],
    ])("writes %s as %s", (value, text) => {
      expect(formatValue(value)).toBe(text);
    });
  });
});
