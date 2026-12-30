import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, describe, expect, it } from "vitest";

import { createTemporaryDirectory } from "@codebase/testing";
import {
  listExampleNames,
  runSourceCommand,
} from "@codebase/testing/end-to-end";

/** This package's root, and the workspace root every command runs from. */
const packageDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const workspaceRoot = path.resolve(packageDirectory, "..", "..", "..", "..");
const examplesDirectory = path.join(packageDirectory, "examples");

/** The command-line host the guides run, and its tsconfig. */
const CONFORMETRY_ENTRY =
  "projects/ic-suite/conformetry/conformetry-cli/src/conformetry-cli.main.ts";
const CONFORMETRY_TSCONFIG =
  "projects/ic-suite/conformetry/conformetry-cli/configuration/tsconfig.json";

/** The environment every documented command needs, and nothing more. */
const COMMAND_ENVIRONMENT = {
  SWC_NODE_PROJECT: CONFORMETRY_TSCONFIG,
};

/** What one example's documented commands are supposed to do. */
interface ExampleExpectation {
  /** Text the run must not print, for an example whose point is an absence. */
  readonly absent?: string[];
  /** Exit code of the run — non-zero wherever the drift is deliberate. */
  readonly exitCode: number;
  /** Text the run must print, quoted from the example's own guide. */
  readonly present: string[];
}

/** Promised outcome per example; a new example needs one. */
const EXPECTATIONS: Record<string, ExampleExpectation> = {
  "attribution/ambiguous-attribution": {
    exitCode: 1,
    present: [
      "instances/guide 2/2 files 100%",
      "instances/guide 1/2 files 50%",
      "instances/atlas 1/2 files 50%",
      "Ambiguous instance: matches digest, overview equally well",
    ],
  },
  "attribution/two-directions": {
    exitCode: 0,
    present: [
      "card 2/2 files 100%",
      "panel 2/2 files 100%",
      "panel 1/2 files 50%",
    ],
  },
  "contracts/failure-modes": {
    exitCode: 1,
    present: ["All checked files conform.", "Could not infer {{owner}}"],
  },
  "contracts/hooks": {
    exitCode: 0,
    present: ["Receipt written:", "hooks/mars/mars.txt", "receipts/mars.log"],
  },
  "generation/case-variants": {
    exitCode: 0,
    present: ["All checked files conform."],
  },
  "generation/hello-template": {
    exitCode: 0,
    present: ["All checked files conform."],
  },
  "hosts/embedding": {
    exitCode: 0,
    present: ["Generated 1 file(s) into", "All checked files conform."],
  },
  "hosts/nx-host": {
    // A run that found no instance checked nothing, so it is no pass.
    absent: ["All checked files conform."],
    exitCode: 0,
    present: [
      "No instances were found.",
      "No instances were found, so nothing was checked.",
      "No instances belong to nx-module, so nothing was checked.",
      // Both name the host that can locate what this one cannot.
      "locates instances by project tag, which this host cannot resolve",
    ],
  },
  "validation/drift-catalogue": {
    exitCode: 1,
    present: [
      "5 below threshold",
      "Missing file:",
      "Missing directory:",
      "Missing comment // 🎯 Service",
      "Missing FirstStatement",
      'Missing ClassDeclaration "RenamedClassService"',
    ],
  },
  "validation/language-validators": {
    exitCode: 0,
    present: ["All checked files conform."],
  },
  "validation/scoring-thresholds": {
    exitCode: 0,
    present: [
      "meets threshold 75.0%",
      "0 below threshold",
      'Missing markdown heading: "Contents"',
    ],
  },
  "validation/structural-not-textual": {
    // The reformatted instance is the point: it must not appear as a finding.
    absent: ["reformatted.service.ts"],
    exitCode: 1,
    present: [
      "1 below threshold",
      "dropped-export.service.ts",
      "Missing comment /** Title the report carries when nobody sets one. */",
    ],
  },
};

/** Examples whose instance must match generated output exactly. */
const ROUND_TRIPS = [
  {
    directory: "generation/hello-template",
    generator: "hello",
    inputs: ["--name", "world"],
    instance: "world",
  },
  {
    directory: "generation/case-variants",
    generator: "case-variants",
    inputs: [
      "--name",
      "search bar",
      "--nameCamelCase",
      "spelledOutByHand",
      "--owner",
      "platform",
    ],
    instance: "search-bar",
  },
];

