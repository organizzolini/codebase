import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Filters } from "@codebase/presentation";

import {
  fieldRule,
  filterGroup,
} from "../../../../../../../../testing/event-filters";
import { createEventFilterFields } from "../event-filter-model/event-filter-fields.utilities";

import { FilterOperationButton } from "./filter-operation-button";

import type {
  EventFilterQuery,
  EventFilterValue,
} from "../event-filter-model/event-filters.types";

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
