import { describe, expect, it } from "vitest";

import { toNamedFiles } from "./use-event-icons.utilities";

describe("event icon utilities", () => {
  describe(toNamedFiles, () => {
    it("reads a shared symbol by the event's name, in any case", () => {
      const files = ["quintuple-stellium-icon.svg"];

      expect(toNamedFiles("⭐", "Sun quintuple stellium", [])).toStrictEqual(
        files,
      );
      expect(toNamedFiles("⭐", "5 Body", [])).toStrictEqual(files);
    });

    it("keeps the files given when the name or the symbol says nothing", () => {
      const files = ["pentagram-icon.png"];

      expect(toNamedFiles("⭐", "Quintuple", files)).toBe(files);
      expect(toNamedFiles("♀", "Venus stellium", files)).toBe(files);
    });
  });
});
