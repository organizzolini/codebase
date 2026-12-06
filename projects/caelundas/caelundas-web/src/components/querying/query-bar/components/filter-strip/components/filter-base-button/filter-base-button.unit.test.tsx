import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterBaseButton } from "./filter-base-button";

import type { EventFilterQuery } from "../event-filter-model/event-filters.types";

describe(FilterBaseButton, () => {
  it("opens the date picker from the filter menu", async () => {
    expect.hasAssertions();

    const onDateOpen = vi.fn<() => void>();
    render(
      <FilterBaseButton
        activeCount={0}
        fields={[]}
        joined={false}
        offered={[]}
        onDateOpen={onDateOpen}
        onQueryChange={vi.fn<(query: EventFilterQuery) => void>()}
        query={{ combinator: "and", id: "root", rules: [], type: "group" }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Filter" }));
    fireEvent.click(await screen.findByText("Date"));

    expect(onDateOpen).toHaveBeenCalledExactlyOnceWith();
  });
});
