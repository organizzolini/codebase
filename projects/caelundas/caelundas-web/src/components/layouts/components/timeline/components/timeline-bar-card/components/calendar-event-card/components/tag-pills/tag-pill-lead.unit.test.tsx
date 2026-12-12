import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarSymbolsContext } from "../../../../../../../event-glyphs/components/calendar-symbols/calendar-symbols.constants";
import { TagIconsContext } from "../../../../../../../table/components/tag-lead/tag-lead-icons.constants";
import { Pill } from "../../../../../../../week/components/calendar-all-day/components/pill/pill";
import { usePill } from "../../../../../../../week/components/calendar-all-day/hooks/use-pill/use-pill";

import type { ReactNode } from "react";

function TagPill(
  properties: Readonly<{ className?: string; id: string; label: string }>,
): ReactNode {
  const { className, id, label } = properties;
  const { getTagPillProperties } = usePill();

  return (
    <Pill
      {...getTagPillProperties(id, label)}
      {...(className === undefined ? {} : { className })}
    />
  );
}

describe("a tag's pill", () => {
  it("applies its class name", () => {
    render(
      <TagPill
        className="tag-pill-label"
        id="a"
        label="Aspect"
      />,
    );

    expect(screen.getByTestId("tag-pill-label").className).toBe(
      "tag-pill-label",
    );
  });

  it("leads a tag with no icon and no known symbol with the generic tag icon", () => {
    render(
      <TagPill
        id="a"
        label="Retrograde Period"
      />,
    );

    const label = screen.getByTestId("tag-pill-label");

    expect(label.textContent).toBe("Retrograde Period");
    expect(label.querySelector("[data-testid='tag-icon']")).not.toBeNull();
    expect(label.querySelector("[data-testid='event-glyphs']")).toBeNull();
  });

  it("leads a tag whose icon lucide does not have like one with no icon", () => {
    render(
      <TagIconsContext value={new Map([["a", "not-an-icon"]])}>
        <TagPill
          id="a"
          label="Retrograde Period"
        />
      </TagIconsContext>,
    );

    expect(
      screen
        .getByTestId("tag-pill-label")
        .querySelector("[data-testid='tag-icon']"),
    ).not.toBeNull();
  });

  it("leads a moon phase with its emoji when the setting is emojis", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <TagPill
          id="a"
          label="Waxing Gibbous"
        />
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("tag-pill-label").textContent).toBe(
      "🌔Waxing Gibbous",
    );
  });

  it("draws the tag's icon beside its name when the facets gave one", () => {
    render(
      <TagIconsContext value={new Map([["r", "orbit"]])}>
        <TagPill
          id="r"
          label="Retrograde Period"
        />
      </TagIconsContext>,
    );

    const label = screen.getByTestId("tag-pill-label");

    expect(label.querySelector("[data-testid='tag-icon']")).not.toBeNull();
    expect(label.textContent).toBe("Retrograde Period");
  });

  it("falls back to the symbol of the name, as an icon when the setting is glyphs", () => {
    render(
      <CalendarSymbolsContext value="glyphs">
        <TagPill
          id="venus"
          label="Venus"
        />
      </CalendarSymbolsContext>,
    );

    expect(
      screen
        .getByTestId("tag-pill-label")
        .querySelector("[data-testid='event-glyphs']"),
    ).not.toBeNull();
  });

  it("falls back to the symbol as text when the setting is emojis", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <TagPill
          id="venus"
          label="Venus"
        />
      </CalendarSymbolsContext>,
    );

    expect(screen.queryByTestId("event-glyphs")).toBeNull();
    expect(screen.getByTestId("tag-pill-label").textContent).toBe("♀Venus");
  });

  it("prefers the symbol to the icon", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <TagIconsContext value={new Map([["venus", "heart"]])}>
          <TagPill
            id="venus"
            label="Venus"
          />
        </TagIconsContext>
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("tag-pill-label").textContent).toBe("♀Venus");
  });
});
