import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createQueryWrapper } from "../../../../../../../../../testing/api/query-client";
import { CalendarSymbolsContext } from "../../../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";

import { SkyfieldHoverCard } from "./skyfield-hover-card";

describe(SkyfieldHoverCard, () => {
  it("applies its class name", () => {
    render(
      <SkyfieldHoverCard
        body={{
          color: "#ffd166",
          declinationDegrees: -23.3,
          eclipticLongitudeDegrees: 265.5,
          glyph: "☉\uFE0E",
          name: "Sun",
          radius: 7,
          rightAscensionHours: 17.7,
          signDegrees: 25.5,
          signName: "Sagittarius",
          slug: "sun",
        }}
        className="skyfield-hover-card"
        x={100}
        y={100}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("skyfield-hover-card").className).toBe(
      "skyfield-hover-card",
    );
  });

  it("renders constellation details", () => {
    render(
      <SkyfieldHoverCard
        className="skyfield-hover-card"
        constellation={{
          brightestMagnitude: 1.8,
          designation: "UMa",
          edgeCount: 21,
          faintestMagnitude: 4.9,
          isZodiac: false,
          name: "Ursa Major",
          starCount: 2,
          stars: [
            {
              colorIndex: 0,
              declinationDegrees: 55.96,
              hipparcosNumber: 62_956,
              magnitude: 1.8,
              name: "Alioth",
              rightAscensionHours: 12.9,
            },
            {
              colorIndex: 1,
              declinationDegrees: 61.75,
              hipparcosNumber: 54_061,
              magnitude: 1.8,
              name: "Dubhe",
              rightAscensionHours: 11.06,
            },
            {
              colorIndex: 0.2,
              declinationDegrees: 50,
              hipparcosNumber: 99_999,
              magnitude: 4.9,
              rightAscensionHours: 12,
            },
          ],
        }}
        x={100}
        y={100}
      />,
      { wrapper: createQueryWrapper() },
    );

    const card = screen.getByTestId("skyfield-hover-card");

    expect(card.className).toBe("skyfield-hover-card");
    expect(card.textContent).toContain("Ursa Major");
    expect(card.textContent).toContain("2 stars · 21 edges");
    expect(card.textContent).toContain("Alioth");
    expect(card.textContent).toContain("Dubhe");
    expect(card.textContent).toContain("HIP 99999");
  });

  it("renders body details with glyphs by default and emojis when selected", () => {
    const body = {
      color: "#fdba74",
      declinationDegrees: 13.5,
      eclipticLongitudeDegrees: 147,
      events: [
        {
          eventId: "ev-retro",
          kind: "motion" as const,
          name: "♃↩️ Jupiter Retrograde",
          slug: "retrograde",
        },
        {
          eventId: "ev-plain",
          kind: "dignity" as const,
          name: "Domicile",
          slug: "domicile",
        },
      ],
      glyph: "♃",
      name: "Jupiter",
      radius: 5.5,
      rightAscensionHours: 9.94,
      signDegrees: 27,
      signName: "Leo",
      slug: "jupiter",
    };
    const { rerender } = render(
      <CalendarSymbolsContext value="glyphs">
        <SkyfieldHoverCard
          body={body}
          x={120}
          y={120}
        />
      </CalendarSymbolsContext>,
      { wrapper: createQueryWrapper() },
    );

    const glyphCard = screen.getByTestId("skyfield-hover-card");

    expect(glyphCard.textContent).toContain("Jupiter");
    expect(glyphCard.textContent).toContain("27.0° Leo");
    expect(
      glyphCard.querySelector('[data-icon="jupiter-icon.svg"]'),
    ).not.toBeNull();
    expect(
      glyphCard.querySelector('[data-icon="retrograde-icon.svg"]'),
    ).not.toBeNull();

    rerender(
      <CalendarSymbolsContext value="emojis">
        <SkyfieldHoverCard
          body={body}
          x={120}
          y={120}
        />
      </CalendarSymbolsContext>,
    );

    const emojiCard = screen.getByTestId("skyfield-hover-card");

    expect(emojiCard.textContent).toContain("♃");
    expect(emojiCard.textContent).toContain("♃↩️");
    expect(emojiCard.textContent).toContain("Jupiter Retrograde");
    expect(
      emojiCard.querySelector('[data-icon="jupiter-icon.svg"]'),
    ).toBeNull();
  });

  it("names the dignity by its color and the phase by its shape", () => {
    render(
      <SkyfieldHoverCard
        body={{
          color: "#fde68a",
          declinationDegrees: -10,
          eclipticLongitudeDegrees: 202.4,
          events: [
            {
              eventId: "ev-bright",
              kind: "synodic",
              name: "Venus Eastern Brightest",
              slug: "brightest_eastern-brightest",
            },
            {
              eventId: "ev-dignity",
              kind: "dignity",
              name: "Venus in Libra",
              slug: "domicile",
            },
          ],
          glyph: "♀",
          name: "Venus",
          radius: 5,
          rightAscensionHours: 13.4,
          signDegrees: 22.4,
          signName: "Libra",
          slug: "venus",
        }}
        x={100}
        y={100}
      />,
      { wrapper: createQueryWrapper() },
    );

    const { children } = screen.getByTestId("skyfield-hover-attributes");
    const [dignity, phase] = children;

    expect(children).toHaveLength(2);
    expect(dignity?.textContent).toBe("Domicile: at home in Libra");
    expect(dignity?.querySelector("circle")?.getAttribute("fill")).toBe(
      "#4c7df0",
    );
    expect(phase?.textContent).toBe("Brightest: shining its strongest");
    expect(
      phase?.querySelector("polygon")?.getAttribute("points")?.split(" "),
    ).toHaveLength(7);
  });

  it("renders star details with a focus ring and returns null when nothing is hovered", () => {
    const { container, rerender } = render(
      <SkyfieldHoverCard
        star={{
          colorIndex: 0.45,
          constellationName: "Lyra",
          declinationDegrees: 38.78,
          hipparcosNumber: 91_262,
          magnitude: 0.03,
          name: "Vega",
          rightAscensionHours: 18.62,
          screenX: 150,
          screenY: 160,
        }}
        x={150}
        y={160}
      />,
      { wrapper: createQueryWrapper() },
    );

    expect(screen.getByTestId("skyfield-hover-card").textContent).toContain(
      "Vega",
    );
    expect(screen.getByTestId("skyfield-hover-card").textContent).toContain(
      "HIP 91262",
    );
    expect(screen.getByTestId("skyfield-hover-card").textContent).toContain(
      "Lyra",
    );

    rerender(
      <SkyfieldHoverCard
        aspect={{
          actualAngleDegrees: 120.1,
          aspectGlyph: "△\uFE0E",
          aspectName: "Trine",
          aspectSlug: "trine",
          bodyASlug: "sun",
          bodyBSlug: "moon",
        }}
        timeMs={Date.parse("2026-12-01T12:00:00.000Z")}
        timeZone="UTC"
        x={150}
        y={160}
      />,
    );

    expect(screen.getByTestId("event-card").textContent).toContain(
      "Sun trine Moon",
    );

    rerender(
      <SkyfieldHoverCard
        x={0}
        y={0}
      />,
    );

    expect(container.innerHTML).toBe("");
  });
});
