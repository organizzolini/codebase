import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BUILDER_WAIT } from "../../../../../testing/calendar/calendar-page";
import { renderCalendarRoute } from "../../../../../testing/render-route";
import { getRouter } from "../../../../router";

// The route helper builds its own router, so the one it built is kept for
// a test that reads its link.
vi.mock(import("../../../../router"), async (importOriginal) => {
  const original = await importOriginal();

  return { ...original, getRouter: vi.fn(original.getRouter) };
});

vi.setConfig({ testTimeout: 45_000 });

/**
 * Waits for the Group list to be open, which a pick must never close.
 */
async function expectMenuOpen(): Promise<void> {
  await expect(screen.findByTestId("query-menu-tree")).resolves.toBeDefined();
}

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
 * The levels of the link's grouping, as the plain data the link holds.
 */
function readGroup(): unknown {
  const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

  const group: unknown = router?.state.location.search.group;

  // The router's shared objects are not plain ones, which a strict match tells apart.
  return group === undefined ? undefined : structuredClone(group);
}

const ALL_EVENTS = encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
);

describe("the Group menu from the default", () => {
  it("stays open across every pick, from the first to the last", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01&filter=${ALL_EVENTS}`);

    const strip = await screen.findByTestId("group-strip");

    fireEvent.click(within(strip).getByRole("button", { name: "Group" }));
    await expectMenuOpen();

    // The default ticks no box here, so a pick starts a grouping of its own.
    expect(
      screen
        .getByRole("checkbox", { name: "Body" })
        .getAttribute("aria-checked"),
    ).toBe("false");

    fireEvent.click(screen.getByRole("button", { name: "Expand Body" }));
    fireEvent.click(await waitFor(() => findRow("Mars")));

    await waitFor(() => {
      expect(readGroup()).toStrictEqual([
        { field: "tag:body", tags: ["body_mars"] },
      ]);
    }, BUILDER_WAIT);
    await expectMenuOpen();
    // The strip has redrawn once its facet reads the pick.
    await within(strip).findByText("Mars", {}, BUILDER_WAIT);

    fireEvent.click(findRow("Sun"));

    await waitFor(() => {
      expect(readGroup()).toStrictEqual([
        { field: "tag:body", tags: ["body_mars", "body_sun"] },
      ]);
    }, BUILDER_WAIT);
    await expectMenuOpen();

    await expect(
      within(strip).findByText("2 of 5 Bodies", {}, BUILDER_WAIT),
    ).resolves.toBeDefined();

    fireEvent.click(findRow("Mars"));
    await waitFor(() => {
      expect(readGroup()).toStrictEqual([
        { field: "tag:body", tags: ["body_sun"] },
      ]);
    }, BUILDER_WAIT);
    await within(strip).findByText("Sun", {}, BUILDER_WAIT);
    fireEvent.click(findRow("Sun"));

    await waitFor(() => {
      expect(readGroup()).toBeUndefined();
    }, BUILDER_WAIT);
    await expectMenuOpen();
  });

  it("adds to the default from its own facet, which shows Event Type ticked", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01&filter=${ALL_EVENTS}`);

    const strip = await screen.findByTestId("group-strip");

    fireEvent.click(within(strip).getByRole("button", { name: "Event Type" }));
    await expectMenuOpen();

    expect(
      screen
        .getByRole("checkbox", { name: "Event Type" })
        .getAttribute("aria-checked"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("checkbox", { name: "Body" }));

    await waitFor(() => {
      expect(readGroup()).toStrictEqual([
        { field: "tag:event-type" },
        { field: "tag:body" },
      ]);
    }, BUILDER_WAIT);
  });
});
