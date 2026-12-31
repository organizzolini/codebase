import { readFileSync } from "node:fs";
import path from "node:path";

import { createMock } from "@golevelup/ts-vitest";
import { readJsonFile, workspaceRoot } from "@nx/devkit";
import { afterEach, describe, expect, it } from "vitest";

import { createFakeWorkspace } from "../testing/fake-workspace";

import coinageriePlugin, * as pluginExports from "./index";

import type { FakeWorkspace } from "../testing/fake-workspace";
import type { CreateNodesContext } from "@nx/devkit";

/** The registration every case runs with, unless it brings its own. */
const OPTIONS = { projectConfigurationPath: "coinagerie.config.ts" };

describe("coinagerie plugin", () => {
  let workspace: FakeWorkspace | undefined;

  /** Runs node creation over a fake workspace, as Nx would for a match. */
  async function createNodes(args: {
    files: Record<string, string>;
    matched: string[];
    options?: unknown;
  }): Promise<unknown> {
    workspace = createFakeWorkspace(args.files);

    const [, callback] = coinageriePlugin.createNodes;

    return await callback(
      args.matched,
      args.options ?? OPTIONS,
      createMock<CreateNodesContext>({ workspaceRoot: workspace.root }),
    );
  }

  afterEach(() => {
    workspace?.remove();
    workspace = undefined;
  });

  it("declares the name Nx registers it under", () => {
    expect.hasAssertions();
    expect(coinageriePlugin.name).toBe("@coinagerie/nx");
  });

  it("matches project manifests, since the configuration path is an option a static glob cannot read", () => {
    expect.hasAssertions();

    const [glob] = coinageriePlugin.createNodes;

    expect(glob).toBe("**/{project.json,package.json}");
  });

  it("exports its public surface", () => {
    expect.hasAssertions();
    expect(Object.keys(pluginExports)).toStrictEqual(["default"]);
  });

  it("attaches both targets to the project that holds the configuration", async () => {
    expect.hasAssertions();

    const nodes = await createNodes({
      files: {
        "packages/alpha/coinagerie.config.ts": "export default {};",
        "packages/alpha/project.json": "{}",
        "packages/beta/project.json": "{}",
      },
      matched: ["packages/alpha/project.json", "packages/beta/project.json"],
      options: {
        inputs: ["{workspaceRoot}/GLOSSARY.md"],
        projectConfigurationPath: "coinagerie.config.ts",
      },
    });

    expect(nodes).toStrictEqual([
      [
        "packages/alpha/project.json",
        {
          projects: {
            "packages/alpha": {
              targets: {
                "coinagerie-compare": {
                  cache: false,
                  executor: "@coinagerie/nx:compare",
                  inputs: ["default", "^default"],
                  options: {
                    projectConfigurationPath: "coinagerie.config.ts",
                    projectDirectory: "packages/alpha",
                  },
                },
                "coinagerie-measure": {
                  cache: true,
                  configurations: { check: {}, write: { write: true } },
                  defaultConfiguration: "check",
                  executor: "@coinagerie/nx:measure",
                  inputs: [
                    "{projectRoot}/coinagerie.config.ts",
                    "{projectRoot}/**/*",
                    "{workspaceRoot}/GLOSSARY.md",
                  ],
                  options: {
                    projectConfigurationPath: "coinagerie.config.ts",
                  },
                  outputs: [],
                },
              },
            },
          },
        },
      ],
    ]);
  });

  it("answers a project holding two manifests once", async () => {
    expect.hasAssertions();

    const nodes = await createNodes({
      files: {
        "packages/alpha/coinagerie.config.ts": "",
        "packages/alpha/package.json": '{"name":"alpha"}',
        "packages/alpha/project.json": "{}",
      },
      matched: ["packages/alpha/package.json", "packages/alpha/project.json"],
    });

    expect(nodes).toHaveLength(1);
  });

  it("drops a matched manifest whose folder holds no configuration", async () => {
    expect.hasAssertions();

    await expect(
      createNodes({
        files: { "packages/alpha/project.json": "{}" },
        matched: ["packages/alpha/project.json"],
      }),
    ).resolves.toStrictEqual([]);
  });

  it("creates nothing when nothing matched", async () => {
    expect.hasAssertions();

    await expect(
      createNodes({ files: {}, matched: [] }),
    ).resolves.toStrictEqual([]);
  });

  it("refuses a registration with no configuration path", async () => {
    expect.hasAssertions();

    await expect(
      createNodes({ files: {}, matched: [], options: {} }),
    ).rejects.toThrow("projectConfigurationPath is required");
  });

  describe("registration in this workspace", () => {
    it("names the shared configuration as the workspace's", () => {
      expect.hasAssertions();

      const nxJson = readFileSync(path.join(workspaceRoot, "nx.json"), "utf8");

      expect(nxJson).toContain(
        '"configurationPath": "configuration/ic-suite/coinagerie.config.ts"',
      );
    });

    /** The inputs `nx.json` adds to every inferred measure, with the workspace root stripped. */
    function registeredInputs(): string[] {
      const nxJson = readJsonFile<{
        plugins: (
          | string
          | { options?: { inputs?: string[] }; plugin: string }
        )[];
      }>(path.join(workspaceRoot, "nx.json"));
      const registration = nxJson.plugins.find(
        (entry) =>
          typeof entry !== "string" && entry.plugin === "@coinagerie/nx",
      );
      const inputs =
        typeof registration === "object"
          ? (registration.options?.inputs ?? [])
          : [];

      return inputs.map((input) => input.replace("{workspaceRoot}/", ""));
    }

    it("makes a change to coinagerie-core's source invalidate every cached measure", () => {
      expect.hasAssertions();

      const source =
        "projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.ts";

      expect(
        registeredInputs().some((input) => path.matchesGlob(source, input)),
      ).toBe(true);
    });

    it("leaves a test of coinagerie-core out of the inputs", () => {
      expect.hasAssertions();

      const test =
        "projects/ic-suite/coinagerie/coinagerie-core/src/modules/run/run.service.unit.test.ts";

      expect(
        registeredInputs().some((input) => path.matchesGlob(test, input)),
      ).toBe(false);
    });
  });
});
