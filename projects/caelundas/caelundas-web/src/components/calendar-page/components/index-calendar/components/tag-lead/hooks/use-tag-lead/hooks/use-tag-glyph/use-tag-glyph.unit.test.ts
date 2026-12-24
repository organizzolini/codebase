import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { VIEWS } from "../../../../../../../../../query-bar/components/layout-strips/components/view-strip/view-strip.constants";
import { URL_BY_FILE } from "../../../../../event-glyphs/hooks/use-event-icons/use-event-icons.constants";
import { FILE_BY_TAG_NAME } from "../../../../tag-lead-icons.constants";

import { useTagGlyph } from "./use-tag-glyph";

function file(label: string, id?: string): string | undefined {
  return renderHook(() => useTagGlyph(label, id)).result.current.file;
}

function glyph(label: string, id?: string): string | undefined {
  return renderHook(() => useTagGlyph(label, id)).result.current.glyph;
}

describe(useTagGlyph, () => {
  it("serves every icon file a tag is named", () => {
    expect(
      Object.values(FILE_BY_TAG_NAME).filter(
        (name) => URL_BY_FILE[name] === undefined,
      ),
    ).toStrictEqual([]);
  });

  it("gives a tag its own icon file by its id, else its label", () => {
    expect(file("Season", "yearly_season")).toBe("seasons-icon.svg");
    expect(file("Sign / Dignity / Fall")).toBe("fall-icon.svg");
    expect(file("Post-Beltane")).toBe("beltane-to-third-hexadecan-icon.svg");
    expect(file("Trans-Neptunian", "body_asteroid_trans-neptunian")).toBe(
      "trans-neptunian-icon.svg",
    );
    expect(file("Interval", "yearly_interval")).toBeUndefined();
  });

  it("gives the Wheel spans and the light halves their own icons", () => {
    expect(file("Yule to Imbolc", "yearly_wheel_yule-to-imbolc")).toBe(
      "yule-to-imbolc-icon.svg",
    );

    for (const word of ["Brightening", "Brighter", "Darkening", "Darker"]) {
      expect(file(word, `yearly_light_${word.toLowerCase()}`)).toBe(
        `${word.toLowerCase()}-icon.svg`,
      );
    }
  });

  it("gives the declination aspects their symbols", () => {
    expect(glyph("Parallel")).toBe("∥");
    expect(glyph("Contraparallel")).toBe("⋕");
  });

  it("tells same-named tags apart by their parent", () => {
    expect(file("Phase", "lunar_phase")).toBe("lunar-phase-icon.svg");
    expect(file("Phase", "eclipse_phase")).toBeUndefined();
    expect(file("Polarity", "sign_zodiac_polarity")).toBe("polarity-icon.svg");
    expect(file("Polarity", "body_planet_polarity")).toBeUndefined();
  });

  it("draws an eclipse's type and phase by their parent", () => {
    expect(file("Total", "eclipse_solar_total")).toBe(
      "total-solar-eclipse-icon.svg",
    );
    expect(file("Partial", "eclipse_lunar_partial")).toBe(
      "partial-lunar-eclipse-icon.svg",
    );
    expect(file("Maximum", "eclipse_phase_maximum")).toBe(
      "eclipse-maximum-icon.svg",
    );
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useTagGlyph("Venus"));

    expect(result.current).toStrictEqual({ file: undefined, glyph: "♀" });
  });

  it("gives the symbol of a body, a sign, and an aspect", () => {
    expect(glyph("Venus")).toBe("♀");
    expect(glyph("Aries")).toBe("♈");
    expect(glyph("Conjunct")).toBe("☌");
  });

  it("reads the last name of a label that is a path", () => {
    expect(glyph("Planet / Venus")).toBe("♀");
  });

  it("gives a focal body the symbol of its body", () => {
    expect(glyph("Sun Focal")).toBe("☀️");
    expect(glyph("Aspect / Compound / Focal Body / Venus Focal")).toBe("♀");
  });

  it("gives each body a view offers a symbol of its own", () => {
    const keys = new Set(
      VIEWS.flatMap(({ search }) => search.group ?? [])
        .flatMap(({ tags }) => tags ?? [])
        .filter((tag) => tag.startsWith("body_")),
    );
    const names = [...keys].map((key) =>
      key
        .slice(key.lastIndexOf("_") + 1)
        .split("-")
        .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
        .join(" "),
    );
    const symbols = names.map((name) => glyph(name));

    expect(names).toContain("Pluto Empty Focus");
    expect(names.filter((name) => glyph(name) === undefined)).toStrictEqual([]);
    expect(new Set(symbols).size).toBe(names.length);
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
    expect(glyph("Body / Luminary")).toBe("☀️🌙");
    expect(glyph("Body / Planet / Outer")).toBe("♅♆♇");
    expect(glyph("Body / Point / Planetary Node")).toBe("☊☋");
  });

  it("gives every specialty aspect and harmonic its symbol", () => {
    expect(glyph("Novile")).toBe("N");
    expect(glyph("Septile")).toBe("S");
    expect(glyph("Tredecile")).toBe("∓");
    expect(glyph("Undecile")).toBe("U");
    expect(glyph("Harmonic 4")).toBe(glyph("Square"));
  });

  it("tells a full transit of a sign from a full moon", () => {
    expect(glyph("Full", "lunar_phase_full")).toBe("🌕");
    expect(glyph("Phase Full", "lunar_phase_full")).toBe("🌕");
    expect(glyph("Full", "sign_transit_full")).toBe("→");
    expect(glyph("Transit Full", "sign_transit_full")).toBe("→");
  });

  it("tells the Sun's day and eclipses from the Moon's", () => {
    expect(glyph("Rise", "daily_solar_rise")).toBe("☀️🔼");
    expect(glyph("Lunar Rise", "daily_lunar_rise")).toBe("🌙🔼");
    expect(glyph("Solar", "eclipse_solar")).toBe("☀️🐉");
    expect(glyph("Eclipse Lunar", "eclipse_lunar")).toBe("🌙🐉");
    expect(glyph("Daily Lunar", "daily_lunar")).toBe("🌙");
  });

  it("reads a tag's id where its label joins its ancestors another way, as a column's does", () => {
    expect(glyph("Body › Luminary", "tag:body_luminary")).toBe("☀️🌙");
    expect(
      glyph("Station Retrograde", "planetary_direction_station_retrograde"),
    ).toBe("↩️");
  });

  it("reads the label where the id names no symbol or there is no id", () => {
    expect(glyph("Venus", "0198c2f0")).toBe("♀");
    expect(glyph("Post-Beltane", "yearly_interval_post-beltane")).toBe("🌼→");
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
    expect(glyph("Triple")).toBe("✨");
    expect(glyph("Stellium")).toBe("🎆");
  });

  it("gives the elements their alchemical symbols and the polarities two distinct ones", () => {
    expect(glyph("Fire")).toBe("🜂");
    expect(glyph("Earth")).toBe("🜃");
    expect(glyph("Air")).toBe("🜁");
    expect(glyph("Water")).toBe("🜄");
    expect(glyph("Positive")).not.toBe(glyph("Negative"));
  });

  it("tells the planets' Polarity from the signs' by their own names, so neither borrows a glyph", () => {
    expect(glyph("Body / Planet / Polarity")).toBeUndefined();
    expect(glyph("Sign / Polarity")).toBeUndefined();
    expect(glyph("Sign / Polarity / Positive")).toBe(glyph("Positive"));
  });

  it("gives the planets' cycles their symbols", () => {
    expect(glyph("Martian")).toBe("♂");
    expect(glyph("Planetary / Direction / Retrograde")).toBe("↩️");
    expect(glyph("Prograde")).toBe("↪️");
  });

  it("tells the Moon's advancing from the Sun's by the node above it", () => {
    expect(glyph("Apsides Advancing", "lunar_apsides_advancing")).toBe("🌝");
    expect(glyph("Helios Advancing", "yearly_helios_advancing")).toBe("☀️🔥");
  });

  it("gives nothing for a tag with no known symbol", () => {
    expect(glyph("Hours")).toBeUndefined();
  });
});