/** Guides indexing the examples, which must name each one. */
const guides = ["README.md", "AGENTS.md"].map((name) => ({
  contents: fs.readFileSync(path.join(packageDirectory, name), "utf8"),
  name,
}));

/** Every example directory this package ships, read rather than listed. */
const exampleDirectories = listExampleNames(examplesDirectory).flatMap(
  (group) =>
    listExampleNames(path.join(examplesDirectory, group)).map(
      (name) => `${group}/${name}`,
    ),
);

/** As much of `project.json` as this suite reads, and no more. */
interface ProjectManifest {
  readonly targets: Record<
    string,
    {
      readonly options?: {
        readonly command?: string;
        readonly commands?: string[];
      };
    }
  >;
}

/** The project's targets, which is where the documented commands live. */
const projectManifest = JSON.parse(
  fs.readFileSync(path.join(packageDirectory, "project.json"), "utf8"),
) as ProjectManifest;

/** The shell commands one example's Nx target runs, in order. */
const readTargetCommands = (target: string): string[] => {
  const options = projectManifest.targets[target]?.options;

  if (options?.command !== undefined) {
    return [options.command];
  }

  return options?.commands ?? [];
};

/** Allowed characters for documented CLI arguments in `project.json`. */
const SAFE_ARGUMENT_TOKEN = /^[A-Za-z0-9._/@:-]+$/u;

/** Splits a documented `node` command into validated arguments. */
const parseNodeArguments = (command: string): string[] => {
  const [executable, ...argumentsList] = command.trim().split(/\s+/u);

  if (executable !== "node") {
    throw new Error(`Expected a node command, got: ${command}`);
  }

  for (const argument of argumentsList) {
    if (!SAFE_ARGUMENT_TOKEN.test(argument)) {
      throw new Error(`Unexpected token in documented command: ${argument}`);
    }
  }

  return argumentsList;
};

/** One run of an example's documented commands, stopped at the first failure. */
const runExample = (target: string): { exitCode: number; output: string } => {
  const commands = readTargetCommands(target);
  let output = "";

  for (const command of commands) {
    const result = spawnSync(process.execPath, parseNodeArguments(command), {
      cwd: workspaceRoot,
      encoding: "utf8",
      env: { ...process.env, ...COMMAND_ENVIRONMENT },
    });

    output += `${result.stdout}\n${result.stderr}`;

    if (result.status !== 0) {
      return { exitCode: result.status ?? 1, output };
    }
  }

  return { exitCode: 0, output };
};

/** Every file under one directory, as paths relative to it. */
const readFileTree = (directory: string): Record<string, string> => {
  const entries = fs.readdirSync(directory, {
    recursive: true,
    withFileTypes: true,
  });

  return Object.fromEntries(
    entries
      .filter((entry) => entry.isFile())
      .map((entry) => {
        const absolutePath = path.join(entry.parentPath, entry.name);

        return [
          path.relative(directory, absolutePath),
          fs.readFileSync(absolutePath, "utf8"),
        ];
      }),
  );
};

/** One run of the hooks example's generator against an output directory. */
const runHooksExample = async (
  name: string,
  outputDirectory: string,
): Promise<{ exitCode: number; output: string }> => {
  const result = await runSourceCommand({
    args: [
      "generate",
      "--template",
      "receipt",
      "--name",
      name,
      "--directory",
      outputDirectory,
      "--config",
      "projects/ic-suite/conformetry/conformetry-examples/examples/contracts/hooks/conformetry.config.ts",
    ],
    directory: workspaceRoot,
    entry: CONFORMETRY_ENTRY,
    tsconfig: CONFORMETRY_TSCONFIG,
  });

  return {
    exitCode: result.exitCode,
    output: `${result.stdout}\n${result.stderr}`,
  };
};

