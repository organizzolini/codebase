import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { LayoutDatabaseCardsSkeleton } from "./layout-database-cards-skeleton";

describe(LayoutDatabaseCardsSkeleton, () => {
  it("applies its class name", () => {
    render(
      <LayoutDatabaseCardsSkeleton
        className="layout-database-cards-skeleton"
        layout="list"
      />,
    );

    expect(screen.getByTestId("layout-database-cards-skeleton").className).toBe(
      "layout-database-cards-skeleton",
    );
  });

  it.each(["grid", "list"] as const)(
    "fills a %s's page with closed cards, hidden from assistive technology",
    (layout) => {
      render(<LayoutDatabaseCardsSkeleton layout={layout} />);

      expect(screen.getAllByRole("listitem", { hidden: true })).toHaveLength(
        12,
      );
      expect(screen.queryByRole("list")).toBeNull();
    },
  );
});
