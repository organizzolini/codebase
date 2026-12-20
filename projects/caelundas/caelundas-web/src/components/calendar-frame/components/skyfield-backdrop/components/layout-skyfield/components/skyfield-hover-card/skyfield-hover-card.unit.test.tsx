import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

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
              rightAscensionHours: 12.9,
            },
            {
              colorIndex: 1,
              declinationDegrees: 61.75,
              hipparcosNumber: 54_061,
              magnitude: 1.8,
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
    );

    const card = screen.getByTestId("skyfield-hover-card");

    expect(card.className).toBe("skyfield-hover-card");
    expect(card.textContent).toContain("Ursa Major");
    expect(card.textContent).toContain("2 stars · 21 edges");
    expect(card.textContent).toContain("Alioth");
    expect(card.textContent).toContain("Dubhe");
    expect(card.textContent).toContain("HIP 99999");
  });

  it("renders body details when hovering a body", () => {
    render(
      <SkyfieldHoverCard
        body={{
          color: "#fdba74",
          declinationDegrees: 13.5,
          eclipticLongitudeDegrees: 147,
          glyph: "♃",
          name: "Jupiter",
          radius: 5.5,
          rightAscensionHours: 9.94,
          signDegrees: 27,
          signName: "Leo",
          slug: "jupiter",
        }}
        x={120}
        y={120}
      />,
    );

    expect(screen.getByTestId("skyfield-hover-card").textContent).toContain(
      "Jupiter",
    );
    expect(screen.getByTestId("skyfield-hover-card").textContent).toContain(
      "27.0° Leo",
    );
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
          rightAscensionHours: 18.62,
          screenX: 150,
          screenY: 160,
        }}
        x={150}
        y={160}
      />,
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
