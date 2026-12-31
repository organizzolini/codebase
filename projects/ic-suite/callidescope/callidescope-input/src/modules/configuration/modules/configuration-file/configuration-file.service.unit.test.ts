import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  ConfigurationFileNotFoundError,
  DEFAULT_ENTRY_POINT_DECORATORS,
  DEFAULT_JSON_INDENTATION,
  DEFAULT_MARKDOWN_END_MARKER,
  DEFAULT_MARKDOWN_START_MARKER,
  UnknownConfigurationFileTypeError,
} from "@callidescope/interface";
import { beforeAll, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  createTemporaryDirectory,
  useWorkingDirectory,
} from "@codebase/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_MAXIMUM_DEPTH,
  DEFAULT_PREVIEW_COUNT,
  DEFAULT_RUN_HEADING,
} from "../../configuration.constants";

import { ConfigurationFileService } from "./configuration-file.service";

/** Writes a JSON configuration holding whatever the caller passes. */
async function writeConfiguration(configuration: unknown): Promise<string> {
  return writeConfigurationFile(
    "callidescope.config.json",
    JSON.stringify(configuration),
  );
}

/** Writes a configuration file of the given name into a fresh temp directory. */
async function writeConfigurationFile(
  fileName: string,
  contents: string,
): Promise<string> {
  const directory = createTemporaryDirectory("callidescope-config");
  const configurationPath = path.join(directory, fileName);

  await writeFile(configurationPath, contents, "utf8");

  return configurationPath;
}

