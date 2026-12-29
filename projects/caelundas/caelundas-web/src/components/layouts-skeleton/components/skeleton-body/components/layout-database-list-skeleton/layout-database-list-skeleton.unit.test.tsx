import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LayoutDatabaseListSkeleton } from "./layout-database-list-skeleton";

describe(LayoutDatabaseListSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutDatabaseListSkeleton className="layout-database-list-skeleton" />,
    );

    expect(screen.getByTestId("layout-database-list-skeleton").className).toBe(
      "layout-database-list-skeleton",
    );
  });

  it("fills its page with closed cards", () => {
    render(<LayoutDatabaseListSkeleton />);

    expect(
      screen.getByTestId("layout-database-list-skeleton").children,
    ).toHaveLength(12);
  });
});
