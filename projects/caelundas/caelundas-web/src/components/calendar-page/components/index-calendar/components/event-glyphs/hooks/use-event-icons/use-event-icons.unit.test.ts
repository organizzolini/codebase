import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { readChangedMembers } from "@codebase/testing/react";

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

/** The parts drawn: an icon by its file's name without its ending, and text in quotes. */
function draw(glyphs: string, name?: string): string {
  return toGlyphParts(glyphs, name)
    .map((part) =>
      part.kind === "icon"
        ? part.file.replace(/-icon\.svg$/u, "")
        : `"${part.text}"`,
    )
    .join(" ");
}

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
    expect(readChangedMembers(() => useEventIcons())).toStrictEqual([]);
  });

  describe(toGlyphParts, () => {
    it.each([
      // Each symbol is one icon, in order, spaces kept.
      ["➡️ ♀️ □ ♂️", 'aspect-forming " " venus " " square-90 " " mars'],
      // Symbols with no space between them run together.
      ["⚷N🌙", "chiron novile-40 moon"],
      // The hyphens of a pattern's bodies stay text, as does what has no icon.
      ["⊤ ☿-⚷", 't-square " " mercury "-" chiron'],
      ["🍕 ☀️", '"🍕 " sun'],
      // An arrow is forming or dissolving only at the start.
      ["➡️", "aspect-forming"],
      ["☿📏➡️", "mercury elongation east-elongation"],
      ["☿⬅️📏", "mercury west-elongation elongation"],
      // The moon at its farthest and nearest is the moon beside the apsis.
      ["🌙 ☍ 🌚", 'moon " " opposition-180 " " moon apoapsis'],
      ["🌙 🔥", 'moon " " periapsis'],
      ["🌙 ❄️", 'moon " " apoapsis'],
      // An ingress shows its decan and its peak.
      ["🌙 → ♊︎2️⃣", 'moon " " ingress " " gemini ingress-second-decan'],
      ["🌙 → ♐︎⛰️", 'moon " " ingress " " sagitarius ingress-peak'],
      ["♑︎3️⃣", "capricorn ingress-third-decan"],
      // A station shows its direction, and a planet its rise and set.
      ["♀️ ↩️", 'venus " " retrograde'],
      ["♇ ↪️", 'pluto " " prograde'],
      ["♀️🌄↥", "venus morning-star rising"],
      ["♀️🌇↧", "venus evening-star setting"],
      // An eclipse shows its frame, its body and the dragon of the lunar nodes.
      [
        "🌐 ☀️🐉▶️",
        'geocentric-eclipse " " sun north-node south-node eclipse-beginning',
      ],
      [
        "📍 🌙🐉◀️",
        'local-eclipse " " moon north-node south-node eclipse-ending',
      ],
      ["∥⋕", "parallel contraparallel"],
    ])("draws %s as %s", (glyphs, expected) => {
      expect(draw(glyphs)).toBe(expected);
    });

    it.each([
      ["🌄", "Civil Dawn", "civil-dawn"],
      ["🌇", "Civil Dusk", "civil-dusk"],
      ["🌅", "Nautical Dawn", "nautical-dawn"],
      ["🌉", "Nautical Dusk", "nautical-dusk"],
      ["🌠", "Astronomical Dawn", "astronomical-dawn"],
      ["🌌", "Astronomical Dusk", "astronomical-dusk"],
      ["🌠", "Astronomical Twilight (Morning)", "astronomical-dawn"],
      ["🌌", "Astronomical Twilight (Evening)", "astronomical-dusk"],
      ["🌅", "Nautical Twilight (Morning)", "nautical-dawn"],
      ["🌉", "Nautical Twilight (Evening)", "nautical-dusk"],
      ["🌄", "Civil Twilight (Morning)", "civil-dawn"],
      ["🌇", "Civil Twilight (Evening)", "civil-dusk"],
      ["☀️", "Daylight", "day"],
      ["🌃", "Night", "night"],
      ["❄️", "Thirteenth Hexadecan", "thirteenth-hexadecan"],
      ["🍁", "Ninth Hexadecan", "ninth-hexadecan"],
      ["☀️", "Sunrise", "sun"],
      ["☀️ 🔼", "Daylight", 'sun " " rising'],
      [
        "🌐🌙🐉▶️",
        "Total Lunar Eclipse begins",
        "geocentric-eclipse total-lunar-eclipse eclipse-beginning",
      ],
      [
        "📍☀️🐉🎯",
        "Partial Solar Eclipse maximum",
        "local-eclipse partial-solar-eclipse eclipse-maximum",
      ],
      ["△", "Grand Trine", "grand-trine"],
      ["⭐", "5 Body", "quintuple-stellium"],
      ["♀️↩️", "Venus Stationary Retrograde", "venus station retrograde"],
      ["♀️↩️", "Venus Retrograde", "venus retrograde"],
      ["☃️", "Winter", "winter"],
      ["☃️", "Pre-Winter Solstice", "eleventh-hexadecan-to-yule"],
      ["☃️", "Winter Solstice", "yule"],
      ["🌑", "Moon Down", "moon-down"],
      ["🌸", "Ostara to Beltane", "ostara-to-beltane"],
      ["🌼", "Beltane to Litha", "beltane-to-litha"],
      ["🌞", "Litha to Lammas", "litha-to-lammas"],
      ["🌾", "Lammas to Mabon", "lammas-to-mabon"],
      ["🍂", "Mabon to Samhain", "mabon-to-samhain"],
      ["🎃", "Samhain to Yule", "samhain-to-yule"],
      ["☃️", "Yule to Imbolc", "yule-to-imbolc"],
      ["🐑", "Imbolc to Ostara", "imbolc-to-ostara"],
      ["🌅", "Brightening Half of the Year", "brightening"],
      ["🌇", "Darkening Half of the Year", "darkening"],
      ["🔆", "Brighter Half of the Year", "brighter"],
      ["🔅", "Darker Half of the Year", "darker"],
    ])("draws %s of %s by the event's name", (glyphs, name, expected) => {
      expect(draw(glyphs, name)).toBe(expected);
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

    it("still draws the morning and evening star beside a planet", () => {
      expect(files("♀️🌄↥")).toContain("morning-star-icon.svg");
      expect(files("♀️🌇↧")).toContain("evening-star-icon.svg");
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
