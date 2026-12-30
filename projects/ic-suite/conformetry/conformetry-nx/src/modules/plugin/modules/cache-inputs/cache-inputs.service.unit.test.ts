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
import type { TargetConfiguration } from "@nx/devkit";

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

/** Splits a command as `cmd.exe` and then Node's C runtime do, once sure that neither expands any of it. */
function splitCommand(command: string): string[] {
  expect(command).not.toMatch(/[%!\\]/u);
  expect(command.replaceAll(/"[^"]*"/gu, "")).not.toMatch(/["&<>^|]/u);

  return (command.match(/(?:"[^"]*"|[^\s"])+/gu) ?? []).map((word) =>
    word.replaceAll('"', ""),
  );
}

/** Some tests run shell commands, slow on a busy machine. */
const PROCESSES = { timeout: 30_000 };

describe(CacheInputsService, PROCESSES, () => {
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
      {
        runtime: expect.stringMatching(
          /^node -e "[^"]+" conformetry:[\w-]+$/u,
        ) as string,
      },
    ]);
  });

  it("names no path of this machine, so a shared cache still hits", () => {
    const [, encoded = ""] =
      /from\('([^']+)'/u.exec(readCommands(list())[0] ?? "") ?? [];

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

  it("prints one digest for a template's link to nothing, changing with its name and target", () => {
    const template = path.join(root, "templates/widget");
    const link = (target: string, name: string): string => {
      const file = path.join(template, name);
      symlinkSync(target, file);
      const digest = hash();

      expect(hash()).toBe(digest);

      rmSync(file);

      return digest;
    };
    const digests = [
      hash(),
      link("missing", "link"),
      link("absent", "link"),
      link("missing", "other"),
    ];

    expect(new Set(digests).size).toBe(digests.length);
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

  it("changes with a file while another cannot be read", () => {
    symlinkSync("nowhere", path.join(root, "templates/widget/broken.ts"));

    const before = hash();

    writeFileTree(root, { "templates/widget/settings.json": "// Edited" });

    expect(hash()).not.toBe(before);
  });

  it("reads the same to sh as to cmd.exe", () => {
    writeFileTree(root, { "packages/a/gears/a.ts": "a" });

    const inputs = list("{}", ["gears"]);
    const digests = readCommands(inputs).map((command) => {
      const [program, ...args] = splitCommand(command);

      expect(program).toBe("node");

      return execFileSync(process.execPath, args, {
        cwd: root,
        encoding: "utf8",
      });
    });

    expect(digests).toHaveLength(2);
    expect(digests.join("\n")).toBe(hash(inputs));
  });

  it("splits many files over commands a Windows shell can still take", () => {
    // Digests, as names a compression cannot shorten much.
    const names = Array.from({ length: 601 }, (_name, index) =>
      createHash("sha256").update(String(index)).digest("base64url"),
    );

    writeFileTree(
      root,
      Object.fromEntries(
        names.map((name) => [`packages/a/${name}/a.ts`, name]),
      ),
    );

    const inputs = list("{}", names);
    const [, ...commands] = readCommands(inputs);

    expect(commands.length).toBeGreaterThan(1);
    expect(Math.max(...commands.map((command) => command.length))).toBeLessThan(
      8191,
    );

    for (const name of [names[0], names.at(-1)]) {
      const before = hash(inputs);

      writeFileTree(root, { [`packages/a/${name}/a.ts`]: "// Edited" });

      expect(hash(inputs)).not.toBe(before);
    }
  });

  describe("assertInputsInferred", () => {
    /** Checks a run of a target against a configuration. */
    function checkRun(
      target: TargetConfiguration | undefined,
      file = "app/conformetry.config.ts",
    ): void {
      service.assertInputsInferred({
        configurationPath: path.join(root, file),
        target,
        workspaceRoot: root,
      });
    }

    it.each([
      ["no target", undefined],
      ["a target that caches nothing", {}],
      ["a target told to cache nothing", { cache: false, inputs: ["default"] }],
    ])("lets %s run, against any configuration", (_case, target) => {
      expect(() => {
        checkRun(target);
        checkRun(target, "other.config.ts");
      }).not.toThrow();
    });

    it.each([
      ["alone", []],
      ["among others", ["default", { runtime: "node --version" }]],
    ])(
      "lets a cached target with the inferred inputs run, %s",
      (_case, more) => {
        expect(() => {
          checkRun({ cache: true, inputs: [...list(), ...more] });
        }).not.toThrow();
      },
    );

    it.each([
      ["none", undefined],
      ["its own", ["default", { runtime: "node --version" }]],
      // The file alone, without the templates and instances.
      ["the configuration", ["{workspaceRoot}/app/conformetry.config.ts"]],
    ])("refuses a cached target whose inputs are %s", (_case, inputs) => {
      expect(() => {
        checkRun({ cache: true, ...(inputs === undefined ? {} : { inputs }) });
      }).toThrow(/overrides the `inputs` .* add "\.\.\." .* `cache` to false/u);
    });

    it("refuses a configuration other than the one a cached target was inferred from", () => {
      expect(() => {
        checkRun({ cache: true, inputs: list() }, "other.config.ts");
      }).toThrow(
        "so other.config.ts was not read. Register @conformetry/nx once more",
      );
    });
  });
});
