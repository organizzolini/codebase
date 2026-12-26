import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Crosshair } from "lucide-react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { FacetMenu } from "./facet-menu";

describe(FacetMenu, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws its rows from its button, an idle one disabled", async () => {
    const onSelect = vi.fn<() => void>();
    render(
      <FacetMenu
        className="facet-menu"
        items={[
          undefined,
          { icon: Crosshair, label: "Only", onSelect },
          { icon: Crosshair, label: "Idle", onSelect: undefined },
        ]}
        trigger={<button type="button">name</button>}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "name" }));
    const menu = await screen.findByRole("menu");

    expect(menu.className).toContain("facet-menu");
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    expect(
      screen
        .getByRole("menuitem", { name: "Idle" })
        .getAttribute("aria-disabled"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("menuitem", { name: "Only" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
