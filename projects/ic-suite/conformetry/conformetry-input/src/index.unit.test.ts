import { describe, expect, it } from "vitest";

import * as surface from "./index.js";
import {
  ALL_TEMPLATES_SELECTION,
  ConfigurationModule,
  ConfigurationPathRequiredError,
  ConfigurationService,
  InputError,
  missingDirectoryError,
  missingInputError,
  UnknownConfigurationFileTypeError,
} from "./index.js";

describe("conformetry-input index", () => {
  it("exports the configuration surface", () => {
    expect(ConfigurationModule).toBeDefined();
    expect(ConfigurationService).toBeDefined();
    expect(ConfigurationPathRequiredError).toBeDefined();
    expect(UnknownConfigurationFileTypeError).toBeDefined();
    expect(InputError).toBeDefined();
    expect(missingDirectoryError).toBeDefined();
    expect(missingInputError).toBeDefined();
    expect(ALL_TEMPLATES_SELECTION).toBeDefined();
  });

  it("publishes the facade and no other collaborator", () => {
    // Only the facade is public; the other collaborators are reached through it.
    expect(
      Object.entries(surface)
        .filter(([name]) => name.endsWith("Service") || name.endsWith("Module"))
        .map(([name]) => name),
    ).toStrictEqual(["ConfigurationModule", "ConfigurationService"]);
  });
});
