import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useEventIcons } from "./use-event-icons";
import {
  FILE_BY_DECAN,
  FILE_BY_EVENT_NAME,
  FILE_BY_LEADING_SYMBOL,
  FILE_BY_SYMBOL,
  FILES_BY_COMPOSITE_SYMBOL,
  FILES_BY_NAMED_SYMBOL,
  URL_BY_FILE,
} from "./use-event-icons.constants";

const { toGlyphParts } = renderHook(() => useEventIcons()).result.current;

function files(glyphs: string): string[] {
  return toGlyphParts(glyphs).map((part) =>
    part.kind === "icon" ? part.file : `"${part.text}"`,
  );
}

describe(useEventIcons, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventIcons());

    expect(result.current).toStrictEqual({
      toGlyphParts: expect.anything(),
    });
  });

  it("keeps its functions across a rerender", () => {
    const { rerender, result } = renderHook(() => useEventIcons());
    const first = result.current;

    rerender();

    expect(result.current.toGlyphParts).toBe(first.toGlyphParts);
  });

  describe(toGlyphParts, () => {
    it("draws each symbol as one icon, in order, spaces kept", () => {
      expect(files("➡️ ♀️ □ ♂️")).toStrictEqual([
        "aspect-forming-icon.svg",
        '" "',
        "venus-icon.svg",
        '" "',
        "square-90-icon.svg",
        '" "',
        "mars-icon.svg",
      ]);
    });

    it("runs together symbols written with no space between them", () => {
      expect(files("⚷N🌙")).toStrictEqual([
        "chiron-icon.svg",
        "novile-40-icon.svg",
        "moon-icon.svg",
      ]);
    });

    it("keeps the hyphens of a pattern's bodies as text", () => {
      expect(files("⊤ ☿-⚷")).toStrictEqual([
        "t-square-icon.svg",
        '" "',
        "mercury-icon.svg",
        '"-"',
        "chiron-icon.svg",
      ]);
    });

    it("leaves what has no icon as it is written", () => {
      expect(files("🍕 ☀️")).toStrictEqual(['"🍕 "', "sun-icon.svg"]);
    });

    it("reads an arrow as forming or dissolving only at the start", () => {
      expect(files("➡️")).toStrictEqual(["aspect-forming-icon.svg"]);
      expect(files("☿📏➡️")).toStrictEqual([
        "mercury-icon.svg",
        "elongation-icon.svg",
        "east-elongation-icon.svg",
      ]);
      expect(files("☿⬅️📏")).toStrictEqual([
        "mercury-icon.svg",
        "west-elongation-icon.svg",
        "elongation-icon.svg",
      ]);
    });

    it("draws the moon at its farthest and nearest as the moon beside the apsis", () => {
      expect(files("🌙 ☍ 🌚")).toStrictEqual([
        "moon-icon.svg",
        '" "',
        "opposition-180-icon.svg",
        '" "',
        "moon-icon.svg",
        "apoapsis-icon.svg",
      ]);
      expect(files("🌙 🔥")).toStrictEqual([
        "moon-icon.svg",
        '" "',
        "periapsis-icon.svg",
      ]);
      expect(files("🌙 ❄️")).toStrictEqual([
        "moon-icon.svg",
        '" "',
        "apoapsis-icon.svg",
      ]);
    });

    it("draws an ingress, its decan and its peak", () => {
      expect(files("🌙 → ♊︎2️⃣")).toStrictEqual([
        "moon-icon.svg",
        '" "',
        "ingress-icon.svg",
        '" "',
        "gemini-icon.svg",
        "ingress-second-decan-icon.svg",
      ]);
      expect(files("🌙 → ♐︎⛰️")).toStrictEqual([
        "moon-icon.svg",
        '" "',
        "ingress-icon.svg",
        '" "',
        "sagitarius-icon.svg",
        "ingress-peak-icon.svg",
      ]);
      expect(files("♑︎3️⃣")).toStrictEqual([
        "capricorn-icon.svg",
        "ingress-third-decan-icon.svg",
      ]);
    });

    it("draws a station's direction and a planet's rise and set", () => {
      expect(files("♀️ ↩️")).toStrictEqual([
        "venus-icon.svg",
        '" "',
        "retrograde-icon.svg",
      ]);
      expect(files("♇ ↪️")).toStrictEqual([
        "pluto-icon.svg",
        '" "',
        "prograde-icon.svg",
      ]);
      expect(files("♀️🌄↥")).toStrictEqual([
        "venus-icon.svg",
        "morning-star-icon.svg",
        "rising-icon.svg",
      ]);
      expect(files("♀️🌇↧")).toStrictEqual([
        "venus-icon.svg",
        "evening-star-icon.svg",
        "setting-icon.svg",
      ]);
    });

    it("draws each stellium of seven bodies or more, and Beltane, as its own icon", () => {
      expect(
        ["🌠", "✴️", "✳️", "❇️", "🎇", "🎆", "🌼"].map((symbol) =>
          files(symbol),
        ),
      ).toStrictEqual([
        ["septuple-stellium-icon.svg"],
        ["octuple-stellium-icon.svg"],
        ["nonuple-stellium-icon.svg"],
        ["decuple-stellium-icon.svg"],
        ["undecuple-stellium-icon.svg"],
        ["duodecuple-stellium-icon.svg"],
        ["beltane-icon.svg"],
      ]);
    });

    it("draws an undecile as its own icon", () => {
      expect(files("⬅️ ♆ U ☊")).toContain("undecile-32.7-icon.svg");
    });

    it("draws the day, the night and each hexadecan by the event's name", () => {
      expect(
        toGlyphParts("☀️", "Daylight").map((part) =>
          part.kind === "icon" ? part.file : part.text,
        ),
      ).toStrictEqual(["day-icon.svg"]);
      expect(toGlyphParts("🌃", "Night")).toMatchObject([
        { file: "night-icon.svg" },
      ]);
      expect(toGlyphParts("❄️", "Thirteenth Hexadecan")).toMatchObject([
        { file: "thirteenth-hexadecan-icon.svg" },
      ]);
      expect(toGlyphParts("🍁", "Ninth Hexadecan")).toMatchObject([
        { file: "ninth-hexadecan-icon.svg" },
      ]);
    });

    it("draws a lone sun as the sun, and a name's icon only for its one symbol", () => {
      expect(toGlyphParts("☀️", "Sunrise")).toMatchObject([
        { file: "sun-icon.svg" },
      ]);
      expect(toGlyphParts("☀️ 🔼", "Daylight")).toMatchObject([
        { file: "sun-icon.svg" },
        { kind: "text" },
        { file: "rising-icon.svg" },
      ]);
    });

    it("draws each dawn, dusk and twilight by the event's name, as the dawn or dusk", () => {
      const fileOf = (glyphs: string, name: string): string | undefined => {
        const [part] = toGlyphParts(glyphs, name);

        return part?.kind === "icon" ? part.file : undefined;
      };

      expect(fileOf("🌄", "Civil Dawn")).toBe("civil-dawn-icon.svg");
      expect(fileOf("🌇", "Civil Dusk")).toBe("civil-dusk-icon.svg");
      expect(fileOf("🌅", "Nautical Dawn")).toBe("nautical-dawn-icon.svg");
      expect(fileOf("🌉", "Nautical Dusk")).toBe("nautical-dusk-icon.svg");
      expect(fileOf("🌠", "Astronomical Dawn")).toBe(
        "astronomical-dawn-icon.svg",
      );
      expect(fileOf("🌌", "Astronomical Dusk")).toBe(
        "astronomical-dusk-icon.svg",
      );
      expect(fileOf("🌠", "Astronomical Twilight (Morning)")).toBe(
        "astronomical-dawn-icon.svg",
      );
      expect(fileOf("🌌", "Astronomical Twilight (Evening)")).toBe(
        "astronomical-dusk-icon.svg",
      );
      expect(fileOf("🌅", "Nautical Twilight (Morning)")).toBe(
        "nautical-dawn-icon.svg",
      );
      expect(fileOf("🌉", "Nautical Twilight (Evening)")).toBe(
        "nautical-dusk-icon.svg",
      );
      expect(fileOf("🌄", "Civil Twilight (Morning)")).toBe(
        "civil-dawn-icon.svg",
      );
      expect(fileOf("🌇", "Civil Twilight (Evening)")).toBe(
        "civil-dusk-icon.svg",
      );
    });

    it("still draws the morning and evening star beside a planet", () => {
      expect(files("♀️🌄↥")).toContain("morning-star-icon.svg");
      expect(files("♀️🌇↧")).toContain("evening-star-icon.svg");
    });

    it("draws an eclipse's frame, its body and the dragon of the lunar nodes", () => {
      expect(files("🌐 ☀️🐉▶️")).toStrictEqual([
        "geocentric-eclipse-icon.svg",
        '" "',
        "sun-icon.svg",
        "north-node-icon.svg",
        "south-node-icon.svg",
        "eclipse-beginning-icon.svg",
      ]);
      expect(files("📍 🌙🐉◀️")).toStrictEqual([
        "local-eclipse-icon.svg",
        '" "',
        "moon-icon.svg",
        "north-node-icon.svg",
        "south-node-icon.svg",
        "eclipse-ending-icon.svg",
      ]);
    });

    it("draws a typed eclipse as one icon between its frame and its phase", () => {
      const named = (glyphs: string, name: string): (string | undefined)[] => {
        const { result } = renderHook(() => useEventIcons());

        return result.current
          .toGlyphParts(glyphs, name)
          .map((part) => (part.kind === "icon" ? part.file : part.text));
      };

      expect(named("🌐🌙🐉▶️", "Total Lunar Eclipse begins")).toStrictEqual([
        "geocentric-eclipse-icon.svg",
        "total-lunar-eclipse-icon.svg",
        "eclipse-beginning-icon.svg",
      ]);
      expect(named("📍☀️🐉🎯", "Partial Solar Eclipse maximum")).toStrictEqual([
        "local-eclipse-icon.svg",
        "partial-solar-eclipse-icon.svg",
        "eclipse-maximum-icon.svg",
      ]);
    });

    it("returns its result", () => {
      const { result } = renderHook(() => useEventIcons());

      expect(result.current).toStrictEqual({
        toGlyphParts: expect.any(Function),
      });
    });
  });

  describe("elements, modalities and polarities", () => {
    it.each([
      ["🜁", "air-icon.svg"],
      ["🜂", "fire-icon.svg"],
      ["🜃", "earth-element-icon.svg"],
      ["🜄", "water-icon.svg"],
      ["✚", "cardinal-icon.svg"],
      ["■", "fixed-icon.svg"],
      ["∿", "mutable-icon.svg"],
      ["⚊", "positive-icon.svg"],
      ["⚋", "negative-icon.svg"],
    ])("draws %s as %s", (symbol, file) => {
      expect(files(symbol)).toStrictEqual([file]);
    });
  });

  it("draws a grand trine and a stellium of five as themselves, not a trine and a pentagram", () => {
    expect(toGlyphParts("△", "Grand Trine")).toMatchObject([
      { file: "grand-trine-icon.svg" },
    ]);
    expect(toGlyphParts("⭐", "5 Body")).toMatchObject([
      { file: "quintuple-stellium-icon.svg" },
    ]);
  });

  describe("a symbol events share, told apart by the event's name", () => {
    it.each([
      ["☀️1️⃣♑︎", "Sun in decan 1 Capricorn", "first-decan-icon.svg"],
      [
        "☀️1️⃣♑︎",
        "Sun ingress decan 1 Capricorn",
        "ingress-first-decan-icon.svg",
      ],
      ["☀️⛰️♑︎", "Sun in first half of Capricorn", "first-half-icon.svg"],
      ["☀️⛰️♑︎", "Sun in second half of Capricorn", "second-half-icon.svg"],
      ["☀️⛰️♑︎", "Sun peak ingress Capricorn", "ingress-peak-icon.svg"],
      ["♀️🌄", "Venus Morning Star Closing", "morning-closing-icon.svg"],
      ["☿🌇", "Mercury Evening Star Widening", "evening-widening-icon.svg"],
      ["♀️🌇↧", "Venus Evening Set", "evening-star-icon.svg"],
      ["△☀️🌙♂️", "Sun, Moon, Mars grand trine", "grand-trine-icon.svg"],
      ["☀️△🌙", "Sun trine Moon", "trine-120-icon.svg"],
      ["⭐☀️🌙", "Sun, Moon quintuple stellium", "quintuple-stellium-icon.svg"],
      ["⭐☀️🌙", "Sun, Moon pentagram", "pentagram-icon.svg"],
    ])("draws %s in %s with %s", (glyphs, name, file) => {
      expect(
        toGlyphParts(glyphs, name).map((part) =>
          part.kind === "icon" ? part.file : part.text,
        ),
      ).toContain(file);
    });

    it("draws a station before the direction it turns to, unlike the span", () => {
      expect(toGlyphParts("♀️↩️", "Venus Stationary Retrograde")).toMatchObject(
        [
          { file: "venus-icon.svg" },
          { file: "station-icon.svg" },
          { file: "retrograde-icon.svg" },
        ],
      );
      expect(toGlyphParts("♀️↩️", "Venus Retrograde")).toMatchObject([
        { file: "venus-icon.svg" },
        { file: "retrograde-icon.svg" },
      ]);
    });

    it("draws seasons, intervals and the Moon's spans by name", () => {
      expect(toGlyphParts("☃️", "Winter")).toMatchObject([
        { file: "winter-icon.svg" },
      ]);
      expect(toGlyphParts("☃️", "Pre-Winter Solstice")).toMatchObject([
        { file: "eleventh-hexadecan-to-yule-icon.svg" },
      ]);
      expect(toGlyphParts("☃️", "Winter Solstice")).toMatchObject([
        { file: "yule-icon.svg" },
      ]);
      expect(toGlyphParts("🌑", "Moon Down")).toMatchObject([
        { file: "moon-down-icon.svg" },
      ]);
    });

    it("draws the Wheel spans, the light halves and declination aspects", () => {
      const wheel = [
        ["🌸", "Ostara to Beltane"],
        ["🌼", "Beltane to Litha"],
        ["🌞", "Litha to Lammas"],
        ["🌾", "Lammas to Mabon"],
        ["🍂", "Mabon to Samhain"],
        ["🎃", "Samhain to Yule"],
        ["☃️", "Yule to Imbolc"],
        ["🐑", "Imbolc to Ostara"],
      ] as const;

      for (const [symbol, name] of wheel) {
        expect(toGlyphParts(symbol, name)).toMatchObject([
          { file: `${name.toLowerCase().replaceAll(" ", "-")}-icon.svg` },
        ]);
      }

      for (const [symbol, word] of [
        ["🌅", "brightening"],
        ["🌇", "darkening"],
        ["🔆", "brighter"],
        ["🔅", "darker"],
      ] as const) {
        const name = `${word.charAt(0).toUpperCase()}${word.slice(1)} Half of the Year`;

        expect(toGlyphParts(symbol, name)).toMatchObject([
          { file: `${word}-icon.svg` },
        ]);
      }

      expect(toGlyphParts("∥⋕")).toMatchObject([
        { file: "parallel-icon.svg" },
        { file: "contraparallel-icon.svg" },
      ]);
    });

    it("draws the file it is given in place of the symbols, which a missing one leaves", () => {
      expect(toGlyphParts("🌼→", "", "missing-icon.svg")).toHaveLength(2);
      expect(toGlyphParts("🌼→", "", "seasons-icon.svg")).toMatchObject([
        { file: "seasons-icon.svg" },
      ]);
    });
  });

  describe("minor planets and Earth", () => {
    it.each([
      ["⯙", "astraea-icon.svg"],
      ["⯚", "hygiea-icon.svg"],
      ["⯛", "pholus-icon.svg"],
      ["⯜", "nessus-icon.svg"],
      ["⯰", "eris-icon.svg"],
      ["⯲", "sedna-icon.svg"],
      ["🝻", "haumea-icon.svg"],
      ["🝼", "makemake-icon.svg"],
      ["🝽", "gonggong-icon.svg"],
      ["🝾", "quaoar-icon.svg"],
      ["🝿", "orcus-icon.svg"],
      ["⬡", "hebe-icon.svg"],
      ["⬢", "ixion-icon.svg"],
      ["⬟", "typhon-icon.svg"],
      ["🌍", "earth-icon.svg"],
    ])("draws %s as %s with a served URL", (symbol, file) => {
      const parts = toGlyphParts(symbol);

      expect(parts).toStrictEqual([
        {
          file,
          id: "0",
          kind: "icon",
          symbol,
          url: URL_BY_FILE[file],
        },
      ]);
    });

    it.each([
      ["♂☊", ["mars-icon.svg", "north-node-icon.svg"]],
      ["♂☋", ["mars-icon.svg", "south-node-icon.svg"]],
      ["♂🔥", ["mars-icon.svg", "periapsis-icon.svg"]],
      ["♂❄️", ["mars-icon.svg", "apoapsis-icon.svg"]],
      ["🌍🔥", ["earth-icon.svg", "periapsis-icon.svg"]],
      ["🌍❄️", ["earth-icon.svg", "apoapsis-icon.svg"]],
    ])("splits the composite %s into two icons", (glyphs, expected) => {
      expect(files(glyphs)).toStrictEqual(expected);
    });

    it("draws an empty focus beside its planet, and marks a mean or interpolated point", () => {
      expect(files("♂◉")).toStrictEqual([
        "mars-icon.svg",
        "empty-focus-icon.svg",
      ]);
      expect(files("◔")).toStrictEqual([
        "moon-icon.svg",
        "north-node-icon.svg",
        "mean-or-interpolated-icon.svg",
      ]);
      expect(files("🌙☊≈")).toStrictEqual(files("◔"));
      expect(files("🌚≈")).toStrictEqual(files("◕"));
      expect(files("🌝≈")).toStrictEqual(files("◒"));
    });

    it("draws every deep-sky point as an icon of its own", () => {
      const points = files("✵✧✸✼✺✻⊛❂✽✹➶✷");

      expect(points.filter((file) => file.startsWith('"'))).toStrictEqual([]);
      expect(new Set(points).size).toBe(12);
    });
  });

  describe("icon maps", () => {
    it("keeps every symbol key unique once variation selectors are stripped", () => {
      const keys = Object.keys(FILE_BY_SYMBOL).map((key) =>
        key.replaceAll(/[\uFE0E\uFE0F]/gu, ""),
      );

      expect(new Set(keys).size).toBe(keys.length);
    });

    it("serves every icon file that a map names", () => {
      const names = [
        ...Object.values(FILE_BY_SYMBOL),
        ...Object.values(FILE_BY_DECAN),
        ...Object.values(FILE_BY_EVENT_NAME),
        ...Object.values(FILE_BY_LEADING_SYMBOL),
        ...Object.values(FILES_BY_COMPOSITE_SYMBOL).flat(),
        ...Object.values(FILES_BY_NAMED_SYMBOL)
          .flat()
          .flatMap(([, named]) => named),
      ];

      expect(
        names.filter((name) => URL_BY_FILE[name] === undefined),
      ).toStrictEqual([]);
    });
  });
});
