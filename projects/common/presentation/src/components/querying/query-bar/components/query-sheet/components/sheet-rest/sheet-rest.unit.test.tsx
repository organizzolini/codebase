import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Eye } from "lucide-react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetRest } from "./sheet-rest";

import type { QuerySheetView } from "../../query-sheet.types";
import type { SheetRestProperties } from "./sheet-rest";
import type { ReactNode } from "react";

const ENTRIES = [
  { icon: Eye, label: "View", render: () => <p>Every view</p> },
  {
    icon: null,
    keepsPage: true,
    label: "Page",
    render: () => <p>Every page</p>,
  },
];
const ROWS: SheetRestProperties["rows"] = ENTRIES.map(({ icon, label }) => ({
  count: 0,
  icon,
  name: label,
  view: { entry: label, menu: "rest" },
}));

function Harness({
  onClose = vi.fn<() => void>(),
}: Readonly<Partial<Pick<SheetRestProperties, "onClose">>>): ReactNode {
  const [view, setView] = useState<QuerySheetView>({ menu: "rest" });
  const { entry, left } =
    view.menu === "rest" ? view : { entry: undefined, left: undefined };

  return (
    <SheetRest
      className="sheet-rest"
      entry={ENTRIES.find(({ label }) => label === entry)}
      left={left}
      onClose={onClose}
      onView={setView}
      rows={ROWS}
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

  it("draws a row's icon, where it has one", () => {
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
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "All options" }));

    expect(document.activeElement?.textContent).toBe("View");
  });

  it("closes from beside an entry that keeps the page in use", () => {
    const onClose = vi.fn<() => void>();
    render(<Harness onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Page" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
