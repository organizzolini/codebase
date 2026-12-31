import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarSymbolsContext } from "../event-glyphs/calendar-symbols.constants";

import { AttributeLead } from "./attribute-lead";
import { AttributeIconsContext } from "./attribute-lead-icons.constants";

describe(AttributeLead, () => {
  it("applies its class name", () => {
    render(
      <AttributeLead
        className="attribute-lead"
        label="Aspect"
      />,
    );

    expect(screen.getByTestId("attribute-lead").className).toBe(
      "attribute-lead",
    );
  });

  it("leads a name that has a symbol with it, as an icon under the glyphs setting", () => {
    render(
      <CalendarSymbolsContext value="glyphs">
        <AttributeLead label="Simple Aspect / Conjunction" />
      </CalendarSymbolsContext>,
    );

    const lead = screen.getByTestId("attribute-lead");

    expect(lead.querySelector("[data-testid='event-glyphs']")).not.toBeNull();
    expect(lead.querySelector("[data-testid='attribute-icon']")).toBeNull();
  });

  it("leads a name that has a symbol with it, as text under the emojis setting", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <AttributeLead label="Venus" />
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("attribute-lead").textContent).toBe("♀");
  });

  it("leads a whole transit of a sign with its own symbol, not the full moon its name shares", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <AttributeLead
          id="sign-portion-whole-sign"
          label="Whole Sign"
        />
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("attribute-lead").textContent).toBe("→");
  });

  it("draws an attribute's own icon file, under emojis too when it has no emoji", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <AttributeLead
          icon="crown"
          label="Domicile"
        />
      </CalendarSymbolsContext>,
    );

    expect(
      screen
        .getByTestId("attribute-lead")
        .querySelector("[data-icon='domicile-icon.svg']"),
    ).not.toBeNull();
  });

  it("prefers the symbol to the icon the catalog or the caller give", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <AttributeIconsContext value={new Map([["venus", "heart"]])}>
          <AttributeLead
            icon="star"
            id="venus"
            label="Venus"
          />
        </AttributeIconsContext>
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("attribute-lead").textContent).toBe("♀");
  });

  it("falls back to the icon from the catalog, then the caller's, then the generic attribute icon", () => {
    const { rerender } = render(
      <AttributeIconsContext value={new Map([["a", "orbit"]])}>
        <AttributeLead
          icon="star"
          id="a"
          label="Retrograde Period"
        />
      </AttributeIconsContext>,
    );

    expect(
      screen
        .getByTestId("attribute-lead")
        .querySelector("[data-testid='attribute-icon']"),
    ).not.toBeNull();

    rerender(
      <AttributeLead
        icon="star"
        label="Retrograde Period"
      />,
    );

    expect(
      screen
        .getByTestId("attribute-lead")
        .querySelector("[data-testid='attribute-icon']"),
    ).not.toBeNull();

    rerender(<AttributeLead label="Retrograde Period" />);

    expect(
      screen
        .getByTestId("attribute-lead")
        .querySelector("[data-testid='attribute-icon']"),
    ).not.toBeNull();
  });
});
