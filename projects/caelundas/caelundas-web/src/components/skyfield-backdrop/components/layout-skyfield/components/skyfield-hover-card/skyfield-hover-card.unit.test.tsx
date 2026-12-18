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
    expect(card.textContent).toContain("HIP 62956");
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
});
