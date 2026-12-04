import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  facet,
  facetValue,
} from "../../../../../../../../testing/calendar/calendar-builders";
import { createEventGroupFields } from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";
import { createGroupItems } from "../../../../../../querying/query-bar/components/group-strip/group-strip.utilities";

import { GroupRunChips } from "./group-run-chips";

import type { FacetValueFieldsFragment } from "../../../../../../../graphql/generated/operations";
import type { EventGroupLevel } from "../../../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { GroupRun } from "../../../../../../querying/query-bar/components/group-strip/group-strip.types";

const value = (
  id: string,
  name: string,
  depth: number,
  path: string,
): FacetValueFieldsFragment => facetValue({ count: 1, depth, id, name, path });
const FIELDS = createEventGroupFields([
  facet({
    id: "body",
    name: "Body",
    values: [
      value("planet", "Planet", 1, "Planet"),
      value("inner", "Inner", 2, "Planet / Inner"),
      value("jupiter", "Jupiter", 3, "Planet / Inner / Jupiter"),
      value("neptune", "Neptune", 2, "Planet / Neptune"),
    ],
  }),
  facet({
    id: "sign",
    name: "Sign",
    values: [value("aries", "Aries", 1, "Aries")],
  }),
]);
const ITEMS = createGroupItems(FIELDS);
const BODY: EventGroupLevel = {
  field: "tag:body",
  tags: ["planet", "inner", "jupiter", "neptune"],
};

/**
 * The box of a row of the open menu, found by its name.
 */
function findBox(name: string): Element {
  const row = screen.getByText(name).closest("[role]");
  const box = row?.querySelector('[data-slot="parent-box"]');

  if (box === null || box === undefined) {
    throw new Error(`No box for ${name}`);
  }

  return box;
}

/**
 * The row of the open menu with a name.
 */
function findRow(name: string): HTMLElement {
  // A chip of the same name sits outside the menu's rows.
  for (const match of screen.getAllByText(name)) {
    const row = match.closest<HTMLElement>(
      '[role="option"], [role="treeitem"]',
    );

    if (row !== null) {
      return row;
    }
  }

  throw new Error(`No row for ${name}`);
}

/**
 * Renders the chips of a grouping of one level per run.
 */
function renderChips(grouping: EventGroupLevel[]): {
  onGroupingChange: ReturnType<
    typeof vi.fn<(grouping: EventGroupLevel[]) => void>
  >;
} {
  const onGroupingChange = vi.fn<(grouping: EventGroupLevel[]) => void>();
  const runs: GroupRun[] = grouping.map((level) => ({
    field: level.field,
    levels: [level],
  }));

  render(
    <GroupRunChips
      defaultLevels={[]}
      fields={FIELDS}
      isDefaultGrouping={false}
      items={ITEMS}
      layout="table"
      onGroupingChange={onGroupingChange}
      runLevels={grouping.map((_level, index) => [index])}
      runs={runs}
    />,
  );

  return { onGroupingChange };
}

/**
 * Searches the open menu, which lists every match flat.
 */
async function search(text: string): Promise<void> {
  fireEvent.change(await screen.findByPlaceholderText("Group by..."), {
    target: { value: text },
  });
  await screen.findAllByText(text);
}

