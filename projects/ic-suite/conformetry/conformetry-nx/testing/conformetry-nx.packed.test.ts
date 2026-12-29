import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { beforeAll, describe, expect, it } from "vitest";

import { writeFileTree } from "@codebase/testing";
import {
  findUndeclaredImports,
  installedVersion,
  readTaskOutput,
  usePackedRegistry,
} from "@codebase/testing/end-to-end";

import type {
  CommandResult,
  ConsumerWorkspace,
} from "@codebase/testing/end-to-end";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

const CONFIGURATION = `export default { generators: [
  {
    description: "One template file",
    inputs: { name: { description: "Greeting name", type: "string" } },
    instances: [{ patterns: ["instances/*"], tags: ["kind:docs"] }],
    name: "hello",
    templatePath: "templates/hello",
  },
] };
`;

describe("the conformetry plugin installed from a registry", () => {
  const registry = usePackedRegistry({
    localScopes: ["@conformetry"],
    packages: [
      "@conformetry/input",
      "@conformetry/interface",
      "@conformetry/core",
      "@conformetry/nx",
      "@conformetry/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });
  let workspace: ConsumerWorkspace;

  /** Resolves a path inside the consumer workspace. */
  const inWorkspace = (...segments: string[]): string =>
    path.join(workspace.directory, ...segments);

  /** Runs an `nx` command with the daemon off and room for a cold start. */
  async function nx(
    args: readonly string[],
    consumer = workspace,
    daemon = "false",
  ): Promise<CommandResult> {
    return consumer
      .command("nx", [...args])
      .withEnvironment({ NX_DAEMON: daemon })
      .withTimeout(240_000)
      .run();
  }

  /** Writes the `hello` template, the `docs` project, and the plugin's registration. */
  function writeWorkspace(): void {
    const template = inWorkspace(
      "templates/hello/{{nameKebabCase}}/{{nameKebabCase}}.md",
    );

    fs.mkdirSync(path.dirname(template), { recursive: true });
    fs.mkdirSync(inWorkspace("packages/docs"), { recursive: true });
    fs.writeFileSync(
      template,
      "# {{namePascalCase}}\n\n## Usage\n\nSay hello to {{nameKebabCase}}.\n",
    );
    fs.writeFileSync(
      inWorkspace("packages/docs/project.json"),
      JSON.stringify({
        name: "docs",
        projectType: "library",
        tags: ["kind:docs"],
      }),
    );
    fs.writeFileSync(inWorkspace("conformetry.config.ts"), CONFIGURATION);
    fs.writeFileSync(
      inWorkspace("nx.json"),
      JSON.stringify({
        plugins: [
          {
            options: { configurationPath: "conformetry.config.ts" },
            plugin: "@conformetry/nx",
          },
        ],
        sync: { globalGenerators: ["@conformetry/nx:sync"] },
      }),
    );
  }

  /** Creates an empty workspace with the plugin installed. */
  async function createWorkspace(): Promise<ConsumerWorkspace> {
    return registry.runner.createWorkspace({
      dependencies: {
        nx: installedVersion(WORKSPACE_ROOT, "nx"),
        typescript: installedVersion(WORKSPACE_ROOT, "typescript"),
      },
      packages: ["@conformetry/nx"],
    });
  }

  /**
   * Sets up a workspace unlike this repository, whose `nx.json` has comments,
   * with a template and the given files, and emits its generators.
   */
  async function createCommentedWorkspace(
    files: Record<string, string>,
    group: object,
  ): Promise<ConsumerWorkspace> {
    const consumer = await createWorkspace();
    const manifest = JSON.parse(
      fs.readFileSync(path.join(consumer.directory, "package.json"), "utf8"),
    ) as object;

    writeFileTree(consumer.directory, {
      "conformetry.config.json": JSON.stringify({
        generators: [
          {
            inputs: { name: { type: "string" } },
            instances: [group],
            name: "hello",
            templatePath: "templates/hello",
          },
        ],
      }),
      "nx.json": `{
  // The path is relative to the workspace root.
  "plugins": [
    {
      "options": { "configurationPath": "conformetry.config.json" },
      "plugin": "@conformetry/nx",
    },
  ],
}
`,
      "package.json": JSON.stringify({
        ...manifest,
        name: "whole",
        workspaces: ["packages/*"],
      }),
      "templates/hello/{{nameKebabCase}}/{{nameKebabCase}}.md":
        "# {{namePascalCase}}\n\n## Usage\n",
      ...files,
    });

    const bootstrap = await consumer
      .command("conformetry-nx-bootstrap-generators")
      .run();

    expect(bootstrap.exitCode).toBe(0);

    return consumer;
  }

  beforeAll(async () => {
    workspace = await createWorkspace();
    writeWorkspace();
  });

  it("emits the generator plugin, then generates and validates an instance", async () => {
    expect.hasAssertions();

    const bootstrap = await workspace
      .command("conformetry-nx-bootstrap-generators")
      .run();

    expect(bootstrap.exitCode).toBe(0);
    expect(
      fs.existsSync(inWorkspace(".conformetry/nx-generators/generators.json")),
    ).toBe(true);

    const clean = await nx(["sync:check"]);

    expect(clean.exitCode).toBe(0);

    const generated = await nx([
      "generate",
      "conformetry:hello",
      "--name=world",
      "--project=docs",
    ]);

    expect(generated.exitCode).toBe(0);
    expect(
      fs.readFileSync(
        inWorkspace("packages/docs/instances/world/world.md"),
        "utf8",
      ),
    ).toContain("Say hello to world.");

    const validated = await nx(["run", "docs:conformetry-validate"]);

    expect(validated.exitCode).toBe(0);
    expect(readTaskOutput(validated.stdout)).toBe("All checked files conform.");
    expect(validated.stderr).toContain("Validated conformetry instances");
  }, 900_000);

  it("fails the validation of an instance that drifted from its template", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      inWorkspace("packages/docs/instances/world/world.md"),
      "# World\n",
    );

    const result = await nx(["run", "docs:conformetry-validate"]);

    expect(result.exitCode).not.toBe(0);
    expect(result.stdout).toContain('Missing markdown heading: "Usage"');
  });

  it("reports the emitted plugin as stale once the configuration changes", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      inWorkspace("conformetry.config.ts"),
      CONFIGURATION.replace("hello", "salute"),
    );

    const stale = await nx(["sync:check"]);

    expect(stale.exitCode).not.toBe(0);
    expect(stale.stdout + stale.stderr).toContain("out of sync");
  });

  // An npm or Yarn workspace, where nothing but a `package.json` declares a project.
  it("validates and generates into projects by their package.json name", async () => {
    expect.hasAssertions();

    const consumer = await createCommentedWorkspace(
      {
        "packages/docs/instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "packages/docs/package.json": JSON.stringify({
          name: "@acme/docs",
          nx: { tags: ["kind:docs"] },
        }),
        "packages/tagged/instances/gears/gears.md": "# Gears\n",
        "packages/tagged/package.json": JSON.stringify({ name: "tagged" }),
        "packages/tagged/project.json":
          '{\n  // Merged with the package.json.\n  "tags": ["kind:docs"],\n}\n',
      },
      { patterns: ["instances/*"], tags: ["kind:docs"] },
    );
    const conforming = await nx(
      ["run", "@acme/docs:conformetry-validate"],
      consumer,
    );

    expect(conforming.stdout).toContain("All checked files conform.");
    expect(conforming.exitCode).toBe(0);

    const drifted = await nx(["run", "tagged:conformetry-validate"], consumer);

    expect(drifted.stdout).toContain('Missing markdown heading: "Usage"');
    expect(drifted.exitCode).not.toBe(0);

    const generated = await nx(
      ["generate", "conformetry:hello", "--name=sun", "--project=@acme/docs"],
      consumer,
    );

    expect(generated.exitCode).toBe(0);
    expect(
      fs.existsSync(
        path.join(consumer.directory, "packages/docs/instances/sun/sun.md"),
      ),
    ).toBe(true);
  }, 900_000);

  it("validates a project at the workspace root for its own files alone", async () => {
    expect.hasAssertions();

    const consumer = await createCommentedWorkspace(
      {
        "instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "packages/docs/instances/gears/gears.md": "# Gears\n",
        "packages/docs/package.json": JSON.stringify({ name: "docs" }),
        "project.json": "{\n  // Named after the package.json.\n}\n",
      },
      { patterns: ["**/instances/*"] },
    );
    const root = await nx(["run", "whole:conformetry-validate"], consumer);

    expect(root.stdout).toContain("All checked files conform.");
    expect(root.exitCode).toBe(0);

    const nested = await nx(["run", "docs:conformetry-validate"], consumer);

    expect(nested.stdout).toContain('Missing markdown heading: "Usage"');
    expect(nested.exitCode).not.toBe(0);
  }, 900_000);

  it.each(["false", "true"])(
    "reads an edited configuration again, and what it imports, with NX_DAEMON=%s",
    async (daemon) => {
      expect.hasAssertions();

      const consumer = await createCommentedWorkspace(
        {
          "conformetry.config.ts":
            'import { groups } from "./gen/list";\nexport default { generators: [{ inputs: { name: { type: "string" } }, instances: groups, name: "hello", templatePath: "templates/hello" }] };\n',
          "gen/list.ts":
            'export const groups = [{ patterns: ["**/instances/*"], threshold: 0.1 }];\n',
          "nx.json": JSON.stringify({
            plugins: [
              {
                options: { configurationPath: "conformetry.config.ts" },
                plugin: "@conformetry/nx",
              },
            ],
          }),
          "packages/docs/instances/gears/gears.md": "# Gears\n",
          "packages/docs/package.json": JSON.stringify({ name: "docs" }),
        },
        { patterns: [] },
      );
      const run = async (...args: string[]): Promise<CommandResult> =>
        nx(args, consumer, daemon);
      const validate = ["run", "docs:conformetry-validate"];

      try {
        const passed = await run(...validate);

        expect(passed.stdout + passed.stderr).toContain("meets threshold");
        expect(passed.exitCode).toBe(0);

        const repeated = await run(...validate);

        expect(repeated.stdout).toContain("cache");

        writeFileTree(consumer.directory, {
          "gen/list.ts":
            'export const groups = [{ patterns: ["**/instances/*"], threshold: 1 }];\n',
        });

        const failed = await run(...validate);

        expect(failed.stdout).toContain('Missing markdown heading: "Usage"');
        expect(failed.exitCode).not.toBe(0);

        writeFileTree(consumer.directory, {
          "conformetry.config.ts": "export default { generators: [] };\n",
        });

        const shown = await run("show", "project", "docs", "--json");

        expect(shown.stdout).toContain('"docs"');
        expect(shown.stdout).not.toContain("conformetry-validate");
      } finally {
        await run("daemon", "--stop");
      }
    },
    900_000,
  );

  it("refuses an emitted plugin edited since a cached pass", async () => {
    expect.hasAssertions();

    const consumer = await createCommentedWorkspace(
      {
        ".gitignore": ".conformetry\n",
        "packages/docs/instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "packages/docs/package.json": JSON.stringify({ name: "docs" }),
      },
      { patterns: ["**/instances/*"] },
    );
    const validate = ["run", "docs:conformetry-validate"];
    const passed = await nx(validate, consumer);

    expect(passed.stdout + passed.stderr).toContain("files conform.");
    expect(passed.exitCode).toBe(0);

    writeFileTree(consumer.directory, {
      ".conformetry/nx-generators/generators.json": "{}",
    });

    const stale = await nx(validate, consumer);

    expect(stale.exitCode).not.toBe(0);
    expect(stale.stdout + stale.stderr).toContain("is out of date with");
    expect(stale.stdout).not.toContain("Rejected a stale");
    expect(stale.stderr).toContain("Rejected a stale");
  }, 900_000);

  it.each(["false", "true"])(
    "checks an edited instance again, whatever Nx hashes, with NX_DAEMON=%s",
    async (daemon) => {
      expect.hasAssertions();

      const conforming = "# Fix\n\n## Usage\n";
      const instances = {
        // Inside a project that only another plugin of Nx declares.
        "elsewhere-declared":
          "packages/elsewhere-declared/inner/instances/fix/fix.md",
        "git-ignored": "packages/git-ignored/instances/fix/fix.md",
        // A link to a file no project holds.
        linked: "packages/linked/instances/fix/fix.md",
        "not-an-input": "packages/not-an-input/instances/fix/fix.md",
        "nx-ignored": "packages/nx-ignored/fixtures/f/instances/fix/fix.md",
      };
      const names = Object.keys(instances);
      const consumer = await createCommentedWorkspace(
        {
          ...Object.fromEntries(
            Object.values(instances).map((file) => [file, conforming]),
          ),
          ...Object.fromEntries(
            names.map((name) => [
              `packages/${name}/package.json`,
              JSON.stringify({ name }),
            ]),
          ),
          ".gitignore": "packages/git-ignored/instances\nnode_modules\n.nx\n",
          ".nxignore": "packages/nx-ignored/fixtures\n",
          "nx.json": JSON.stringify({
            namedInputs: {
              default: ["{projectRoot}/**/*", "!{projectRoot}/instances/**"],
            },
            plugins: [
              {
                options: { configurationPath: "conformetry.config.json" },
                plugin: "@conformetry/nx",
              },
              "./tools/marked-projects.js",
            ],
          }),
          "packages/elsewhere-declared/inner/marked.json": "{}",
          "packages/nx-ignored/fixtures/f/package.json": '{"name":"f"}',
          "tools/marked-projects.js": `const path = require("node:path");
module.exports.createNodesV2 = ["**/marked.json", (files) => files.map((file) => {
  const root = path.posix.dirname(file);
  return [file, { projects: { [root]: { name: "inner", root } } }];
})];
`,
        },
        { patterns: ["packages/**/instances/*"] },
      );

      const link = path.join(consumer.directory, instances.linked);

      fs.renameSync(link, path.join(consumer.directory, "templates/linked.md"));
      fs.symlinkSync("../../../../templates/linked.md", link);
      execFileSync("git", ["init", "--quiet", consumer.directory]);

      const validate = async (): Promise<CommandResult> =>
        nx(
          ["run-many", "--target=conformetry-validate", "--outputStyle=static"],
          consumer,
          daemon,
        );

      try {
        const passed = await validate();

        expect(passed.stdout + passed.stderr).toContain(
          "target conformetry-validate for 5 projects",
        );
        expect(passed.exitCode).toBe(0);

        const repeated = await validate();

        expect(repeated.stdout).toContain("for 5 out of 5 tasks");

        for (const [name, file] of Object.entries(instances)) {
          writeFileTree(consumer.directory, { [file]: "# Fix\n" });

          const failed = await validate();

          expect(failed.stdout).toContain('Missing markdown heading: "Usage"');
          expect(failed.stdout + failed.stderr).toContain(
            `- ${name}:conformetry-validate`,
          );
          expect(failed.exitCode).not.toBe(0);

          writeFileTree(consumer.directory, { [file]: conforming });
        }

        const restored = await validate();

        expect(restored.stdout).toContain("for 5 out of 5 tasks");

        writeFileTree(consumer.directory, {
          "packages/git-ignored/instances/new/new.md": "# New\n",
        });
        // The daemon watches no ignored file, so it learns of a new one here.
        await nx(["reset", "--only-daemon"], consumer, daemon);

        const added = await validate();

        expect(added.stdout).toContain('Missing markdown heading: "Usage"');
        expect(added.exitCode).not.toBe(0);
      } finally {
        await nx(["daemon", "--stop"], consumer, daemon);
      }
    },
    900_000,
  );

  it("refuses a blank threshold, and reads the one it is given", async () => {
    expect.hasAssertions();

    const consumer = await createCommentedWorkspace(
      {
        "packages/docs/instances/gears/gears.md": "# Gears\n",
        "packages/docs/package.json": JSON.stringify({ name: "docs" }),
      },
      { patterns: ["**/instances/*"] },
    );
    const validate = async (threshold: string): Promise<CommandResult> =>
      nx(
        ["run", "docs:conformetry-validate", `--threshold=${threshold}`],
        consumer,
      );

    for (const [threshold, refusal] of [
      ["", "must not be empty"],
      ["lots", "between 0 and 1"],
      ["1.5", "between 0 and 1"],
    ] as const) {
      const refused = await validate(threshold);

      expect(refused.stdout + refused.stderr).toContain(refusal);
      expect(refused.stdout).not.toContain("meets threshold");
      expect(refused.exitCode).not.toBe(0);
    }

    const lenient = await validate("0.1");

    expect(lenient.stdout).toContain("meets threshold 10.0%");
    expect(lenient.exitCode).toBe(0);

    const strict = await validate("0.9");

    expect(strict.stdout).toContain('Missing markdown heading: "Usage"');
    expect(strict.exitCode).not.toBe(0);
  }, 900_000);

  it("refuses an option it does not have, such as a configuration of its own", async () => {
    expect.hasAssertions();

    const consumer = await createCommentedWorkspace(
      {
        "packages/docs/instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "packages/docs/package.json": JSON.stringify({ name: "docs" }),
        "packages/docs/project.json": JSON.stringify({
          targets: {
            "conformetry-validate": {
              options: { configuration: "conformetry.config.json" },
            },
          },
        }),
      },
      { patterns: ["**/instances/*"] },
    );
    const refused = await nx(["run", "docs:conformetry-validate"], consumer);

    expect(refused.stdout + refused.stderr).toContain(
      "'configuration' is not found in schema",
    );
    expect(refused.exitCode).not.toBe(0);
  }, 900_000);

  it("validates each target against the configuration of its own registration", async () => {
    expect.hasAssertions();

    const second = (threshold: number): string =>
      JSON.stringify({
        generators: [
          {
            inputs: { name: { type: "string" } },
            instances: [{ patterns: ["**/others/*"], threshold }],
            name: "other",
            templatePath: "templates/hello",
          },
        ],
      });
    const consumer = await createCommentedWorkspace(
      {
        "nx.json": JSON.stringify({
          plugins: ["conformetry", "second"].map((name) => ({
            options: {
              configurationPath: `${name}.config.json`,
              validateTargetName: `${name}-validate`,
            },
            plugin: "@conformetry/nx",
          })),
        }),
        "packages/docs/instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "packages/docs/others/wheels/wheels.md": "# Wheels\n",
        "packages/docs/package.json": JSON.stringify({ name: "docs" }),
        "second.config.json": second(0.1),
      },
      { patterns: ["**/instances/*"] },
    );
    const first = await nx(["run", "docs:conformetry-validate"], consumer);

    expect(first.stdout).toContain("All checked files conform.");
    expect(first.exitCode).toBe(0);

    const lenient = await nx(["run", "docs:second-validate"], consumer);

    expect(lenient.stdout).toContain("packages/docs/others/wheels");
    expect(lenient.exitCode).toBe(0);

    writeFileTree(consumer.directory, { "second.config.json": second(1) });
    const drifted = await nx(["run", "docs:second-validate"], consumer);

    expect(drifted.stdout).toContain('Missing markdown heading: "Usage"');
    expect(drifted.exitCode).not.toBe(0);

    // Its file would be no input of the target, so a cached pass would outlive it.
    const other = await nx(
      [
        "run",
        "docs:conformetry-validate",
        "--configurationPath=second.config.json",
      ],
      consumer,
    );

    expect(other.stdout + other.stderr).toContain(
      "Register @conformetry/nx once more",
    );
    expect(other.exitCode).not.toBe(0);

    writeFileTree(consumer.directory, {
      "packages/docs/project.json": JSON.stringify({
        targets: {
          "conformetry-validate": {
            options: { configurationPath: "second.config.json" },
          },
        },
      }),
    });
    const swapped = await nx(["run", "docs:conformetry-validate"], consumer);

    expect(swapped.stdout + swapped.stderr).toContain(
      "Register @conformetry/nx once more",
    );
    expect(swapped.exitCode).not.toBe(0);
  }, 900_000);

  it("refuses a cached target without the inputs it infers, and keeps no pass over a changed template", async () => {
    expect.hasAssertions();

    const register = (inputs: string[]): string =>
      JSON.stringify({
        plugins: [
          {
            options: { configurationPath: "conformetry.config.json" },
            plugin: "@conformetry/nx",
          },
        ],
        targetDefaults: { "conformetry-validate": { inputs } },
      });
    const writeByHand = (cache: object): string =>
      JSON.stringify({
        targets: {
          "by-hand": { executor: "@conformetry/nx:validate", ...cache },
        },
      });
    const template = "templates/hello/{{nameKebabCase}}/{{nameKebabCase}}.md";
    const conforming = "# {{namePascalCase}}\n\n## Usage\n";
    const consumer = await createCommentedWorkspace(
      {
        "nx.json": register(["default"]),
        "packages/docs/instances/gears/gears.md": "# Gears\n\n## Usage\n",
        "packages/docs/package.json": JSON.stringify({ name: "docs" }),
        "packages/docs/project.json": writeByHand({ cache: true }),
      },
      { patterns: ["**/instances/*"] },
    );
    const run = async (target: string): Promise<CommandResult> =>
      nx(["run", `docs:${target}`], consumer);

    for (const target of ["conformetry-validate", "by-hand"]) {
      const refused = await run(target);

      expect(refused.stdout + refused.stderr).toContain('add "..." to them');
      expect(refused.exitCode).not.toBe(0);
    }

    // The two ways out which that refusal names.
    writeFileTree(consumer.directory, {
      "nx.json": register(["...", "{workspaceRoot}/extra.txt"]),
      "packages/docs/project.json": writeByHand({}),
    });

    for (const target of ["conformetry-validate", "by-hand"]) {
      writeFileTree(consumer.directory, { [template]: conforming });
      const passed = await run(target);

      expect(passed.stdout).toContain("All checked files conform.");
      expect(passed.exitCode).toBe(0);

      const repeated = await run(target);

      expect(repeated.exitCode).toBe(0);
      expect(repeated.stdout.includes("from the cache")).toBe(
        target === "conformetry-validate",
      );

      writeFileTree(consumer.directory, {
        [template]: `${conforming}\n## License\n`,
      });
      const drifted = await run(target);

      expect(drifted.stdout).toContain('Missing markdown heading: "License"');
      expect(drifted.exitCode).not.toBe(0);
    }
  }, 900_000);

  it.each(["false", "true"])(
    "names the instances of the projects its registration excludes, and gives the root no target for them, with NX_DAEMON=%s",
    async (daemon) => {
      expect.hasAssertions();

      const consumer = await createCommentedWorkspace(
        {
          "nx.json": JSON.stringify({
            plugins: [
              {
                exclude: ["packages/**"],
                options: { configurationPath: "conformetry.config.json" },
                plugin: "@conformetry/nx",
              },
            ],
          }),
          "project.json": "{}",
        },
        { patterns: ["**/instances/*"] },
      );

      try {
        for (const name of ["b", "c"]) {
          writeFileTree(consumer.directory, {
            [`packages/${name}/instances/gears/gears.md`]: "# Gears\n",
            [`packages/${name}/package.json`]: JSON.stringify({ name }),
          });

          const shown = await nx(
            ["show", "project", "whole", "--json"],
            consumer,
            daemon,
          );

          expect(shown.stdout).toContain('"whole"');
          expect(shown.stdout).not.toContain("conformetry-validate");

          // The daemon keeps what a plugin says to itself.
          const said = `${shown.stdout}${shown.stderr}`;

          expect(said.includes(`packages/${name}/instances/gears`)).toBe(
            daemon === "false",
          );
        }
      } finally {
        await nx(["daemon", "--stop"], consumer, daemon);
      }
    },
    900_000,
  );

  it("declares every package its published code imports", () => {
    // pnpm links only the plugin at the root; its packages sit in its store.
    const packages = fs.globSync(
      "node_modules/.pnpm/@conformetry+*/node_modules/@conformetry/*",
      { cwd: workspace.directory },
    );
    const undeclared = packages.flatMap((directory) =>
      findUndeclaredImports(path.join(workspace.directory, directory)),
    );

    expect(packages).not.toStrictEqual([]);
    expect(undeclared).toStrictEqual([]);
  });
});
