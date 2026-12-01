import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createGroupItems } from "../../calendar-group-strip.utilities";
import { createEventGroupFields } from "../event-group-model/event-group-fields.utilities";

import { GroupRunChips } from "./group-run-chips";

import type { EventFacetValue } from "../../../../calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { GroupRun } from "../../calendar-group-strip.types";
import type { EventGroupLevel } from "../event-group-model/event-groups.types";

const value = (
  id: string,
  name: string,
  depth: number,
  path: string,
): EventFacetValue => ({ count: 1, depth, id, name, path });
const FIELDS = createEventGroupFields([
  {
    id: "body",
    name: "Body",
    values: [
      value("planet", "Planet", 1, "Planet"),
      value("inner", "Inner", 2, "Planet / Inner"),
      value("jupiter", "Jupiter", 3, "Planet / Inner / Jupiter"),
      value("neptune", "Neptune", 2, "Planet / Neptune"),
    ],
  },
  {
    id: "sign",
    name: "Sign",
    values: [value("aries", "Aries", 1, "Aries")],
  },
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
  const box = row?.querySelector('[data-slot="cascader-item-checkbox"]');

  if (box === null || box === undefined) {
    throw new Error(`No box for ${name}`);
  }

  return box;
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
      onGroupingChange={onGroupingChange}
      runLevels={grouping.map((_level, index) => [index])}
      runs={runs}
      view="table"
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
  it("says the count and the plural of the tag above them all", () => {
    renderChips([BODY]);

    expect(screen.getByText("4 Planets")).toBeDefined();
    expect(
      screen.getByTitle("Body › Planet, Inner, Jupiter, Neptune"),
    ).toBeDefined();
  });

  it("says one tag by its own name", () => {
    renderChips([{ field: "tag:body", tags: ["neptune"] }]);

    expect(screen.getByText("Neptune")).toBeDefined();
  });

  it("ticks every tag beneath a parent but not the parent itself", async () => {
    const { onGroupingChange } = renderChips([
      { field: "tag:sign", tags: ["aries"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Aries" }));
    await search("Planet");
    fireEvent.click(findBox("Planet"));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      {
        field: "tag:body",
        tags: ["inner", "jupiter", "neptune"],
      },
      { field: "tag:sign", tags: ["aries"] },
    ]);
  });

  it("clears them all when the parent's box is cleared", async () => {
    const { onGroupingChange } = renderChips([
      { field: "tag:body", tags: ["inner", "jupiter", "neptune"] },
      { field: "tag:sign", tags: ["aries"] },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "3 Planets" }));
    await search("Planet");
    fireEvent.click(findBox("Planet"));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:sign", tags: ["aries"] },
    ]);
  });

  it("picks a branch alone when its name, not its box, is pressed", async () => {
    const { onGroupingChange } = renderChips([BODY]);

    fireEvent.click(screen.getByRole("button", { name: "4 Planets" }));
    await search("Inner");
    fireEvent.click(screen.getByText("Inner"));

    expect(onGroupingChange).toHaveBeenCalledExactlyOnceWith([
      { field: "tag:body", tags: ["inner"] },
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
      { field: "tag:body", tags: ["inner", "jupiter", "neptune"] },
      { field: "tag:sign", tags: ["aries"] },
    ]);
  });
});