describe("a chip of picked tags", () => {
  it("counts the leaves beneath the tag above them all, never the tags between", () => {
    renderChips([{ field: "tag:body", tags: ["jupiter", "neptune"] }]);

    expect(screen.getByText("2 Planets")).toBeDefined();
    expect(screen.getByTitle("Body › Jupiter, Neptune")).toBeDefined();
  });

  it("says a parent picked itself by its own name", () => {
    renderChips([{ field: "tag:body", tags: ["planet"] }]);

    expect(screen.getByText("Planet")).toBeDefined();
  });

  it("says a parent picked beside its leaves as both", () => {
    renderChips([BODY]);

    expect(screen.getByText("Planet, 2 Planets")).toBeDefined();
  });

  it("says one tag by its own name", () => {
    renderChips([{ field: "tag:body", tags: ["neptune"] }]);

    expect(screen.getByText("Neptune")).toBeDefined();
  });

  it("ticks a parent alone, never the tags beneath it", async () => {
    const { onGroupingChange } = renderChips([
      { field: "tag:sign", tags: ["aries"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Aries" }));
    await search("Planet");
    fireEvent.click(findBox("Planet"));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:body", tags: ["planet"] },
      { field: "tag:sign", tags: ["aries"] },
    ]);
  });

  it("ticks every leaf beneath a parent from its split button, not the parent itself", async () => {
    const { onGroupingChange } = renderChips([
      { field: "tag:sign", tags: ["aries"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Aries" }));
    await search("Planet");

    const split = screen.getByRole("button", {
      name: "Select all 2 beneath Planet",
    });

    expect(split.getAttribute("aria-pressed")).toBe("false");

    fireEvent.click(split);

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:body", tags: ["jupiter", "neptune"] },
      { field: "tag:sign", tags: ["aries"] },
    ]);
  });

  it("keeps the split button and the parent's box independent of each other", async () => {
    const { onGroupingChange } = renderChips([
      { field: "tag:body", tags: ["planet"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Planet" }));
    await search("Planet");

    // The parent is picked and no leaf beneath it is, so the split button is off.
    expect(Object.hasOwn(findRow("Planet").dataset, "selected")).toBe(true);
    expect(
      screen
        .getByRole("button", { name: "Select all 2 beneath Planet" })
        .getAttribute("aria-pressed"),
    ).toBe("false");

    fireEvent.click(
      screen.getByRole("button", { name: "Select all 2 beneath Planet" }),
    );

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:body", tags: ["planet", "jupiter", "neptune"] },
    ]);
  });

  it("clears every leaf from the pressed split button and leaves the parent's own pick", async () => {
    const { onGroupingChange } = renderChips([
      { field: "tag:body", tags: ["planet", "jupiter", "neptune"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Planet, 2 Planets" }));
    await search("Planet");

    const split = screen.getByRole("button", {
      name: "Deselect all 2 beneath Planet",
    });

    expect(split.getAttribute("aria-pressed")).toBe("true");
    expect(Object.hasOwn(findRow("Planet").dataset, "selected")).toBe(true);

    fireEvent.click(split);

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:body", tags: ["planet"] },
    ]);
  });

  it("shows a parent partly ticked from the leaves beneath it, its own box clear and its split button half on, with a count", async () => {
    renderChips([{ field: "tag:body", tags: ["neptune"] }]);

    fireEvent.click(screen.getByRole("button", { name: "Neptune" }));
    await search("Planet");

    const row = findRow("Planet");

    expect(Object.hasOwn(row.dataset, "selected")).toBe(false);
    expect(Object.hasOwn(row.dataset, "indeterminate")).toBe(true);
    expect(
      screen
        .getByRole("button", { name: "Select all 2 beneath Planet" })
        .getAttribute("aria-pressed"),
    ).toBe("mixed");
    expect(screen.getAllByText("1/2").length).toBeGreaterThan(0);
  });

  it("only opens a branch when its name is pressed, and picks it from its box", async () => {
    const { onGroupingChange } = renderChips([BODY]);

    fireEvent.click(screen.getByRole("button", { name: "Planet, 2 Planets" }));
    await search("Inner");
    fireEvent.click(screen.getByText("Inner"));

    expect(onGroupingChange).not.toHaveBeenCalled();

    fireEvent.click(findBox("Inner"));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:body", tags: ["planet", "jupiter", "neptune"] },
    ]);
  });

  it("moves tags another chip holds of the root into the chip they are picked from", async () => {
    const { onGroupingChange } = renderChips([
      { field: "tag:sign", tags: ["aries"] },
      { field: "tag:body", tags: ["neptune"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Aries" }));
    await search("Planet");
    fireEvent.click(findBox("Planet"));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:body", tags: ["planet", "neptune"] },
      { field: "tag:sign", tags: ["aries"] },
    ]);
  });
});
