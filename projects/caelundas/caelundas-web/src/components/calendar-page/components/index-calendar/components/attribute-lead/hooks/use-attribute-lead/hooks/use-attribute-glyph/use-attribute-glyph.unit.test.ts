import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { URL_BY_FILE } from "../../../../../event-glyphs/hooks/use-event-icons/use-event-icons.constants";
import { FILE_BY_ATTRIBUTE_NAME } from "../../../../attribute-lead-icons.constants";

import { useAttributeGlyph } from "./use-attribute-glyph";

const PLANETS = [
  "mercury",
  "venus",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
  "pluto",
];

const BODIES = [
  "sun",
  "moon",
  ...PLANETS,
  "ceres",
  "pallas",
  "juno",
  "vesta",
  "astraea",
  "hebe",
  "hygiea",
  "chiron",
  "pholus",
  "nessus",
  "typhon",
  "ixion",
  "quaoar",
  "sedna",
  "orcus",
  "haumea",
  "eris",
  "makemake",
  "gonggong",
  "earth-aphelion",
  "earth-perihelion",
  "interpolated-lunar-apogee",
  "interpolated-lunar-perigee",
  "lilith",
  "lunar-apogee",
  "mean-lunar-node",
  "north-lunar-node",
  ...PLANETS.flatMap((planet) =>
    ["aphelion", "empty-focus", "north-node", "perihelion", "south-node"].map(
      (point) => `${planet}-${point}`,
    ),
  ),
  "andromeda-galaxy",
  "cmb-dipole-apex",
  "crab-nebula",
  "dipole-repeller",
  "galactic-center",
  "galactic-north-pole",
  "great-attractor",
  "orion-nebula",
  "pleiades",
  "shapley-attractor",
  "solar-apex",
  "supergalactic-center",
];

function file(label: string, id?: string): string | undefined {
  return renderHook(() => useAttributeGlyph(label, id)).result.current.file;
}

function glyph(label: string, id?: string): string | undefined {
  return renderHook(() => useAttributeGlyph(label, id)).result.current.glyph;
}

