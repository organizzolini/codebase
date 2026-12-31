import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  ConfigurationFileNotFoundError,
  UnknownConfigurationFileTypeError,
} from "@codometer/interface";
import { beforeAll, describe, expect, it } from "vitest";

import {
  createTemporaryDirectory,
  useWorkingDirectory,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ConfigurationLoaderService } from "./configuration-loader.service";

/** Writes a configuration file of the given name into a fresh temp directory. */
async function writeConfigurationFile(
  fileName: string,
  contents: string,
): Promise<string> {
  const directory = createTemporaryDirectory("loader");
  const configurationPath = path.join(directory, fileName);

  await writeFile(configurationPath, contents, "utf8");

  return configurationPath;
}

describe(ConfigurationLoaderService, () => {
  let service: ConfigurationLoaderService;

  beforeAll(async () => {
    const { instance } = await buildTestingModule(ConfigurationLoaderService);

    service = instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ConfigurationLoaderService);

    expect(instance).toBeInstanceOf(ConfigurationLoaderService);
  });

  it("loads a JSON configuration file", async () => {
    const configurationPath = await writeConfigurationFile(
      "codometer.config.json",
      JSON.stringify({ defaultInput: "codebase" }),
    );

    const loaded = await service.load({ configurationPath });

    expect(loaded).toStrictEqual({
      configuration: { defaultInput: "codebase" },
      path: configurationPath,
    });
  });

  it("loads a JSONC configuration file, comments and all", async () => {
    const configurationPath = await writeConfigurationFile(
      "codometer.config.jsonc",
      `{
        // a comment JSON.parse would reject
        "defaultInput": "codebase",
      }`,
    );

    const loaded = await service.load({ configurationPath });

    expect(loaded).toStrictEqual({
      configuration: { defaultInput: "codebase" },
      path: configurationPath,
    });
  });

  it("no longer invokes a configuration exported as a function", async () => {
    const configurationPath = await writeConfigurationFile(
      "codometer.config.cjs",
      `module.exports = (context) => ({
        exclude: [context.configurationDirectory, context.directory],
      });`,
    );

    // A bare function is not an object the loader recognizes, so it falls
    // back to an empty configuration rather than being called with a context
    // nobody builds anymore.
    const loaded = await service.load({ configurationPath });

    expect(loaded.configuration).toStrictEqual({});
  });

  it("throws a typed error for an unsupported configuration file extension", async () => {
    const configurationPath = await writeConfigurationFile(
      "codometer.config.txt",
      "",
    );

    await expect(service.load({ configurationPath })).rejects.toBeInstanceOf(
      UnknownConfigurationFileTypeError,
    );
  });

  it("throws a typed error for a configuration path that does not exist", async () => {
    await expect(
      service.load({
        configurationPath: "configuration/missing.config.ts",
      }),
    ).rejects.toBeInstanceOf(ConfigurationFileNotFoundError);
  });

  it("never resolves a relative path against the repository root", async () => {
    // A repository root holds the file, but the working directory does not:
    // the path is read as given, so this must not be found.
    const repositoryRoot = createTemporaryDirectory("loader-repository");
    await writeFile(
      path.join(repositoryRoot, "pnpm-workspace.yaml"),
      "",
      "utf8",
    );
    await mkdir(path.join(repositoryRoot, "configuration"), {
      recursive: true,
    });
    await writeFile(
      path.join(repositoryRoot, "configuration", "codometer.config.json"),
      JSON.stringify({ defaultInput: "codebase" }),
      "utf8",
    );
    const nestedDirectory = path.join(repositoryRoot, "packages", "project");
    await mkdir(nestedDirectory, { recursive: true });
    useWorkingDirectory(nestedDirectory);

    await expect(
      service.load({
        configurationPath: "configuration/codometer.config.json",
      }),
    ).rejects.toBeInstanceOf(ConfigurationFileNotFoundError);
  });

  it("no longer invokes a factory's default export through interop", async () => {
    const configurationPath = await writeConfigurationFile(
      "codometer.config.mjs",
      `export default (context) => ({ exclude: [context.directory] });`,
    );

    const loaded = await service.load({ configurationPath });

    expect(loaded.configuration).toStrictEqual({});
  });

  it("does not search ancestors for a configuration file", async () => {
    const configurationPath = await writeConfigurationFile(
      "codometer.config.json",
      JSON.stringify({ defaultInput: "codebase" }),
    );
    const nestedDirectory = path.join(
      path.dirname(configurationPath),
      "packages",
      "project",
    );
    await mkdir(nestedDirectory, { recursive: true });

    // A path naming a nested directory's own, absent file is an error even
    // though an ancestor carries a configuration: nothing is walked upward.
    await expect(
      service.load({
        configurationPath: path.join(nestedDirectory, "codometer.config.json"),
      }),
    ).rejects.toBeInstanceOf(ConfigurationFileNotFoundError);
  });

  it.each([
    ["a TypeScript configuration", "codometer.config.ts", "itself"],
    ["a JavaScript configuration", "codometer.config.mjs", "itself"],
    ["what a configuration imports", "codometer.config.ts", "shared.ts"],
  ])("sees an edit to %s, asked to read anew", async (_name, file, edited) => {
    const configurationPath = await writeConfigurationFile(
      file,
      'import { defaultInput } from "./shared.ts";\nexport default { defaultInput };\n',
    );
    const write = async (name: string, contents: string): Promise<void> =>
      writeFile(
        path.join(path.dirname(configurationPath), name),
        contents,
        "utf8",
      );
    const load = async (): Promise<unknown> => {
      const loaded = await service.load({ configurationPath, isFresh: true });

      return loaded.configuration;
    };
    await write("shared.ts", 'export const defaultInput = "before";\n');

    await expect(load()).resolves.toStrictEqual({ defaultInput: "before" });

    await write(
      edited === "itself" ? file : edited,
      edited === "shared.ts"
        ? 'export const defaultInput = "after";\n'
        : 'export default { defaultInput: "after" };\n',
    );

    await expect(load()).resolves.toStrictEqual({ defaultInput: "after" });
  });
});
