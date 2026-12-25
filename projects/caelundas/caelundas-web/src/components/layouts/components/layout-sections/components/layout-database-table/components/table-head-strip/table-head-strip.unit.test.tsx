import { render, screen } from "@testing-library/react";
import { createRef as createReference } from "react";
import { describe, expect, it } from "vitest";

import { TableHeadStrip } from "./table-head-strip";

import type { TableColumn } from "../../layout-database-table.types";

const COLUMNS: TableColumn[] = [
  { icon: "hash", id: "number", kind: "number", label: "#" },
  { icon: "text", id: "name", kind: "name", label: "Name" },
  { id: "attribute", kind: "attribute", label: "Venus", prefix: "venus" },
];

describe(TableHeadStrip, () => {
  it("applies its class name", () => {
    render(
      <TableHeadStrip
        className="table-head-strip"
        columns={COLUMNS}
      />,
    );

    expect(screen.getByTestId("table-head-strip").className).toBe(
      "table-head-strip",
    );
  });

  it("heads each column and is at least as wide as they are together", () => {
    render(<TableHeadStrip columns={COLUMNS} />);

    expect(
      screen.getAllByRole("columnheader").map((head) => head.textContent),
    ).toStrictEqual(["#", "Name", "Venus"]);
    expect(screen.getByRole("table").style.width).toBe("max(100%, 38rem)");
  });

  it("names each column, leading each name with a symbol", () => {
    render(<TableHeadStrip columns={COLUMNS} />);

    const heads = screen.getAllByRole("columnheader");

    expect(heads.map((head) => head.textContent)).toStrictEqual([
      "#",
      "Name",
      "Venus",
    ]);
    expect(
      heads.every((head) =>
        head.querySelector("[data-testid='attribute-lead']"),
      ),
    ).toBe(true);
  });

  it("prefers a name's glyph to its icon, in the header too", () => {
    render(<TableHeadStrip columns={COLUMNS} />);

    const venus = screen.getAllByRole("columnheader")[2];

    expect(venus?.querySelector("[data-testid='event-glyphs']")).not.toBeNull();
  });

  it("keeps the number column narrow", () => {
    render(<TableHeadStrip columns={COLUMNS} />);

    expect(screen.getAllByRole("columnheader")[0]?.className).toContain("w-12");
  });

  it("sizes a hidden cell for each column", () => {
    render(<TableHeadStrip columns={COLUMNS} />);

    const sizer = screen.getByTestId("table-sizer");

    expect(sizer.getAttribute("aria-hidden")).toBe("true");
    expect(
      [...sizer.querySelectorAll("th")].map((cell) => cell.style.width),
    ).toStrictEqual(["4rem", "20rem", "14rem"]);
  });

  it("clips what is wider than it", () => {
    const scrollReference = createReference<HTMLDivElement>();

    render(
      <TableHeadStrip
        columns={COLUMNS}
        scrollReference={scrollReference}
      />,
    );

    expect(scrollReference.current?.className).toContain("overflow-hidden");
  });
});
