import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DropdownMenu, DropdownMenuContent } from "@codebase/presentation";

import { PageSizes } from "./page-sizes";

import type { ReactNode } from "react";

/** Puts what it holds in an open menu. */
function OpenMenu(properties: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <DropdownMenu open>
      <DropdownMenuContent>{properties.children}</DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Renders the sizes in an open menu, the size showing being 24. */
function renderOpen(onSizeChange: (size: number) => void): void {
  render(
    <DropdownMenu open>
      <DropdownMenuContent>
        <PageSizes
          onSizeChange={onSizeChange}
          size={24}
        />
      </DropdownMenuContent>
    </DropdownMenu>,
  );
}

describe(PageSizes, () => {
  it("applies its class name", () => {
    render(
      <PageSizes
        className="page-sizes"
        onSizeChange={vi.fn<(size: number) => void>()}
        size={24}
      />,
      { wrapper: OpenMenu },
    );

    expect(screen.getByTestId("page-sizes").className).toBe("page-sizes");
  });

  it("offers 12, 24, 48 and 96, checking the one showing", () => {
    renderOpen(vi.fn<(size: number) => void>());

    const items = screen.getAllByRole("menuitemradio");

    expect(items.map(({ textContent }) => textContent)).toStrictEqual([
      "12",
      "24",
      "48",
      "96",
    ]);
    expect(
      items.map((item) => item.getAttribute("aria-checked")),
    ).toStrictEqual(["false", "true", "false", "false"]);
  });

  it("hands over the size picked", () => {
    const onSizeChange = vi.fn<(size: number) => void>();

    renderOpen(onSizeChange);
    fireEvent.click(screen.getByRole("menuitemradio", { name: "96" }));

    expect(onSizeChange).toHaveBeenCalledExactlyOnceWith(96);
  });
});
