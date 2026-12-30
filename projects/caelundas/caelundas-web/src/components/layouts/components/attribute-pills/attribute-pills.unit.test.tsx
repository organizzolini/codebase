import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AttributeIconsContext } from "../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead-icons.constants";
import { CalendarSymbolsContext } from "../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";
import { usePill } from "../../hooks/use-pill/use-pill";
import { Pill } from "../pill/pill";

import { AttributePills } from "./attribute-pills";

import type { ReactNode } from "react";

function AttributePill(
  properties: Readonly<{ className?: string; id: string; label: string }>,
): ReactNode {
  const { className, id, label } = properties;
  const { getAttributePillProperties } = usePill();

  return (
    <Pill
      {...getAttributePillProperties(id, label)}
      {...(className === undefined ? {} : { className })}
    />
  );
}

describe(AttributePills, () => {
  it("applies its class name", () => {
    render(<AttributePills className="attribute-pills" />);

    expect(screen.getByTestId("attribute-pills").className).toBe(
      "attribute-pills",
    );
  });

  it("draws a pill for each attribute, tinted by its field", () => {
    render(
      <AttributePills
        attributes={[
          {
            depth: 1,
            id: "a",
            name: "Trine",
            names: ["Simple Aspect", "Trine"],
            path: "simple-aspect_trine",
          },
          {
            depth: 1,
            id: "b",
            name: "Leo",
            names: ["Sign", "Leo"],
            path: "sign_leo",
          },
        ]}
      />,
    );

    const aspect = screen.getByText("Trine").closest("li");
    const leo = screen.getByText("Leo").closest("li");

    expect(aspect?.dataset["path"]).toBe("simple-aspect_trine");
    expect(aspect?.style.background).not.toBe(leo?.style.background);
  });

  it("draws each attribute's icon, from the catalog, beside its name", () => {
    render(
      <AttributeIconsContext value={new Map([["a", "shapes"]])}>
        <AttributePills
          attributes={[
            {
              depth: 1,
              id: "a",
              name: "Aspect",
              names: ["Aspect"],
              path: "aspect",
            },
          ]}
        />
      </AttributeIconsContext>,
    );

    expect(
      screen
        .getByText("Aspect")
        .closest("li")
        ?.querySelector("[data-testid='attribute-icon']"),
    ).not.toBeNull();
  });

  describe("an attribute's pill", () => {
    it("applies its class name", () => {
      render(
        <AttributePill
          className="attribute-pill-label"
          id="a"
          label="Aspect"
        />,
      );

      expect(screen.getByTestId("attribute-pill-label").className).toBe(
        "attribute-pill-label",
      );
    });

    it("leads an attribute with no icon and no known symbol with the generic attribute icon", () => {
      render(
        <AttributePill
          id="a"
          label="Retrograde Period"
        />,
      );

      const label = screen.getByTestId("attribute-pill-label");

      expect(label.textContent).toBe("Retrograde Period");
      expect(
        label.querySelector("[data-testid='attribute-icon']"),
      ).not.toBeNull();
      expect(label.querySelector("[data-testid='event-glyphs']")).toBeNull();
    });

    it("leads an attribute whose icon lucide does not have like one with no icon", () => {
      render(
        <AttributeIconsContext value={new Map([["a", "not-an-icon"]])}>
          <AttributePill
            id="a"
            label="Retrograde Period"
          />
        </AttributeIconsContext>,
      );

      expect(
        screen
          .getByTestId("attribute-pill-label")
          .querySelector("[data-testid='attribute-icon']"),
      ).not.toBeNull();
    });

    it("leads a moon phase with its emoji when the setting is emojis", () => {
      render(
        <CalendarSymbolsContext value="emojis">
          <AttributePill
            id="a"
            label="Waxing Gibbous"
          />
        </CalendarSymbolsContext>,
      );

      expect(screen.getByTestId("attribute-pill-label").textContent).toBe(
        "🌔Waxing Gibbous",
      );
    });

    it("draws the attribute's icon beside its name when the catalog gave one", () => {
      render(
        <AttributeIconsContext value={new Map([["r", "orbit"]])}>
          <AttributePill
            id="r"
            label="Retrograde Period"
          />
        </AttributeIconsContext>,
      );

      const label = screen.getByTestId("attribute-pill-label");

      expect(
        label.querySelector("[data-testid='attribute-icon']"),
      ).not.toBeNull();
      expect(label.textContent).toBe("Retrograde Period");
    });

    it("falls back to the symbol of the name, as an icon when the setting is glyphs", () => {
      render(
        <CalendarSymbolsContext value="glyphs">
          <AttributePill
            id="venus"
            label="Venus"
          />
        </CalendarSymbolsContext>,
      );

      expect(
        screen
          .getByTestId("attribute-pill-label")
          .querySelector("[data-testid='event-glyphs']"),
      ).not.toBeNull();
    });

    it("falls back to the symbol as text when the setting is emojis", () => {
      render(
        <CalendarSymbolsContext value="emojis">
          <AttributePill
            id="venus"
            label="Venus"
          />
        </CalendarSymbolsContext>,
      );

      expect(screen.queryByTestId("event-glyphs")).toBeNull();
      expect(screen.getByTestId("attribute-pill-label").textContent).toBe(
        "♀Venus",
      );
    });

    it("prefers the symbol to the icon", () => {
      render(
        <CalendarSymbolsContext value="emojis">
          <AttributeIconsContext value={new Map([["venus", "heart"]])}>
            <AttributePill
              id="venus"
              label="Venus"
            />
          </AttributeIconsContext>
        </CalendarSymbolsContext>,
      );

      expect(screen.getByTestId("attribute-pill-label").textContent).toBe(
        "♀Venus",
      );
    });
  });
});
