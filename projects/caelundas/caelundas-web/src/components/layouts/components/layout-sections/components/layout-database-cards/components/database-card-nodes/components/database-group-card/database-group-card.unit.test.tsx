import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DatabaseGroupCard } from "./database-group-card";

import type { DatabaseGroupCardProperties } from "./database-group-card";

/** Draws a group's card, and gives what a press calls. */
function renderCard(
  properties: Partial<DatabaseGroupCardProperties> = {},
): DatabaseGroupCardProperties["onToggle"] {
  const onToggle = vi.fn<DatabaseGroupCardProperties["onToggle"]>();

  render(
    <DatabaseGroupCard
      facetIcons={[]}
      layout="grid"
      nodeColors={undefined}
      onToggle={onToggle}
      renderOpen={() => "Its events"}
      row={toRow(false)}
      {...properties}
    />,
  );

  return onToggle;
}

/** A group of 1,250 events, open or closed. */
function toRow(expanded: boolean): DatabaseGroupCardProperties["row"] {
  return {
    columnCounts: [],
    depth: 0,
    expanded,
    id: "aspect",
    kind: "group",
    node: {
      children: [],
      count: 1250,
      events: [],
      id: "aspect",
      key: "aspect",
      label: "Aspect",
      level: 0,
    },
  };
}

describe(DatabaseGroupCard, () => {
  it("applies its class name", () => {
    render(
      <DatabaseGroupCard
        className="database-group-card"
        facetIcons={[]}
        layout="grid"
        nodeColors={undefined}
        onToggle={vi.fn<DatabaseGroupCardProperties["onToggle"]>()}
        renderOpen={() => null}
        row={toRow(false)}
      />,
    );

    expect(screen.getByTestId("database-group-card").className).toBe(
      "database-group-card",
    );
  });

  it("is headed by its name and count, and asks to open when pressed", () => {
    const onToggle = renderCard();
    const heading = screen.getByRole("button", { name: /Aspect/u });

    expect(heading.textContent).toContain("1,250");
    expect(screen.queryByText("Its events")).toBeNull();

    fireEvent.click(heading);

    expect(onToggle).toHaveBeenCalledExactlyOnceWith("aspect");
  });

  it("draws what it holds once open", () => {
    renderCard({ row: toRow(true) });

    expect(screen.getByText("Its events")).toBeDefined();
  });
});
