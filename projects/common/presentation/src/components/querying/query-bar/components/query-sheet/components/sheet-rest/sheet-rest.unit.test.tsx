import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Eye } from "lucide-react";
import { useState } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { SheetRest } from "./sheet-rest";

import type { ReactNode } from "react";

const ENTRIES = [
  { icon: Eye, label: "View", render: () => <p>Every view</p> },
  { icon: null, label: "Page", render: () => <p>Every page</p> },
];

function Harness(): ReactNode {
  const [entry, setEntry] = useState<string>();

  return (
    <SheetRest
      className="sheet-rest"
      entries={ENTRIES}
      entry={entry}
      onEntry={setEntry}
    />
  );
}

describe(SheetRest, () => {
  beforeEach(() => {
    cleanup();
  });

  it("applies its class name", () => {
    render(<Harness />);

    expect(screen.getByTestId("sheet-rest").className).toBe("sheet-rest");
  });

  it("draws an entry's icon, where it has one", () => {
    render(<Harness />);

    expect(
      screen
        .getAllByRole("button")
        .map((row) => row.querySelector("svg") !== null),
    ).toStrictEqual([true, false]);
  });

  it("draws the entry picked and moves the focus there and back", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "View" }));

    expect(screen.getByText("Every view")).toBeDefined();
    expect(document.activeElement?.textContent).toBe("All options");

    fireEvent.click(screen.getByRole("button", { name: "All options" }));

    expect(document.activeElement?.textContent).toBe("View");
  });
});
