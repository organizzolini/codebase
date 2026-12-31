import { ConfigurationService } from "@coinagerie/input";
import { logger } from "@nx/devkit";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import {
  ConfigurationSourcesService,
  ExecutionService,
  TaskOutputsService,
} from "@codebase/processes";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { createFakeWorkspace } from "../../../../../testing/fake-workspace";

import { TargetsService } from "./targets.service";

import type { FakeWorkspace } from "../../../../../testing/fake-workspace";
import type { InferredTarget, InferredTargets } from "../../plugin.types";

const CONFIGURATION_PATH = "configuration/coinagerie.config.mjs";

/** What the TargetsService is built with. */
const DEPENDENCIES = {
  providers: [
    ConfigurationService,
    ConfigurationSourcesService,
    ExecutionService,
    TaskOutputsService,
  ],
};

describe(TargetsService, () => {
  let service: TargetsService;
  let workspace: FakeWorkspace | undefined;

  /** The targets of `packages/alpha`, whose configuration holds `source`. */
  async function targetsOf(
    source: string,
    files: Record<string, string> = {},
  ): Promise<InferredTargets | undefined> {
    workspace = createFakeWorkspace({
      ...files,
      [`packages/alpha/${CONFIGURATION_PATH}`]: source,
    });

    const targets = await service.buildTargets({
      pluginOptions: {
        compareTargetName: "compare",
        configurationPath: undefined,
        inputs: [],
        measureTargetName: "measure",
        projectConfigurationPath: CONFIGURATION_PATH,
      },
      projectRoots: ["packages/alpha"],
      workspaceProject: undefined,
      workspaceRoot: workspace.root,
    });

    return targets.get("packages/alpha");
  }

  /** Their measure alone. */
  async function measureOf(
    source: string,
    files?: Record<string, string>,
  ): Promise<InferredTarget | undefined> {
    const targets = await targetsOf(source, files);

    return targets?.["measure"];
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      TargetsService,
      DEPENDENCIES,
    ));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    workspace?.remove();
    workspace = undefined;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(TargetsService, DEPENDENCIES);

    expect(instance).toBeInstanceOf(TargetsService);
  });

  it("declares each glossary destination as an output, wherever in the workspace it is", async () => {
    const measure = await measureOf(
      [
        "export default { outputs: [",
        '  { path: "documentation/words.md", type: "markdown" },',
        '  { path: "../words.json", type: "json" },',
        '  { path: "../../../outside.json", type: "json" },',
        "] };",
      ].join("\n"),
    );

    expect(measure?.outputs).toStrictEqual([
      "{projectRoot}/documentation/words.md",
      "{workspaceRoot}/packages/words.json",
    ]);
  });

  it("hashes a glossary kept outside its project, so no cached check restores an older one", async () => {
    const measure = await measureOf(
      [
        "export default { outputs: [",
        '  { path: "documentation/words.md", type: "markdown" },',
        '  { path: "../words.json", type: "json" },',
        "] };",
      ].join("\n"),
    );

    expect(measure?.inputs).toStrictEqual([
      `{projectRoot}/${CONFIGURATION_PATH}`,
      "{projectRoot}/**/*",
      "{workspaceRoot}/packages/words.json",
    ]);
  });

  it("hashes what the configuration imports from outside its project, for both targets", async () => {
    const targets = await targetsOf(
      'import shared from "../../../shared/words.mjs";\nexport default shared;',
      {
        "shared/more.mjs": "export default [];",
        "shared/words.mjs":
          'import words from "./more.mjs";\nexport default { exclude: { words } };',
      },
    );
    const imported = [
      "{workspaceRoot}/shared/words.mjs",
      "{workspaceRoot}/shared/more.mjs",
    ];

    expect(targets?.["measure"]).toMatchObject({
      cache: true,
      inputs: [
        `{projectRoot}/${CONFIGURATION_PATH}`,
        "{projectRoot}/**/*",
        ...imported,
      ],
    });
    expect(targets?.["compare"]?.inputs).toStrictEqual([
      "default",
      "^default",
      ...imported,
    ]);
  });

  it("caches no measure whose configuration imports a file git ignores", async () => {
    await expect(
      measureOf(
        'import shared from "../../../shared/words.mjs";\nexport default shared;',
        {
          ".gitignore": "shared\n",
          "shared/words.mjs": "export default {};",
        },
      ),
    ).resolves.toHaveProperty("cache", false);
  });

  it.each([
    ["git", "in the project", "documentation/words.md", "words.md"],
    ["git", "in the workspace", "../words.json", "packages/words.json"],
    ["nx", "in the project", "documentation/words.md", "words.md"],
    ["nx", "in the workspace", "../words.json", "packages/words.json"],
  ])(
    "caches no measure of a glossary %s ignores %s",
    async (tool, _place, glossary, ignored) => {
      const source = `export default { outputs: [{ path: "${glossary}", type: "json" }] };`;

      await expect(
        measureOf(source, { [`.${tool}ignore`]: `${ignored}\n` }),
      ).resolves.toHaveProperty("cache", false);
      await expect(measureOf(source)).resolves.toHaveProperty("cache", true);
    },
  );

  it("caches no measure of a glossary outside the workspace, which Nx neither hashes nor restores", async () => {
    await expect(
      measureOf(
        'export default { outputs: [{ path: "words.md", type: "markdown" }, { path: "../../../outside.md", type: "markdown" }] };',
      ),
    ).resolves.toMatchObject({
      cache: false,
      outputs: ["{projectRoot}/words.md"],
    });
  });

  it("warns, and caches no measure, when git cannot say what it ignores", async () => {
    vi.spyOn(TaskOutputsService.prototype, "listIgnored").mockReturnValue({
      files: new Set(["packages/alpha/words.md"]),
      problem: "spawn git ENOENT",
    });
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);

    const measure = await measureOf(
      'export default { outputs: [{ path: "words.md", type: "markdown" }] };',
    );

    expect(measure?.cache).toBe(false);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("spawn git ENOENT"),
    );
  });

  it("warns, declares no output and caches nothing, where a configuration cannot be read", async () => {
    const warn = vi.spyOn(logger, "warn").mockReturnValue(undefined);

    const measure = await measureOf("export default 7;");

    expect(measure).toMatchObject({ cache: false, outputs: [] });
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining("packages/alpha"),
    );
  });
});
