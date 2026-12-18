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
 * The tags the link's grouping picks, in order.
 */
function readGroupedTags(): string[] {
  const router = vi.mocked(getRouter).mock.results.at(-1)?.value;

  if (router === undefined) {
    return [];
  }

  const group: unknown = router.state.location.search.group;
  const levels = Array.isArray(group) ? (group as { tags?: string[] }[]) : [];

  return levels.flatMap((level) => level.tags ?? []);
}

const ALL_EVENTS = encodeURIComponent(
  JSON.stringify({ combinator: "and", id: "root", rules: [], type: "group" }),
);

describe("the Group menu from the default", () => {
  it("stays open across every pick, from the first to the last", async () => {
    await renderCalendarRoute(`/?layout.date=2026-03-01&filter=${ALL_EVENTS}`);

    const strip = await screen.findByTestId("group-strip");

    fireEvent.click(within(strip).getByRole("button", { name: "Tags" }));
    await expectMenuOpen();

    // The default groups by the roots' children, not by each root itself.
    expect(findRow("Sign").getAttribute("aria-selected")).toBe("false");

    fireEvent.click(
      within(findRow("Sign")).getByRole("button", { name: "Expand Sign" }),
    );
    fireEvent.click(await waitFor(() => findRow("Transit")));

    await waitFor(() => {
      expect(readGroupedTags()).toStrictEqual(["sign_transit_full"]);
    });
    await expectMenuOpen();

    fireEvent.click(findRow("Aries"));

    await waitFor(() => {
      expect(readGroupedTags()).toStrictEqual([
        "sign_zodiac_aries",
        "sign_transit_full",
      ]);
    });
    await expectMenuOpen();

    expect(within(strip).getByText("2 Signs")).toBeDefined();

    fireEvent.click(findRow("Transit"));
    await waitFor(() => {
      expect(readGroupedTags()).toStrictEqual(["sign_zodiac_aries"]);
    });
    fireEvent.click(findRow("Aries"));

    await waitFor(() => {
      expect(readGroupedTags()).toStrictEqual([]);
    });
    await expectMenuOpen();
  });
});