describe(useAttributeGlyph, () => {
  it("serves every icon file an attribute is named", () => {
    expect(
      Object.values(FILE_BY_ATTRIBUTE_NAME).filter(
        (name) => URL_BY_FILE[name] === undefined,
      ),
    ).toStrictEqual([]);
  });

  it("gives an attribute its own icon file by its id, else its label", () => {
    expect(file("Season", "season")).toBe("seasons-icon.svg");
    expect(file("Dignity / Fall")).toBe("fall-icon.svg");
    expect(file("Post-Beltane")).toBe("beltane-to-third-hexadecan-icon.svg");
    expect(file("Trans-Neptunian", "body-class-trans-neptunian")).toBe(
      "trans-neptunian-icon.svg",
    );
    expect(file("Year Event", "year-event")).toBeUndefined();
  });

  it.each([
    ["Hour", "hours-icon.svg"],
    ["Day", "days-icon.svg"],
    ["Week", "weeks-icon.svg"],
    ["Month", "months-icon.svg"],
    ["Year", "years-icon.svg"],
    ["Decade", "decades-icon.svg"],
    ["Century", "centuries-icon.svg"],
  ])("draws the period %s as its length of time", (period, iconFile) => {
    expect(file(period)).toBe(iconFile);
    expect(file(`Start / ${period}`)).toBe(iconFile);
  });

  it("gives the Wheel spans and the light halves their own icons", () => {
    expect(file("Yule to Imbolc", "year-event-yule-to-imbolc")).toBe(
      "yule-to-imbolc-icon.svg",
    );

    for (const word of ["Brightening", "Brighter", "Darkening", "Darker"]) {
      expect(file(word, `year-event-${word.toLowerCase()}`)).toBe(
        `${word.toLowerCase()}-icon.svg`,
      );
    }
  });

  it("gives the declination aspects their symbols", () => {
    expect(glyph("Parallel")).toBe("∥");
    expect(glyph("Contraparallel")).toBe("⋕");
  });

  it("tells same-named attributes apart by their field", () => {
    expect(file("Moon Phase", "moon-phase")).toBe("lunar-phase-icon.svg");
    expect(file("Lunar Phase", "event-subtype-lunar-phase")).toBe(
      "lunar-phase-icon.svg",
    );
    expect(file("Sign Polarity", "sign-polarity")).toBe("polarity-icon.svg");
    expect(file("Body Polarity", "body-polarity")).toBeUndefined();
  });

  it("draws an eclipse's type and stage by their field", () => {
    expect(file("Total", "eclipse-type-total")).toBe(
      "total-solar-eclipse-icon.svg",
    );
    expect(file("Partial", "eclipse-type-partial")).toBe(
      "partial-solar-eclipse-icon.svg",
    );
    expect(file("Maximum", "eclipse-stage-maximum")).toBe(
      "eclipse-maximum-icon.svg",
    );
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useAttributeGlyph("Venus"));

    expect(result.current).toStrictEqual({ file: undefined, glyph: "♀" });
  });

  it("gives the symbol of a body, a sign, and an aspect", () => {
    expect(glyph("Venus")).toBe("♀");
    expect(glyph("Aries")).toBe("♈");
    expect(glyph("Conjunct")).toBe("☌");
  });

  it("reads the last name of a label that is a path", () => {
    expect(glyph("Body / Venus")).toBe("♀");
  });

  it("gives a focal body the symbol of its body", () => {
    expect(glyph("Sun Focal")).toBe("☀️");
    expect(glyph("Focal Body / Venus Focal")).toBe("♀");
  });

  it("gives each body a symbol of its own", () => {
    const symbols = BODIES.map((body) =>
      glyph(
        body
          .split("-")
          .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
          .join(" "),
        `body-${body}`,
      ),
    );

    expect(
      BODIES.filter((_body, index) => symbols[index] === undefined),
    ).toStrictEqual([]);
    expect(new Set(symbols).size).toBe(BODIES.length);
  });

  it("gives a node its body beside the ascending or the descending node", () => {
    expect(glyph("North Lunar Node")).toBe("🌙☊");
    expect(glyph("South Lunar Node")).toBe("🌙☋");
    expect(glyph("Mars North Node")).toBe("♂☊");
    expect(glyph("Mars South Node")).toBe("♂☋");
    expect(glyph("North Lunar Node Focal")).toBe("🌙☊");
    expect(glyph("Mean Lunar Node")).toBe("🌙☊≈");
  });

  it("gives a planet's other points its symbol beside the point's", () => {
    expect(glyph("Saturn Perihelion")).toBe("♄🔥");
    expect(glyph("Saturn Aphelion")).toBe("♄❄️");
    expect(glyph("Saturn Empty Focus")).toBe("♄◉");
    expect(glyph("Earth Perihelion")).toBe("🌍🔥");
  });

  it("gives a small group of bodies the symbols of its members", () => {
    expect(glyph("Body Type / Luminary")).toBe("☀️🌙");
    expect(glyph("Body Class / Outer")).toBe("♅♆♇");
    expect(glyph("Body Class / Planetary Node")).toBe("☊☋");
  });

  it("gives every specialty aspect and harmonic its symbol", () => {
    expect(glyph("Novile")).toBe("N");
    expect(glyph("Septile")).toBe("S");
    expect(glyph("Tredecile")).toBe("∓");
    expect(glyph("Undecile")).toBe("U");
    expect(glyph("Harmonic 4")).toBe(glyph("Square"));
  });

  it("tells a whole transit of a sign from a full moon", () => {
    expect(glyph("Full", "moon-phase-full")).toBe("🌕");
    expect(glyph("Whole", "sign-portion-whole")).toBe("→");
  });

  it("tells the Sun's day and eclipses from the Moon's", () => {
    expect(glyph("Sunrise", "solar-day-sunrise")).toBe("☀️🔼");
    expect(glyph("Moonrise", "lunar-day-moonrise")).toBe("🌙🔼");
    expect(glyph("Solar Eclipse", "eclipse-solar-eclipse")).toBe("☀️🐉");
    expect(glyph("Lunar Eclipse", "eclipse-lunar-eclipse")).toBe("🌙🐉");
    expect(glyph("Lunar Day", "lunar-day")).toBe("🌙");
  });

  it("tells the Earth's apsis class of body from the Sun's apsis events", () => {
    expect(glyph("Earth Apsis", "body-class-earth-apsis")).toBe("🌍🔥❄️");
    expect(glyph("Solar Apsis", "solar-apsis")).toBe("☀️🔥❄️");
    expect(glyph("Solar Apsis", "event-subtype-solar-apsis")).toBe("☀️🔥❄️");
  });

  it("gives a synodic stage of rising and setting both arrows", () => {
    expect(glyph("Rise and Set", "synodic-stage-rise-and-set")).toBe("↥↧");
  });

  it("reads an attribute's key before its label", () => {
    expect(glyph("Advancing", "lunar-apsis-advancing")).toBe("🌝");
  });

  it("reads the label where the id names no symbol or there is no id", () => {
    expect(glyph("Venus", "0198c2f0")).toBe("♀");
    expect(glyph("Post-Beltane", "year-event-post-beltane")).toBe("🌼→");
    expect(glyph("South Lunar Node")).toBe("🌙☋");
  });

  it("gives the interval beside a point of the year that point's symbol and which side it is on", () => {
    expect(glyph("Post-Beltane")).toBe("🌼→");
    expect(glyph("Pre-Beltane")).toBe("→🌼");
  });

  it("gives the days of the Sun's year and the compound aspects their symbols", () => {
    expect(glyph("Vernal Equinox")).toBe("🌸");
    expect(glyph("Beltane")).toBe("🌼");
    expect(glyph("First Hexadecan")).toBe("🌳");
    expect(glyph("T Square")).toBe("⊤");
    expect(glyph("Grand Trine")).toBe("△");
    expect(glyph("3 Bodies", "compound-size-3-bodies")).toBe("✨");
    expect(glyph("Stellium")).toBe("🎆");
  });

  it("gives the elements their alchemical symbols and the polarities two distinct ones", () => {
    expect(glyph("Fire")).toBe("🜂");
    expect(glyph("Earth")).toBe("🜃");
    expect(glyph("Air")).toBe("🜁");
    expect(glyph("Water")).toBe("🜄");
    expect(glyph("Positive")).not.toBe(glyph("Negative"));
  });

  it("gives neither polarity field a glyph, and a sign's values theirs", () => {
    expect(glyph("Body Polarity", "body-polarity")).toBeUndefined();
    expect(glyph("Sign Polarity", "sign-polarity")).toBeUndefined();
    expect(glyph("Sign Polarity / Positive")).toBe(glyph("Positive"));
  });

  it("gives the planets' cycles their symbols", () => {
    expect(glyph("Martian")).toBe("♂");
    expect(glyph("Direction / Retrograde")).toBe("↩️");
    expect(glyph("Prograde")).toBe("↪️");
  });

  it("tells the Moon's advancing from the Sun's by their field", () => {
    expect(glyph("Advancing", "lunar-apsis-advancing")).toBe("🌝");
    expect(glyph("Advancing", "solar-apsis-advancing")).toBe("☀️🔥");
  });

  it("gives nothing for an attribute with no known symbol", () => {
    expect(glyph("Hours")).toBeUndefined();
  });
});
