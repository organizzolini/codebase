import { describe, expect, it } from "vitest";

import {
  CommandLineRejectedError,
  UnresolvedEntryPointAddressError,
} from "./run.constants";

describe("run errors", () => {
  describe(UnresolvedEntryPointAddressError, () => {
    it("numbers several problems so each stays distinct", () => {
      expect(
        new UnresolvedEntryPointAddressError(["first.", "second."]).message,
      ).toBe("2 declared entry points did not resolve. (1) first. (2) second.");
    });

    it("leaves a lone problem unnumbered", () => {
      expect(new UnresolvedEntryPointAddressError(["only."]).message).toBe(
        "only.",
      );
    });
  });

  describe(CommandLineRejectedError, () => {
    it("keeps every reason and reads as all of them", () => {
      const error = new CommandLineRejectedError(["One.", "Two."]);

      expect(error.reasons).toStrictEqual(["One.", "Two."]);
      expect(error.message).toBe("One. Two.");
    });
  });
});
