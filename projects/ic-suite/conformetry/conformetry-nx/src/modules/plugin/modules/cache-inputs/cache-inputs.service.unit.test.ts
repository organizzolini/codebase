import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { rmSync, symlinkSync } from "node:fs";
import path from "node:path";
import { unzipSync } from "node:zlib";

import {
  InstanceDiscoveryModule,
  TemplateDiscoveryModule,
} from "@conformetry/core";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { ConfigurationSourcesModule } from "@codebase/processes";
import { createTemporaryDirectory, writeFileTree } from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { CacheInputsService } from "./cache-inputs.service";

import type { InferredInput } from "./cache-inputs.types";
import type { ConformetryConfiguration } from "@conformetry/interface";

const CONFIGURATION: ConformetryConfiguration = {
  generators: [
    { inputs: {}, instances: [], name: "a", templatePath: "templates/widget" },
    { inputs: {}, instances: [], name: "b", templatePath: "templates/missing" },
  ],
};

const OPTIONS = {
  imports: [
    ConfigurationSourcesModule,
    InstanceDiscoveryModule,
    TemplateDiscoveryModule,
  ],
};

describe(CacheInputsService, () => {
  let service: CacheInputsService;
  let root: string;

  /** The inputs of a project with the instances named. */
  function list(plugin = "{}", names: string[] = []): InferredInput[] {
    const inputs = service.list({
      configuration: CONFIGURATION,
      configurationPath: path.join(root, "app/conformetry.config.ts"),
      expectedPlugin: [{ content: plugin, filePath: "generators.json" }],
      instances: new Map([
        [
          "packages/a",
          names.map((name) => ({
            name,
            path: path.join(root, "packages/a"),
            substitutions: { name },
          })),
        ],
      ]),
      workspaceRoot: root,
    });

    return inputs.get("packages/a") ?? [];
  }

  /** The commands Nx runs for their output, which is what it hashes. */
  function readCommands(inputs: InferredInput[]): string[] {
    return inputs.flatMap((input) =>
      typeof input === "object" ? [input.runtime] : [],
    );
  }

  function hash(inputs = list()): string {
    return readCommands(inputs)
      .map((command) =>
        execFileSync("sh", ["-c", command], { cwd: root, encoding: "utf8" }),
      )
      .join("\n");
  }

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      CacheInputsService,
      OPTIONS,
    ));
  });

  beforeEach(() => {
    // A folder above the workspace, which a configuration may import from.
    root = path.join(createTemporaryDirectory("cache-inputs"), "it's");
    writeFileTree(path.dirname(root), {
      "it's/.conformetry/nx-generators/generators.json": "{}",
      "it's/app/conformetry.config.ts": `import { generators } from "../gen/list";
import { outside } from "../../outside";
export default { generators, outside };`,
      "it's/gen/hooks.ts": "export const postGenerate = () => {};",
      "it's/gen/list.ts": `import { postGenerate } from "./hooks";
export const generators = [{ hooks: { postGenerate } }];`,
      "it's/templates/widget/settings.json": "{}",
      "it's/templates/widget/{{name}}/a.ts": "a",
      "outside.ts": "export const outside = 1;",
    });
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CacheInputsService, OPTIONS);

    expect(instance).toBeInstanceOf(CacheInputsService);
  });

  it("names the configuration, what it imports, the emitted plugin and the templates", () => {
    expect(list()).toStrictEqual([
      "{projectRoot}/**/*",
      "{workspaceRoot}/app/conformetry.config.ts",
      "{workspaceRoot}/gen/list.ts",
      "{workspaceRoot}/gen/hooks.ts",
      "{workspaceRoot}/.conformetry/nx-generators/**/*",
      "{workspaceRoot}/templates/widget/**/*",
      "{workspaceRoot}/templates/missing/**/*",
      { runtime: expect.stringMatching(/^node -e '[^']+'$/u) as string },
    ]);
  });

  it("names no path of this machine, so a shared cache still hits", () => {
    const [, encoded = ""] =
      /from\("([^"]+)"/u.exec(readCommands(list())[0] ?? "") ?? [];

    const program = unzipSync(Buffer.from(encoded, "base64")).toString();

    expect(program).toContain("gen/list.ts");
    expect(program).not.toContain(root);
  });

  it("prints the same digest for the same contents", () => {
    expect(hash()).toMatch(/^[A-Za-z0-9+/]{43}=$/u);
    expect(hash()).toBe(hash());
  });

  // The files Nx cannot hash itself: ignored by git, or above the workspace.
  it.each([
    ["a file the configuration imports", "gen/list.ts"],
    ["a hook", "gen/hooks.ts"],
    ["a file outside the workspace", "../outside.ts"],
    ["the emitted plugin", ".conformetry/nx-generators/generators.json"],
    ["a template", "templates/widget/settings.json"],
    ["a template file added", "templates/widget/b.ts"],
  ])("changes with %s", (_case, file) => {
    const before = hash();

    writeFileTree(root, { [file]: "// Edited" });

    expect(hash()).not.toBe(before);
  });

  it("changes when a template file is removed", () => {
    const before = hash();

    rmSync(path.join(root, "templates/widget/settings.json"));

    expect(hash()).not.toBe(before);
  });

  it("changes with the plugin a validation expects to be emitted", () => {
    expect(hash(list("[]"))).not.toBe(hash());
  });

  // A file input of Nx's may miss any of these, so the command hashes each.
  it.each([
    ["a file of the project's own", "packages/a/gears/a.ts"],
    ["a file behind a link", "shared/linked.ts"],
  ])("changes with an instance: %s", (_case, edited) => {
    writeFileTree(root, {
      "packages/a/gears/a.ts": "a",
      "packages/a/gears/other.ts": "b",
      "packages/a/wheels/other.ts": "b",
      "shared/linked.ts": "a",
    });
    symlinkSync(
      "../../../shared/linked.ts",
      path.join(root, "packages/a/wheels/a.ts"),
    );

    const names = ["gears", "wheels"];
    const before = hash(list("{}", names));

    // No template describes it, so no validation reads it.
    writeFileTree(root, { "packages/a/gears/other.ts": "// Edited" });

    expect(hash(list("{}", names))).toBe(before);

    writeFileTree(root, { [edited]: "// Edited" });

    expect(hash(list("{}", names))).not.toBe(before);
  });

  it("splits many files over commands a Windows shell can still take", () => {
    // Digests, as names a compression cannot shorten much.
    const names = Array.from({ length: 201 }, (_name, index) =>
      createHash("sha256")
        .update(String(index))
        .digest("base64url")
        .slice(0, 24),
    );

    writeFileTree(
      root,
      Object.fromEntries(
        names.map((name) => [`packages/a/${name}/a.ts`, name]),
      ),
    );

    const [, ...commands] = readCommands(list("{}", names));

    expect(commands).toHaveLength(2);
    expect(Math.max(...commands.map((command) => command.length))).toBeLessThan(
      8191,
    );
  });
});
