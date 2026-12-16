import { describe, expect, it } from "vitest";

import * as core from "./index";

describe("@codependix/interface", () => {
  it("exports what a user meets, plus the service module components", () => {
    expect(Object.keys(core).toSorted()).toStrictEqual([
      "CHECK_BOUNDARIES",
      "CHECK_NAMES",
      "CHECK_REPORTS",
      "CODEPENDIX_EXPORT_TARGETS",
      "CODEPENDIX_GRAPH_TYPES",
      "CodependixInterfaceModule",
      "CodependixInterfaceService",
      "ConfigurationFileNotFoundError",
      "ConfigurationPathRequiredError",
      "InputError",
      "ProjectConfigurationPathRequiredError",
      "ProjectTsconfigPathRequiredError",
      "UnknownConfigurationFileTypeError",
    ]);
  });
});
