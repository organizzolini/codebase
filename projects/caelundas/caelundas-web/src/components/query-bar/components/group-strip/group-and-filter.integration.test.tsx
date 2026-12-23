import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { renderCalendarRoute } from "../../../../../testing/render-route";
import { getRouter } from "../../../../router";

// The route helper builds its own router, so the one it built is kept for
// a test that reads its link.
vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

vi.setConfig({ testTimeout: 45_000 });

const ALL_EVENTS = encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
);

/**
 * The row of the open Group list with a name.
 */
function findRow(name: string): HTMLElement {
  const row = within(screen.getByTestId("query-menu-tree"))
    .getAllByRole("treeitem")
    .find((item) => item.textContent.trim().startsWith(name));

  if (row === undefined) {
    throw new Error(`No row named ${name}`);
  }

  return row;
}

/**
 * The open link's parameters.
 */
function readSearch(): Record<string, unknown> {
  const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

  return { ...router?.state.location.search };
}

describe("the Group facet beside the filter", () => {
  it("writes no filter rule when the grouping is narrowed to a tag", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01&filter=${ALL_EVENTS}`);

    const strip = await screen.findByTestId("group-strip");
    const before = readSearch()["filter"];

    fireEvent.click(within(strip).getByRole("button", { name: "Tags" }));
    await screen.findByTestId("query-menu-tree");
    fireEvent.click(
      within(findRow("Sign")).getByRole("button", { name: "Expand Sign" }),
    );
    fireEvent.click(await waitFor(() => findRow("Transit")));

    await waitFor(() => {
      expect(readSearch()["group"]).toBeDefined();
    });

    expect(readSearch()["filter"]).toStrictEqual(before);
  });

  it("draws an event in none of the groups under Other", async () => {
    const group = encodeURIComponent(
      JSON.stringify([{ field: "body", tags: ["body_planet_mercury"] }]),
    );

    await renderCalendarRoute(
      `/?layout=table&layout.date=2026-03-01&filter=${ALL_EVENTS}&group=${group}`,
    );

    await waitFor(() => {
      expect(document.body.textContent).toContain("Other");
    });
  });
});
