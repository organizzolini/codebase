import { VocabularyService } from "@coinagerie/core";
import { ConfigurationService } from "@coinagerie/input";
import { DeliveryService } from "@coinagerie/output";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { CheckService } from "./check.service";

import type { TestingModuleOptions } from "@codebase/testing/nestjs";
import type { ResolvedCoinagerieConfiguration } from "@coinagerie/input";
import type { ResolvedCoinagerieOutput } from "@coinagerie/interface";

const loadConfiguration = vi.fn<ConfigurationService["loadConfiguration"]>();
const collect = vi.fn<VocabularyService["collect"]>();
const check = vi.fn<DeliveryService["check"]>();
const write = vi.fn<DeliveryService["write"]>();

/** A resolved configuration with the given destinations, and nothing else. */
function configurationOf(
  outputs: ResolvedCoinagerieOutput[],
): ResolvedCoinagerieConfiguration {
  return {
    configurationPath:
      "/workspace/packages/a/configuration/coinagerie.config.ts",
    directory: "/workspace/packages/a",
    exclude: { paths: [], patterns: [], words: [] },
    fold: undefined,
    include: [],
    outputs,
    unfolded: [],
  };
}

/** One markdown destination at the given path. */
function destinationAt(path: string): ResolvedCoinagerieOutput {
  return { description: undefined, path, type: "markdown" };
}

/** What the CheckService is built with. */
const DEPENDENCIES = {
  providers: [
    { provide: ConfigurationService, useValue: { loadConfiguration } },
    { provide: VocabularyService, useValue: { collect } },
    { provide: DeliveryService, useValue: { check, write } },
  ],
} satisfies TestingModuleOptions;

describe(CheckService, () => {
  let service: CheckService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      CheckService,
      DEPENDENCIES,
    ));
  });

  beforeEach(() => {
    vi.clearAllMocks();
    loadConfiguration.mockReset();
    collect.mockReset();
    check.mockReset();
    write.mockReset();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CheckService, DEPENDENCIES);

    expect(instance).toBeInstanceOf(CheckService);
  });

  const args = {
    directory: "/workspace/packages/a",
    mode: "check",
    projectConfigurationPath: "configuration/coinagerie.config.ts",
    workspaceRoot: "/workspace",
  } as const;

  it("loads the configuration at the given path, rooted at the project's own directory", async () => {
    expect.hasAssertions();

    loadConfiguration.mockResolvedValue(
      configurationOf([destinationAt("/x/README.md")]),
    );
    collect.mockResolvedValue(["alpha"]);
    check.mockReturnValue([
      { missing: [], path: "/x/README.md", stale: [], type: "markdown" },
    ]);

    const verdict = await service.run(args);

    expect(loadConfiguration).toHaveBeenCalledWith({
      configurationPath: "configuration/coinagerie.config.ts",
      overrides: {},
      rootDirectory: "/workspace/packages/a",
      workingDirectory: "/workspace/packages/a",
    });
    expect(verdict.ok).toBe(true);
  });

  it("names each glossary that disagrees with the code, with its missing and stale words", async () => {
    expect.hasAssertions();

    loadConfiguration.mockResolvedValue(
      configurationOf([destinationAt("/x/README.md")]),
    );
    collect.mockResolvedValue(["alpha"]);
    check.mockReturnValue([
      {
        missing: ["argv", "tick"],
        path: "/workspace/packages/a/README.md",
        stale: ["old"],
        type: "markdown",
      },
      {
        missing: [],
        path: "/workspace/packages/a/GLOSSARY.md",
        stale: [],
        type: "markdown",
      },
    ]);

    const verdict = await service.run(args);

    expect(verdict.ok).toBe(false);
    expect(verdict.report).toContain("packages/a/README.md");
    expect(verdict.report).toContain("missing: argv, tick");
    expect(verdict.report).toContain("stale: old");
    expect(verdict.report).not.toContain("GLOSSARY.md");
  });

  it("fails a configuration that names no glossary destination", async () => {
    expect.hasAssertions();

    loadConfiguration.mockResolvedValue(configurationOf([]));
    collect.mockResolvedValue([]);

    const verdict = await service.run(args);

    expect(verdict.ok).toBe(false);
    expect(verdict.report).toContain("no glossary destination");
  });

  it.each([
    [
      "loading the configuration",
      () => loadConfiguration.mockRejectedValue(new Error("boom")),
    ],
    [
      "collecting the words",
      () => collect.mockRejectedValue(new Error("boom")),
    ],
    [
      "checking a glossary",
      () =>
        check.mockImplementation(() => {
          throw new Error("boom");
        }),
    ],
  ])("fails, never passes, when %s throws", async (_name, breakIt) => {
    expect.hasAssertions();

    loadConfiguration.mockResolvedValue(
      configurationOf([destinationAt("/x/README.md")]),
    );
    collect.mockResolvedValue([]);
    check.mockReturnValue([]);
    breakIt();

    const verdict = await service.run(args);

    expect(verdict.ok).toBe(false);
    expect(verdict.report).toContain("boom");
  });

  it("writes every glossary and says which files changed", async () => {
    expect.hasAssertions();

    loadConfiguration.mockResolvedValue(
      configurationOf([destinationAt("/x/README.md")]),
    );
    collect.mockResolvedValue(["alpha"]);
    write.mockReturnValue([
      {
        missing: ["alpha"],
        path: "/workspace/packages/a/README.md",
        stale: [],
        type: "markdown",
        written: true,
      },
      {
        missing: [],
        path: "/workspace/packages/a/OTHER.md",
        stale: [],
        type: "markdown",
        written: false,
      },
    ]);

    const verdict = await service.run({ ...args, mode: "write" });

    expect(check).not.toHaveBeenCalled();
    expect(verdict.ok).toBe(true);
    expect(verdict.report).toContain("packages/a/README.md");
    expect(verdict.report).not.toContain("OTHER.md");
  });
});
