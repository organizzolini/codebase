import {
  fireEvent,
  render,
  renderHook,
  screen,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Filters } from "@codebase/presentation";

import {
  facet,
  facetValue,
} from "../../../../../../testing/calendar/calendar-builders";
import {
  fieldRule,
  filterGroup,
} from "../../../../../../testing/event-filters";
import { useEventFilterFields } from "../../../../../hooks/filter-strip/use-event-filter-fields/use-event-filter-fields";

import { FilterChipRow } from "./filter-chip-row";
import { FilterFieldChip } from "./filter-field-chip";

import type {
  EventFilterQuery,
  EventFilterValue,
} from "../../../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { Mock } from "vitest";

const { createEventFilterFields } = renderHook(() => useEventFilterFields())
  .result.current;

const FIELDS = createEventFilterFields([
  facet({
    id: "tag-sign",
    name: "Sign",
    values: [
      facetValue({
        count: 1,
        depth: 1,
        id: "tag-aries",
        name: "Aries",
        path: "Aries",
      }),
    ],
  }),
]);

function renderChips(
  query: EventFilterQuery,
): Mock<(next: EventFilterQuery) => void> {
  const onQueryChange = vi.fn<(next: EventFilterQuery) => void>();

  render(
    <Filters<EventFilterValue>
      fields={[...FIELDS]}
      onQueryChange={onQueryChange}
      query={query}
      renderChip={(rule) => (
        <FilterFieldChip
          fields={FIELDS}
          offered={FIELDS}
          onQueryChange={onQueryChange}
          rule={rule}
        />
      )}
    >
      <FilterChipRow />
    </Filters>,
  );

  return onQueryChange;
}

describe(FilterFieldChip, () => {
  it("opens the fields from the field name and moves the rule to the one picked", async () => {
    const sign = fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], {
      id: "sign",
    });
    const onQueryChange = renderChips(filterGroup("and", sign));

    fireEvent.click(screen.getByRole("button", { name: "Sign" }));
    fireEvent.click(await screen.findByText("Weekday"));

    expect(onQueryChange.mock.lastCall?.[0].rules).toStrictEqual([
      {
        id: "sign",
        operator: "is_any_of",
        path: ["weekday"],
        type: "rule",
        value: null,
      },
    ]);
  });

  it("moves a field used elsewhere, removing its other rule", async () => {
    const sign = fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], {
      id: "sign",
    });
    const weekday = fieldRule("weekday", "is_any_of", [1], { id: "weekday" });
    const onQueryChange = renderChips(filterGroup("and", sign, weekday));

    fireEvent.click(screen.getByRole("button", { name: "Sign" }));
    fireEvent.click(
      await within(await screen.findByLabelText("Sign tags")).findByText(
        "Weekday",
      ),
    );

    expect(onQueryChange.mock.lastCall?.[0].rules).toStrictEqual([
      { ...weekday, id: "sign" },
    ]);
  });

  it("keeps the required date range's name plain", () => {
    renderChips(
      filterGroup(
        "and",
        fieldRule("date", "between", ["2026-03-01", "2026-03-31"], {
          id: "date",
        }),
      ),
    );

    expect(screen.queryByRole("button", { name: "Date" })).toBeNull();
  });

  it("draws a rule whose field is gone as a plain unknown chip", () => {
    renderChips(
      filterGroup(
        "and",
        fieldRule("mystery", "is_any_of", [1], { id: "mystery" }),
      ),
    );

    const chip = document.querySelector<HTMLElement>(
      '[data-slot="filter-chip"]',
    );

    expect(chip?.dataset["unknown"]).toBe("");
    expect(chip?.dataset["incomplete"]).toBeUndefined();
  });

  it("marks the chip focused once focus enters it, and keeps it so on a second focus", () => {
    const sign = fieldRule("tag:tag-sign", "is_any_of", ["tag-aries"], {
      id: "sign",
    });

    renderChips(filterGroup("and", sign));

    const chip = screen.getByRole("group", { name: /Sign/u });

    fireEvent.focus(chip);

    expect(Object.hasOwn(chip.dataset, "focused")).toBe(true);

    fireEvent.focus(chip);

    expect(Object.hasOwn(chip.dataset, "focused")).toBe(true);
  });
});
