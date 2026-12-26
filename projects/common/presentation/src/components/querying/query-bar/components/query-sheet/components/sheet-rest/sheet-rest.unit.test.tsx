import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it } from "vitest";

import { SheetRest } from "./sheet-rest";

import type { ReactNode } from "react";

const ENTRIES = [{ label: "View", render: () => <p>Every view</p> }];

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

  it("draws the entry picked and moves the focus there and back", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "View" }));

    expect(screen.getByText("Every view")).toBeDefined();
    expect(document.activeElement?.textContent).toBe("All options");

    fireEvent.click(screen.getByRole("button", { name: "All options" }));

    expect(document.activeElement?.textContent).toBe("View");
  });
});
