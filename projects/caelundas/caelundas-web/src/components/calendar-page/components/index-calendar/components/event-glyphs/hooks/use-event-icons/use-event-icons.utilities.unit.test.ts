import { describe, expect, it } from "vitest";

import { findNamedFiles, toSymbolFiles } from "./use-event-icons.utilities";

describe("event icon utilities", () => {
  describe(findNamedFiles, () => {
    it("reads an event's name and an aspect's slug alike", () => {
      const files = ["quintuple-stellium-icon.svg"];

      expect(findNamedFiles("⭐", "Sun quintuple stellium")).toStrictEqual(
        files,
      );
      expect(findNamedFiles("⭐", "5-body")).toStrictEqual(files);
      expect(findNamedFiles("⭐", "5_body")).toStrictEqual(files);
      expect(findNamedFiles("⭐", "quintuple")).toStrictEqual(files);
      expect(findNamedFiles("⭐", "pentagram")).toBeUndefined();
      expect(findNamedFiles("♀", "Venus")).toBeUndefined();
    });
  });

  describe(toSymbolFiles, () => {
    it("falls back from the name to the symbol's own files", () => {
      expect(toSymbolFiles("△", "Sun grand trine")).toStrictEqual([
        "grand-trine-icon.svg",
      ]);
      expect(toSymbolFiles("🌚", "")).toStrictEqual([
        "moon-icon.svg",
        "apoapsis-icon.svg",
      ]);
      expect(toSymbolFiles("△", "")).toStrictEqual(["trine-120-icon.svg"]);
      expect(toSymbolFiles("?", "")).toStrictEqual([undefined]);
    });
  });
});
