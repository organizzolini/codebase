import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";

import { NumbersQueryBar } from "./numbers-query-bar";

import type { NumbersState } from "../../numbers-page.types";
import type { ReactNode } from "react";

const VALUE: NumbersState = {
  display: [],
  layout: "list",
  selecting: { fields: ["digit-sum"], tags: ["prime"] },
};

describe(NumbersQueryBar, () => {
  it("applies its class name", () => {
    render(
      <NumbersQueryBar
        catalog={CATALOG}
        className="numbers-query-bar"
        onChange={vi.fn<(next: NumbersState) => void>()}
        value={VALUE}
      />,
    );

    expect(screen.getByTestId("numbers-query-bar").className).toBe(
      "numbers-query-bar",
    );
  });

  it("draws one list, and writes a strip's change back as three", async () => {
    const onChange = vi.fn<(next: NumbersState) => void>();

    render(
      <NumbersQueryBar
        catalog={CATALOG}
        onChange={onChange}
        value={VALUE}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Prime options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onChange).toHaveBeenLastCalledWith({
      ...VALUE,
      selecting: { fields: ["digit-sum"], tags: [] },
    });
  });

  it("names a link's narrowed group, loading it, and keeps its failure", async () => {
    const onChange = vi.fn<(next: NumbersState) => void>();
    const onLoadFilters = vi.fn<(group: string) => void>();
    const [first] = CATALOG.groups;
    const slug = first?.slug ?? "";
    const value: NumbersState = {
      display: [],
      grouping: { filters: [`${slug}/gone`], levels: [slug] },
      layout: "list",
    };
    const draw = (failedGroups: string[]): ReactNode => (
      <NumbersQueryBar
        catalog={CATALOG}
        failedGroups={failedGroups}
        onChange={onChange}
        onLoadFilters={onLoadFilters}
        value={value}
      />
    );
    const { rerender } = render(draw([]));

    expect(onLoadFilters).toHaveBeenCalledExactlyOnceWith(slug);

    rerender(draw([slug]));
    fireEvent.click(
      screen.getByRole("button", { name: `${first?.name}: gone` }),
    );

    await expect(screen.findByText("Could not load")).resolves.toBeDefined();
    expect(onChange).not.toHaveBeenCalled();
  });
});