describe(ConfigurationFileService, () => {
  let service: ConfigurationFileService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      ConfigurationFileService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ConfigurationFileService);

    expect(instance).toBeInstanceOf(ConfigurationFileService);
  });

  // 🌱 Defaults

  it("applies every default to an empty configuration", () => {
    const configuration = service.resolveConfiguration({});

    expect(configuration.exclude).toStrictEqual([
      "**/node_modules/**",
      "**/.nx/**",
      "**/coverage/**",
      "**/dist/**",
    ]);
    expect(configuration.skipsHiddenFolders).toBe(true);
    expect(configuration.testFolders).toStrictEqual(["testing"]);
    expect(configuration.excludeFrom).toStrictEqual([]);
    expect(configuration.excludeCallees).toStrictEqual([]);
    expect(configuration.directories).toStrictEqual([]);
    expect(configuration.write.json).toBeUndefined();
    expect(configuration.write.markdown).toBeUndefined();
  });

  it("loads flat call and React limits from a configuration file", async () => {
    const configurationPath = await writeConfiguration({
      limits: {
        maximumCallableBreadth: 8,
        maximumCallableDepth: 5,
        maximumComponentDepth: 4,
        maximumDomBreadth: 7,
      },
    });

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.limits).toMatchObject({
      maximumCallableBreadth: 8,
      maximumCallableDepth: 5,
      maximumComponentDepth: 4,
      maximumDomBreadth: 7,
    });
  });

  it.each([
    { maximumCallDepth: 3 },
    { maximumDepth: 3 },
    { maximumBreadth: 3 },
    { react: { maximumComponentDepth: 3 } },
  ])("rejects obsolete limit fields: %o", async (limits) => {
    const configurationPath = await writeConfiguration({ limits });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("applies every limit default", () => {
    const configuration = service.resolveConfiguration({});

    expect(configuration.limits).toStrictEqual({
      maximumCallableBreadth: undefined,
      maximumCallableDepth: DEFAULT_MAXIMUM_DEPTH,
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    });
  });

  it("leaves the breadth limit unset when no default exists for it", () => {
    const configuration = service.resolveConfiguration({});

    expect(configuration.limits.maximumCallableBreadth).toBeUndefined();
  });

  it("keeps an authored breadth limit", () => {
    const configuration = service.resolveConfiguration({
      limits: { maximumCallableBreadth: 5 },
    });

    expect(configuration.limits.maximumCallableBreadth).toBe(5);
  });

  it("resolves React limits alongside call-stack limits", () => {
    const configuration = service.resolveConfiguration({
      limits: {
        maximumCallableBreadth: 8,
        maximumCallableDepth: 5,
        maximumComponentBreadth: 8,
        maximumComponentDepth: 5,
        maximumDomBreadth: 12,
        maximumDomDepth: 7,
      },
    });

    expect(configuration.limits).toStrictEqual({
      maximumCallableBreadth: 8,
      maximumCallableDepth: 5,
      maximumComponentBreadth: 8,
      maximumComponentDepth: 5,
      maximumDomBreadth: 12,
      maximumDomDepth: 7,
    });
  });

  it("leaves every React limit unset without a default", () => {
    const configuration = service.resolveConfiguration({});

    expect(configuration.limits).toMatchObject({
      maximumComponentBreadth: undefined,
      maximumComponentDepth: undefined,
      maximumDomBreadth: undefined,
      maximumDomDepth: undefined,
    });
  });

  it("rejects a negative React limit", async () => {
    const configurationPath = await writeConfiguration({
      limits: { maximumComponentDepth: -1 },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects a non-integer React limit", async () => {
    const configurationPath = await writeConfiguration({
      limits: { maximumDomDepth: 1.5 },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects an unknown React limit", async () => {
    const configurationPath = await writeConfiguration({
      limits: { maximumUnknownDepth: 4 },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects a breadth limit that is not a positive integer", async () => {
    const configurationPath = await writeConfiguration({
      limits: { maximumCallableBreadth: 0 },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("applies every entry-point default", () => {
    const configuration = service.resolveConfiguration({});

    expect(configuration.entryPoints).toStrictEqual({
      addresses: [],
      decorators: [...DEFAULT_ENTRY_POINT_DECORATORS],
      includeExports: true,
      includeOrphans: true,
      includeTests: false,
    });
  });

  // 🎛️ Overrides

  it("keeps an authored limit and defaults the rest", () => {
    const configuration = service.resolveConfiguration({
      limits: { maximumCallableDepth: 12 },
    });

    expect(configuration.limits.maximumCallableDepth).toBe(12);
    expect(configuration.limits.maximumCallableBreadth).toBeUndefined();
  });

  it("keeps authored callee-exclusion globs", () => {
    const configuration = service.resolveConfiguration({
      excludeCallees: ["LoggerService.*"],
    });

    expect(configuration.excludeCallees).toStrictEqual(["LoggerService.*"]);
  });

  it("keeps authored entry-point rules, including disabling them", () => {
    const configuration = service.resolveConfiguration({
      entryPoints: {
        addresses: ["packages/example/src/index.ts#publicApi"],
        decorators: ["Get"],
        includeExports: false,
        includeOrphans: false,
        includeTests: true,
      },
    });

    expect(configuration.entryPoints).toStrictEqual({
      addresses: ["packages/example/src/index.ts#publicApi"],
      decorators: ["Get"],
      includeExports: false,
      includeOrphans: false,
      includeTests: true,
    });
  });

  it("adds authored exclusions to the defaults rather than replacing them", () => {
    const configuration = service.resolveConfiguration({
      exclude: ["**/fixtures/**"],
    });

    expect(configuration.exclude).toContain("**/fixtures/**");
    expect(configuration.exclude).toContain("**/node_modules/**");
  });

  it("excludes no folder by default but caches and generated output", () => {
    // `output` and the like name source folders in other repositories.
    expect(service.resolveConfiguration({}).exclude).toStrictEqual([
      "**/node_modules/**",
      "**/.nx/**",
      "**/coverage/**",
      "**/dist/**",
    ]);
  });

  it("turns off every default exclusion but installed packages", () => {
    const configuration = service.resolveConfiguration({
      defaultExclude: [],
      exclude: ["**/fixtures/**"],
      testFolders: [],
    });

    expect(configuration.exclude).toStrictEqual([
      "**/node_modules/**",
      "**/fixtures/**",
    ]);
    expect(configuration.skipsHiddenFolders).toBe(false);
    expect(configuration.testFolders).toStrictEqual([]);
  });

  it("keeps the search for projects out of hidden folders by a default exclusion alone", () => {
    expect(DEFAULT_EXCLUDE_GLOBS).toContain("**/.*/**");

    const kept = service.resolveConfiguration({
      defaultExclude: ["**/.*/**", "**/generated/**"],
    });

    // A project's own tsconfig may still name files in such a folder.
    expect(kept.exclude).toStrictEqual([
      "**/node_modules/**",
      "**/generated/**",
    ]);
    expect(kept.skipsHiddenFolders).toBe(true);

    const authored = service.resolveConfiguration({
      defaultExclude: [],
      exclude: ["**/.*/**"],
    });

    expect(authored.exclude).toContain("**/.*/**");
    expect(authored.skipsHiddenFolders).toBe(false);
  });

  it("does not duplicate an exclusion the defaults already hold", () => {
    const configuration = service.resolveConfiguration({
      exclude: ["**/dist/**"],
    });

    const occurrences = configuration.exclude.filter(
      (glob) => glob === "**/dist/**",
    );

    expect(occurrences).toHaveLength(1);
  });

  // 📤 Write destinations

  it("defaults the JSON indentation when a path is named", () => {
    const configuration = service.resolveConfiguration({
      write: { json: { path: "output/callidescope.json" } },
    });

    expect(configuration.write.json).toStrictEqual({
      indentation: DEFAULT_JSON_INDENTATION,
      path: "output/callidescope.json",
    });
  });

  it("keeps an authored JSON indentation, zero included", () => {
    const configuration = service.resolveConfiguration({
      write: { json: { indentation: 0, path: "output/callidescope.json" } },
    });

    expect(configuration.write.json?.indentation).toBe(0);
  });

  it("defaults the markdown markers when a path is named", () => {
    const configuration = service.resolveConfiguration({
      write: { markdown: { path: "REPORT.md" } },
    });

    expect(configuration.write.markdown).toStrictEqual({
      description: undefined,
      endMarker: DEFAULT_MARKDOWN_END_MARKER,
      heading: DEFAULT_RUN_HEADING,
      path: "REPORT.md",
      previewCount: DEFAULT_PREVIEW_COUNT,
      render: undefined,
      startMarker: DEFAULT_MARKDOWN_START_MARKER,
      writeBlock: undefined,
    });
  });

  it("keeps authored markdown markers, description, and callbacks", () => {
    const render = (): string => "rendered";
    const writeBlock = (): boolean => true;

    const configuration = service.resolveConfiguration({
      write: {
        markdown: {
          description: "Call stacks",
          endMarker: "<!-- END -->",
          path: "REPORT.md",
          render,
          startMarker: "<!-- START -->",
          writeBlock,
        },
      },
    });

    expect(configuration.write.markdown?.description).toBe("Call stacks");
    expect(configuration.write.markdown?.startMarker).toBe("<!-- START -->");
    expect(configuration.write.markdown?.endMarker).toBe("<!-- END -->");
    expect(configuration.write.markdown?.render).toBe(render);
    expect(configuration.write.markdown?.writeBlock).toBe(writeBlock);
  });

  it("keeps an authored markdown heading", () => {
    const configuration = service.resolveConfiguration({
      write: {
        markdown: { heading: "## 🔬 Callidescope", path: "README.md" },
      },
    });

    expect(configuration.write.markdown?.heading).toBe("## 🔬 Callidescope");
  });

  it("carries an authored heading through the file schema, not only the resolver", async () => {
    // Resolution is not the whole path: the loaded file is parsed by the schema first, which
    // strips unknown fields silently. This asserts the schema through `loadConfigurationFile`,
    // not only `resolveConfiguration`.
    const configurationPath = await writeConfiguration({
      write: { markdown: { heading: "### Deep", path: "README.md" } },
    });

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.write.markdown?.heading).toBe("### Deep");
  });

  it("carries the project configuration path through the file schema", async () => {
    const configurationPath = await writeConfiguration({
      projectConfigurationPath: "configuration/callidescope.config.ts",
    });

    const { authored } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(authored.projectConfigurationPath).toBe(
      "configuration/callidescope.config.ts",
    );
  });

  it("refuses a blank project configuration path", async () => {
    const configurationPath = await writeConfiguration({
      projectConfigurationPath: "",
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow("projectConfigurationPath");
  });

  it("carries the project tsconfig path through the file schema and resolution", async () => {
    const configurationPath = await writeConfiguration({
      projectTsconfigPath: "configuration/tsconfig.json",
    });

    const { authored, configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(authored.projectTsconfigPath).toBe("configuration/tsconfig.json");
    expect(configuration.projectTsconfigPath).toBe(
      "configuration/tsconfig.json",
    );
  });

  it("refuses a blank project tsconfig path", async () => {
    const configurationPath = await writeConfiguration({
      projectTsconfigPath: "",
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow("projectTsconfigPath");
  });

  it("leaves the diagram destination alone until it is asked for", () => {
    expect(
      service.resolveConfiguration({ write: {} }).write.mermaid,
    ).toBeUndefined();
  });

  it("defaults the diagram destination's markers when a path is named", () => {
    expect(
      service.resolveConfiguration({
        write: { mermaid: { path: "GRAPH.md" } },
      }).write.mermaid,
    ).toStrictEqual({
      description: undefined,
      endMarker: DEFAULT_MARKDOWN_END_MARKER,
      heading: DEFAULT_RUN_HEADING,
      path: "GRAPH.md",
      previewCount: DEFAULT_PREVIEW_COUNT,
      render: undefined,
      startMarker: DEFAULT_MARKDOWN_START_MARKER,
      writeBlock: undefined,
    });
  });

  it("resolves the diagram and markdown destinations independently", () => {
    // Two destinations rather than one with a mode, so a repository can
    // publish the tree and the diagram from the same run.
    const configuration = service.resolveConfiguration({
      write: {
        markdown: { path: "REPORT.md" },
        mermaid: { endMarker: "<!-- END -->", path: "GRAPH.md" },
      },
    });

    expect(configuration.write.markdown?.path).toBe("REPORT.md");
    expect(configuration.write.markdown?.endMarker).toBe(
      DEFAULT_MARKDOWN_END_MARKER,
    );
    expect(configuration.write.mermaid?.path).toBe("GRAPH.md");
    expect(configuration.write.mermaid?.endMarker).toBe("<!-- END -->");
  });

  // 📂 File discovery

  it("loads a configuration file named explicitly", async () => {
    const configurationPath = await writeConfiguration({
      directories: ["packages/caelundas"],
    });

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.directories).toStrictEqual(["packages/caelundas"]);
  });

  it("loads a JSONC configuration, comments included", async () => {
    const configurationPath = await writeConfigurationFile(
      "callidescope.config.jsonc",
      '{\n  // the limit\n  "limits": { "maximumCallableDepth": 4 }\n}',
    );

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.limits.maximumCallableDepth).toBe(4);
  });

  it("loads a TypeScript configuration through its default export", async () => {
    const configurationPath = await writeConfigurationFile(
      "callidescope.config.ts",
      "export default { limits: { maximumCallableDepth: 3 } };\n",
    );

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.limits.maximumCallableDepth).toBe(3);
  });

  it("treats a module exporting no object as an empty configuration", async () => {
    const configurationPath = await writeConfigurationFile(
      "callidescope.config.ts",
      "export default 42;\n",
    );

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.limits.maximumCallableDepth).toBe(
      DEFAULT_MAXIMUM_DEPTH,
    );
  });

  // 🚨 Failures

  it("throws when an explicitly named configuration file is missing", async () => {
    const directory = createTemporaryDirectory("callidescope-gone");

    await expect(
      service.loadConfigurationFile({
        configurationPath: path.join(directory, "callidescope.config.ts"),
      }),
    ).rejects.toThrow(ConfigurationFileNotFoundError);
  });

  // 📍 Working-directory resolution
  //
  // A relative path means relative to the working directory and nothing else:
  // a host that runs elsewhere resolves it against its own root before calling.

  it("resolves a relative path against the working directory", async () => {
    const directory = createTemporaryDirectory("callidescope-cwd");
    await writeFile(
      path.join(directory, "callidescope.config.json"),
      JSON.stringify({ limits: { maximumCallableDepth: 11 } }),
      "utf8",
    );

    useWorkingDirectory(directory);

    const { configuration } = await service.loadConfigurationFile({
      configurationPath: "callidescope.config.json",
    });

    expect(configuration.limits.maximumCallableDepth).toBe(11);
  });

  it("never falls back to the repository root", async () => {
    const repositoryRoot = createTemporaryDirectory("callidescope-repository");
    await writeFile(
      path.join(repositoryRoot, "pnpm-workspace.yaml"),
      "packages: []\n",
      "utf8",
    );
    await writeFile(
      path.join(repositoryRoot, "callidescope.config.json"),
      JSON.stringify({ limits: { maximumCallableDepth: 11 } }),
      "utf8",
    );
    const nestedDirectory = path.join(repositoryRoot, "packages", "nested");
    await mkdir(nestedDirectory, { recursive: true });

    useWorkingDirectory(nestedDirectory);

    await expect(
      service.loadConfigurationFile({
        configurationPath: "callidescope.config.json",
      }),
    ).rejects.toThrow(ConfigurationFileNotFoundError);
  });

  it("throws when a configuration file has an unreadable extension", async () => {
    const configurationPath = await writeConfigurationFile(
      "callidescope.config.yaml",
      "limits:\n  maximumCallableDepth: 6\n",
    );

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(UnknownConfigurationFileTypeError);
  });

  it("rejects a limit that is not a positive integer", async () => {
    const configurationPath = await writeConfiguration({
      limits: { maximumCallableDepth: 0 },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it.each([
    ["callerMajorityRatio", 0.8],
    ["directSpreadThreshold", 3],
    ["maximumImplementationCandidates", 8],
    ["minimumCallers", 2],
    ["spreadThreshold", 4],
  ])("refuses the retired limit %s", async (limit, value) => {
    const configurationPath = await writeConfiguration({
      limits: { [limit]: value },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("refuses a limit nothing in the tool reads", async () => {
    const configurationPath = await writeConfiguration({
      limits: { maximumCallableDepth: 6, maximumWidth: 3 },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects a JSON output destination with no path", async () => {
    const configurationPath = await writeConfiguration({
      write: { json: { indentation: 2 } },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects a markdown output destination with no path", async () => {
    const configurationPath = await writeConfiguration({
      write: { markdown: { description: "no path" } },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects a non-function render callback", async () => {
    const configurationPath = await writeConfiguration({
      write: { markdown: { path: "REPORT.md", render: "not a function" } },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("rejects an exclusion list holding a non-string", async () => {
    const configurationPath = await writeConfiguration({ exclude: [7] });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("refuses the retired ignoreCallees field rather than aliasing it", async () => {
    const configurationPath = await writeConfiguration({
      ignoreCallees: ["LoggerService.*"],
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("refuses the retired output field rather than aliasing it", async () => {
    const configurationPath = await writeConfiguration({
      output: { markdown: { path: "REPORT.md" } },
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it("refuses a top-level field it has no opinion about", async () => {
    // A field nothing here names used to be stripped in silence, which reads
    // to whoever wrote it exactly like a field that took effect. Every field
    // this tool has ever retired — and every one somebody misspells — arrives
    // through this door, so the door is closed.
    const configurationPath = await writeConfiguration({
      limits: { maximumCallableDepth: 5 },
      unknownFutureOption: true,
    });

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  it.each([
    ["entryPoints", { entryPoints: { includeGenerated: true } }],
    ["write", { write: { projectReadmes: {} } }],
    ["write.json", { write: { json: { path: "r.json", spaces: 2 } } }],
    ["write.markdown", { write: { markdown: { footer: "x", path: "R.md" } } }],
  ])("refuses an unknown member of %s", async (_field, configuration) => {
    const configurationPath = await writeConfiguration(configuration);

    await expect(
      service.loadConfigurationFile({ configurationPath }),
    ).rejects.toThrow(ZodError);
  });

  // 👀 Preview Count

  it("defaults the stacks a markdown destination previews", () => {
    const configuration = service.resolveConfiguration({
      write: { markdown: { path: "README.md" } },
    });

    expect(configuration.write.markdown?.previewCount).toBe(
      DEFAULT_PREVIEW_COUNT,
    );
  });

  it("keeps the preview count a markdown destination declared", () => {
    const configuration = service.resolveConfiguration({
      write: { markdown: { path: "README.md", previewCount: 7 } },
    });

    expect(configuration.write.markdown?.previewCount).toBe(7);
  });

  // 🗂️ Loaded Files

  it("reports the file a configuration came from, and what it authored", async () => {
    const configurationPath = await writeConfiguration({
      limits: { maximumCallableDepth: 9 },
    });

    const loaded = await service.loadConfigurationFile({ configurationPath });

    expect(loaded.path).toBe(configurationPath);
    expect(loaded.authored.limits?.maximumCallableDepth).toBe(9);
    expect(loaded.authored.exclude).toBeUndefined();
    expect(loaded.configuration.limits.maximumCallableDepth).toBe(9);
  });

  it("reports whether a file exists at an exact path", async () => {
    const configurationPath = await writeConfiguration({});

    expect(service.configurationFileExists(configurationPath)).toBe(true);
    expect(
      service.configurationFileExists(
        path.join(path.dirname(configurationPath), "absent.config.ts"),
      ),
    ).toBe(false);
  });

  // 🔁 Rereading, as the long-lived Nx daemon does

  it("reads an edited configuration again", async () => {
    const configurationPath = await writeConfigurationFile(
      "callidescope.config.ts",
      'export default { directories: ["before"] };',
    );
    await service.loadConfigurationFile({ configurationPath });
    await writeFile(
      configurationPath,
      'export default { directories: ["after"] };',
      "utf8",
    );

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.directories).toStrictEqual(["after"]);
  });

  it("reads an edited file a configuration imports again", async () => {
    const configurationPath = await writeConfigurationFile(
      "callidescope.config.ts",
      'import { directories } from "./shared";\nexport default { directories };',
    );
    const sharedPath = path.join(path.dirname(configurationPath), "shared.ts");
    await writeFile(
      sharedPath,
      'export const directories = ["before"];',
      "utf8",
    );
    await service.loadConfigurationFile({ configurationPath });
    await writeFile(
      sharedPath,
      'export const directories = ["after"];',
      "utf8",
    );

    const { configuration } = await service.loadConfigurationFile({
      configurationPath,
    });

    expect(configuration.directories).toStrictEqual(["after"]);
  });
});
