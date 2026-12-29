import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import { usePackedSandbox } from "@codebase/testing/end-to-end";

import type { CommandResult } from "@codebase/testing/end-to-end";

const WORKSPACE_ROOT = path.resolve(import.meta.dirname, "../../../../..");

const CONFIGURATION = `export default { generators: [
  {
    description: "One template file",
    inputs: { name: { description: "Greeting name", type: "string" } },
    instances: [{ patterns: ["instances/*"] }],
    name: "hello",
    templatePath: "templates/hello",
  },
] };
`;

describe("the packed conformetry command", () => {
  const packed = usePackedSandbox({
    binary: "conformetry",
    packages: [
      "@conformetry/cli",
      "@conformetry/input",
      "@conformetry/interface",
      "@conformetry/core",
      "@conformetry/output",
    ],
    workspaceRoot: WORKSPACE_ROOT,
  });

  /** Writes a `hello` template and one instance of it; returns the project directory. */
  function writeProject(): string {
    const directory = createTemporaryDirectory("conformetry-packed-project");
    const template = path.join(
      directory,
      "templates/hello/{{nameKebabCase}}/{{nameKebabCase}}.md",
    );
    const instance = path.join(directory, "instances/world/world.md");

    fs.mkdirSync(path.dirname(template), { recursive: true });
    fs.mkdirSync(path.dirname(instance), { recursive: true });
    fs.writeFileSync(
      template,
      "# {{namePascalCase}}\n\n## Usage\n\nSay hello to {{nameKebabCase}}.\n",
    );
    fs.writeFileSync(instance, "# World\n\n## Usage\n\nSay hello to world.\n");
    fs.writeFileSync(
      path.join(directory, "conformetry.config.ts"),
      CONFIGURATION,
    );

    return directory;
  }

  /** Runs the installed binary from `directory`, which is outside the sandbox. */
  async function conformetry(
    directory: string,
    args: readonly string[],
    environment: Record<string, string> = {},
  ): Promise<CommandResult> {
    return packed
      .command(path.join(packed.directory, "node_modules/.bin/conformetry"), [
        ...args,
        "--config",
        path.join(directory, "conformetry.config.ts"),
      ])
      .inDirectory(directory)
      .withEnvironment(environment)
      .run();
  }

  it("lists its commands under --help", async () => {
    expect.hasAssertions();

    const result = await packed.command("conformetry", ["--help"]).run();

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("validate");
    expect(result.stdout).toContain("instances");
  });

  it("validates an instance that conforms to its template", async () => {
    expect.hasAssertions();

    const result = await conformetry(writeProject(), ["validate"]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("All checked files conform.");
  });

  it("fails an instance that has drifted from its template", async () => {
    expect.hasAssertions();

    const directory = writeProject();

    fs.rmSync(path.join(directory, "instances/world/world.md"));
    fs.writeFileSync(
      path.join(directory, "instances/world/world.md"),
      "# World\n",
    );

    const result = await conformetry(directory, ["validate"]);

    expect(result.exitCode).toBe(1);
    expect(result.stdout + result.stderr).not.toContain(
      "All checked files conform.",
    );
  });

  it("lists the instances the configuration finds", async () => {
    expect.hasAssertions();

    const result = await conformetry(writeProject(), ["instances", "--json"]);

    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("instances/world");
  });

  it("writes only its result to standard output, however much it logs", async () => {
    expect.hasAssertions();

    const result = await conformetry(writeProject(), ["instances", "--json"], {
      LOG_LEVEL: "debug",
    });

    expect(() => {
      JSON.parse(result.stdout);
    }).not.toThrow();
    expect(result.stderr).not.toBe("");
  });

  it("says nothing was checked where the configuration finds no instance", async () => {
    expect.hasAssertions();

    const directory = writeProject();

    fs.rmSync(path.join(directory, "instances"), { recursive: true });

    const result = await conformetry(directory, ["validate"]);

    expect(result.stdout).toContain(
      "No instances were found, so nothing was checked.",
    );
    expect(result.stdout).not.toContain("conform.");
  });

  it("names the option that sets the Python command when it is missing", async () => {
    expect.hasAssertions();

    const directory = writeProject();

    fs.writeFileSync(
      path.join(directory, "templates/hello/{{nameKebabCase}}/main.py"),
      "import os\n",
    );
    fs.writeFileSync(
      path.join(directory, "instances/world/main.py"),
      "import os\n",
    );

    const working = await conformetry(directory, ["validate"]);

    expect(working.stdout).toContain("All checked files conform.");

    fs.writeFileSync(
      path.join(directory, "conformetry.config.ts"),
      CONFIGURATION.replace(
        "export default {",
        'export default { python: { command: "no-such-python" },',
      ),
    );

    const missing = await conformetry(directory, ["validate"]);

    expect(missing.exitCode).toBe(1);
    expect(missing.stdout).toContain("no-such-python");
    expect(missing.stdout).toContain("python: { command }");

    const lenient = await conformetry(directory, [
      "validate",
      "--threshold",
      "0.1",
    ]);

    expect(lenient.exitCode).toBe(1);
    expect(lenient.stdout).toContain("not wholly checked");
  });

  it("checks Python from an install whose path a shell would expand", async () => {
    expect.hasAssertions();

    const directory = writeProject();
    const install = path.join(
      createTemporaryDirectory("conformetry-packed-install"),
      "a$HOME b",
    );

    fs.cpSync(packed.directory, install, {
      recursive: true,
      verbatimSymlinks: true,
    });
    fs.writeFileSync(
      path.join(directory, "templates/hello/{{nameKebabCase}}/main.py"),
      "import os\n",
    );
    fs.writeFileSync(path.join(directory, "instances/world/main.py"), "");

    const result = await packed
      .command(path.join(install, "node_modules/.bin/conformetry"), [
        "validate",
        "--config",
        path.join(directory, "conformetry.config.ts"),
      ])
      .inDirectory(directory)
      .run();

    expect(result.exitCode).toBe(1);
    expect(result.stdout).toContain('Missing Import "os"');
    expect(result.stdout).not.toContain("Python bridge");
  });

  it("refuses a language filter given no value, and says so when it fits no file", async () => {
    expect.hasAssertions();

    const directory = writeProject();
    const blank = await conformetry(directory, ["validate", "--languages="]);

    expect(blank.exitCode).toBe(1);
    expect(blank.stderr).toContain("--languages must not be empty");

    const none = await conformetry(directory, [
      "validate",
      "--languages",
      "python",
    ]);

    expect(none.stdout).toContain("so nothing was checked.");
    expect(none.stdout).not.toContain("conform.");
  });

  it("types a configuration imported from its interface package", async () => {
    expect.hasAssertions();

    fs.writeFileSync(
      path.join(packed.directory, "consumer.ts"),
      `import type { ConformetryConfiguration } from "@conformetry/interface";\nexport const configuration: ConformetryConfiguration = { generators: [] };\n`,
    );

    const result = await packed
      .command(process.execPath, [
        path.join(WORKSPACE_ROOT, "node_modules/typescript/bin/tsc"),
        "--noEmit",
        "--strict",
        "--module",
        "esnext",
        "--moduleResolution",
        "bundler",
        "consumer.ts",
      ])
      .run();

    expect(result.stdout).toBe("");
    expect(result.exitCode).toBe(0);
  });
});
