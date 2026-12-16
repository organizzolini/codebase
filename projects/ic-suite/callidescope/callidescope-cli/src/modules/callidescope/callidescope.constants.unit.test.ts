import {
  ConfigurationFileNotFoundError,
  ProjectConfigurationError,
  ProjectConfigurationFieldNotPermittedError,
} from "@callidescope/interface";
import { describe, expect, it } from "vitest";

import {
  isRefusedProjectConfiguration,
  readRefusalHeadline,
  readRejectionHeadline,
  REJECTED_COMMAND_LINE,
  REJECTED_PROJECT_CONFIGURATION,
} from "./callidescope.constants";

describe("callidescope.constants", () => {
  describe(isRefusedProjectConfiguration, () => {
    // A lookup traces before it matches, so it loads every reached project's
    // own configuration and inherits both refusals that can come of it.
    it("recognizes both refusals a project's own configuration can earn", () => {
      expect(
        isRefusedProjectConfiguration(
          new ProjectConfigurationError({
            cause: new Error("Unexpected token."),
            configurationPath: "packages/thing/callidescope.config.ts",
            project: "packages/thing",
          }),
        ),
      ).toBe(true);
      expect(
        isRefusedProjectConfiguration(
          new ProjectConfigurationFieldNotPermittedError({
            field: "excludeFrom",
            permittedFields:
              "entryPoints, exclude, limits, write.markdown, and write.mermaid",
            project: "packages/thing",
          }),
        ),
      ).toBe(true);
    });

    // Narrow on purpose: anything else is callidescope's own fault and must
    // keep its stack rather than be reported as a file somebody wrote.
    it.each([
      ["a plain error", new Error("Trace failed.")],
      ["a type error", new TypeError("Not a function.")],
      ["a thrown string", "Trace failed."],
      ["nothing at all", undefined],
    ])("does not recognize %s", (_description, error) => {
      expect(isRefusedProjectConfiguration(error)).toBe(false);
    });
  });

  describe(readRejectionHeadline, () => {
    it.each([
      ["command-line", REJECTED_COMMAND_LINE],
      ["configuration", REJECTED_PROJECT_CONFIGURATION],
    ] as const)(
      "reports a %s rejection under its own headline",
      (kind, headline) => {
        expect(readRejectionHeadline({ kind, reasons: ["Why."] })).toBe(
          headline,
        );
      },
    );
  });

  describe(readRefusalHeadline, () => {
    // Read by `limits`, which loads the file itself and has no run to return a rejection.
    it("reports a missing configuration file as a refused configuration", () => {
      expect(
        readRefusalHeadline(new ConfigurationFileNotFoundError("missing.ts")),
      ).toBe(REJECTED_PROJECT_CONFIGURATION);
    });
  });
});
