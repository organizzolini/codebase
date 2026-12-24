import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SourceScopeService } from "./source-scope.service";

import type {
  ResolvedCodometerConfiguration,
  ResolvedCodometerInput,
  ResolvedCodometerLimit,
} from "@codometer/input";

const input = (name: string): ResolvedCodometerInput => ({
  analyses: ["language"],
  compression: "none",
  directory: ".",
  exclude: [],
  include: ["**/*"],
  name,
});

const limit = (metric: string): ResolvedCodometerLimit => ({
  label: undefined,
  metric,
  severity: "fail",
  value: 0,
});

/** The source tree and a build, each with a limit. */
const configuration: ResolvedCodometerConfiguration = {
  custom: [],
  defaultInput: "codebase",
  exclude: [],
  excludeFrom: [],
  format: "markdown",
  inputs: [input("codebase"), input("compiled")],
  limits: [limit("custom.Comments"), limit("compiled.size")],
  outputs: [],
  python: { command: "python3" },
};

/** The narrowed configuration of a default input and a list of limits. */
async function narrow(
  overrides: Partial<ResolvedCodometerConfiguration>,
): Promise<ResolvedCodometerConfiguration> {
  const { instance } = await buildTestingModule(SourceScopeService);

  return instance.narrow({ ...configuration, ...overrides });
}

describe(SourceScopeService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SourceScopeService);

    expect(instance).toBeInstanceOf(SourceScopeService);
  });

  it("keeps only the source tree, leaving out a build and its limits", async () => {
    expect.hasAssertions();

    await expect(narrow({})).resolves.toStrictEqual({
      ...configuration,
      inputs: [input("codebase")],
      limits: [limit("custom.Comments")],
    });
  });

  it("keeps a limit that names the source tree", async () => {
    expect.hasAssertions();

    const limits = [limit("codebase.custom.Comments")];

    await expect(narrow({ limits })).resolves.toMatchObject({ limits });
  });

  it("drops an unqualified limit that belongs to a dropped default input", async () => {
    expect.hasAssertions();

    await expect(narrow({ defaultInput: "compiled" })).resolves.toMatchObject({
      limits: [],
    });
  });
});
