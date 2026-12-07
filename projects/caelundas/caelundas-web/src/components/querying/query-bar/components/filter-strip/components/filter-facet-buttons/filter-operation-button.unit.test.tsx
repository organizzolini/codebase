import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Filters } from "@codebase/presentation";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../../../testing/event-filters";
import { useEventFilterFields } from "../../../../../../../hooks/filter-strip/use-event-filter-fields/use-event-filter-fields";

import { FilterOperationButton } from "./filter-operation-button";

import type {
  EventFilterQuery,
  EventFilterValue,
} from "../event-filter-model/event-filters.types";

const { createEventFilterFields } = renderHook(() => useEventFilterFields())
  .result.current;

describe(FilterOperationButton, () => {
  it("opens the rule's operator choices", async () => {
    const fields = createEventFilterFields([]);
    const field = fields.find((candidate) => candidate.id === "weekday");
    const rule = fieldRule("weekday", "is_any_of", [1]);

    if (field === undefined) {
      throw new Error("Missing weekday field");
    }

    render(
      <Filters<EventFilterValue>
        fields={fields}
        onQueryChange={vi.fn<(query: EventFilterQuery) => void>()}
        query={filterGroup("and", rule)}
      >
        <FilterOperationButton
          field={field}
          label="is any of"
          onPress={vi.fn<() => void>()}
          rule={rule}
        />
      </Filters>,
    );
    fireEvent.click(screen.getByRole("button", { name: "is any of" }));

    await expect(screen.findByText("is none of")).resolves.toBeDefined();
  });
});