describe("the examples this package ships", () => {
  it("expects an outcome from every example directory", () => {
    expect(Object.keys(EXPECTATIONS).toSorted()).toStrictEqual(
      exampleDirectories,
    );
  });

  describe.each(exampleDirectories)("%s", (directory) => {
    const targetName = path.posix.basename(directory);

    it("carries a guide and a configuration of its own", () => {
      expect(
        fs.existsSync(path.join(examplesDirectory, directory, "README.md")),
      ).toBe(true);
      expect(
        fs.existsSync(
          path.join(examplesDirectory, directory, "conformetry.config.ts"),
        ),
      ).toBe(true);
    });

    it("is runnable as a target of the same name", () => {
      expect(readTargetCommands(targetName).length).toBeGreaterThan(0);
    });

    it.each(guides)("is indexed by $name", ({ contents }) => {
      expect(contents).toContain(`examples/${directory}/README.md`);
    });

    it("behaves the way its guide says", () => {
      const expectation = EXPECTATIONS[directory];

      expect(expectation).toBeDefined();

      const { exitCode, output } = runExample(targetName);

      for (const text of expectation?.present ?? []) {
        expect(output).toContain(text);
      }

      for (const text of expectation?.absent ?? []) {
        expect(output).not.toContain(text);
      }

      expect(exitCode).toBe(expectation?.exitCode);
    });
  });

  describe("the instances a reader is told to copy", () => {
    it.each(ROUND_TRIPS)(
      "$directory generates its committed instance byte for byte",
      async ({ directory, generator, inputs, instance }) => {
        const outputDirectory = createTemporaryDirectory(
          `examples-${path.posix.basename(directory)}`,
        );
        const result = await runSourceCommand({
          args: [
            "generate",
            "--template",
            generator,
            "--config",
            `projects/ic-suite/conformetry/conformetry-examples/examples/${directory}/conformetry.config.ts`,
            "--directory",
            outputDirectory,
            ...inputs,
          ],
          directory: workspaceRoot,
          entry: CONFORMETRY_ENTRY,
          tsconfig: CONFORMETRY_TSCONFIG,
        });

        expect(`${result.stdout}\n${result.stderr}`).toContain(outputDirectory);
        expect(result.exitCode).toBe(0);
        expect(
          readFileTree(path.join(outputDirectory, instance)),
        ).toStrictEqual(
          readFileTree(
            path.join(examplesDirectory, directory, "instances", instance),
          ),
        );
      },
    );
  });

  describe("the hooks example", () => {
    // Inside the workspace's ignored temporary directory, not the system's: the
    // loader hook that transforms the configuration cannot resolve modules from
    // outside the workspace, which passes on macOS and fails on Linux runners.
    const runDirectory = path.join(
      workspaceRoot,
      "tmp",
      "conformetry-examples",
      "hooks-test",
    );
    // Beside the configuration, not the output: the hook builds this path from
    // `configurationDirectoryPath`, so the file landing here is what proves the
    // directory the command derived is the one that holds the configuration.
    const receiptsDirectory = path.join(
      examplesDirectory,
      "contracts",
      "hooks",
      "receipts",
    );

    afterEach(() => {
      fs.rmSync(runDirectory, { force: true, recursive: true });
      fs.rmSync(receiptsDirectory, { force: true, recursive: true });
    });

    it("writes its receipt beside the configuration, through the filesystem adapter", async () => {
      const { exitCode, output } = await runHooksExample("mars", runDirectory);

      expect(output).toContain("Receipt written:");
      expect(exitCode).toBe(0);
      // Only the rendered file: a receipt written beside the output, wherever
      // in it, would show up here as an extra entry.
      expect(readFileTree(runDirectory)).toStrictEqual({
        [path.join("mars", "mars.txt")]: "Receipt for mars.\n",
      });
      expect(
        fs.readFileSync(path.join(receiptsDirectory, "mars.log"), "utf8"),
      ).toContain("mars.txt");
    });

    it("lists the receipt among the files the run produced", async () => {
      const { output } = await runHooksExample("mars", runDirectory);

      // The command prints each listed path on its own line, indented two
      // spaces; the hook's own "Receipt written:" line must not satisfy this.
      expect(output).toContain(
        `\n  ${path.join(receiptsDirectory, "mars.log")}\n`,
      );
    });

    it("writes nothing when its preGenerate hook refuses the input", async () => {
      const { exitCode, output } = await runHooksExample(
        "Not Kebab",
        runDirectory,
      );

      expect(output).toContain('Refused "Not Kebab"');
      expect(exitCode).not.toBe(0);
      expect(fs.existsSync(runDirectory)).toBe(false);
    });
  });
});
