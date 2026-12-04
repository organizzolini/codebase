import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderCalendarRoute } from "../../../../../../testing/render-route";
import { getRouter } from "../../../../../router";

// The route helper builds its own router, so the one it built is kept for
// a test that reads its link.
vi.mock(import("../../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

vi.setConfig({ testTimeout: 45_000 });

interface LinkedRule {
  id: string;
  operator: string;
  path: string[];
  value: string[];
}

/**
 * The row of the open Group list with a name.
 */
function findRow(name: string): HTMLElement {
  const row = within(screen.getByTestId("query-cascader"))
    .getAllByRole("treeitem")
    .find((item) => item.textContent.trim().startsWith(name));

  if (row === undefined) {
    throw new Error(`No row named ${name}`);
  }

  return row;
}

/**
 * The rules the Group facet owns in the link's filter.
 */
function readGroupRules(): LinkedRule[] {
  const router = vi.mocked(getRouter).mock.results.at(-1)?.value;
  const filter: unknown = router?.state.location.search.filter;
  const rules = (filter as undefined | { rules?: LinkedRule[] })?.rules ?? [];

  return rules.filter((rule) => rule.id.startsWith("group:"));
}

describe("the Group facet's filter rules", () => {
  it("adds a rule for an explicit pick, and removes it when the pick is cleared", async () => {
    await renderCalendarRoute("/?layout.date=2026-03-01");

    const strip = await screen.findByTestId("group-strip");

    // The default grouping holds no rule.
    expect(readGroupRules()).toStrictEqual([]);

    fireEvent.click(within(strip).getByRole("button", { name: "Tags" }));
    await screen.findByTestId("query-cascader");
    fireEvent.click(
      findRow("Sign").querySelector("[data-slot=cascader-item-expander]") ??
        findRow("Sign"),
    );
    fireEvent.click(await waitFor(() => findRow("Transit")));

    await waitFor(() => {
      expect(readGroupRules()).toHaveLength(1);
    });

    expect(readGroupRules()[0]).toMatchObject({
      operator: "has_any_of",
      value: ["tag-transit"],
    });

    fireEvent.click(findRow("Transit"));

    await waitFor(() => {
      expect(readGroupRules()).toStrictEqual([]);
    });
  });
});
