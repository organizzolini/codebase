import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  ConfigurationFileNotFoundError,
  DEFAULT_ENTRY_POINT_DECORATORS,
  DEFAULT_JSON_INDENTATION,
  DEFAULT_MARKDOWN_END_MARKER,
  DEFAULT_MARKDOWN_START_MARKER,
  UnknownConfigurationFileTypeError,
} from "@callidescope/interface";
import { Injectable } from "@nestjs/common";
import { createJiti } from "jiti";
import { parse as parseJsonc } from "jsonc-parser";

import {
  callidescopeConfigurationSchema,
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_MAXIMUM_DEPTH,
  DEFAULT_PREVIEW_COUNT,
  DEFAULT_RUN_HEADING,
  DEFAULT_TEST_FOLDERS,
  DEPENDENCY_EXCLUDE_GLOBS,
  HIDDEN_FOLDERS_GLOB,
  SUPPORTED_CONFIGURATION_EXTENSIONS,
} from "../../configuration.constants";

import type {
  LoadConfigurationArguments,
  LoadedCallidescopeConfiguration,
  ResolvedCallidescopeConfiguration,
  ResolvedCallidescopeEntryPoints,
  ResolvedCallidescopeJsonOutputConfiguration,
  ResolvedCallidescopeLimits,
  ResolvedCallidescopeMarkdownOutputConfiguration,
} from "../../configuration.types";
import type {
  CallidescopeConfiguration,
  CallidescopeEntryPoints,
  CallidescopeLimits,
  CallidescopeMarkdownOutputConfiguration,
  CallidescopeWriteConfiguration,
} from "@callidescope/interface";

/**
 * Loads, validates, and normalizes callidescope configuration files.
 *
 * Loading only. What the configuration means belongs to the analyzers that read it, so reading a file stays free of knowledge about the traced repository.
 */
@Injectable()
export class ConfigurationFileService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Loads a configuration module, choosing the reader by extension. */
  private async loadConfigurationModule(args: {
    configurationPath: string;
    extension: string;
  }): Promise<unknown> {
    if (args.extension === ".json" || args.extension === ".jsonc") {
      return this.loadJsonConfiguration(args);
    }

    // The Nx daemon outlives an edit. This rereads TypeScript; native `.js` and imported JSON stay cached.
    const jiti = createJiti(fileURLToPath(import.meta.url), {
      moduleCache: false,
    });
    const importedModule: unknown = await jiti.import(args.configurationPath, {
      default: true,
    });

    if (typeof importedModule !== "object" || importedModule === null) {
      return {};
    }

    const defaultExport = (importedModule as { default?: unknown }).default;

    return typeof defaultExport === "object" && defaultExport !== null
      ? defaultExport
      : importedModule;
  }

  /** Reads a JSON or JSONC configuration file. */
  private async loadJsonConfiguration(args: {
    configurationPath: string;
    extension: string;
  }): Promise<unknown> {
    const configurationContent = await readFile(args.configurationPath, "utf8");

    return args.extension === ".jsonc"
      ? parseJsonc(configurationContent)
      : JSON.parse(configurationContent);
  }

  /** Resolves a configuration path against the working directory, and nothing else. */
  private resolveConfigurationPath(configurationPath: string): string {
    const absolutePath = path.resolve(configurationPath);

    if (!existsSync(absolutePath)) {
      throw new ConfigurationFileNotFoundError(absolutePath);
    }

    return absolutePath;
  }

  /**
   * The globs every exclusion starts from: dependencies, and the defaults unless replaced. The one for hidden folders bars no file, so it is told apart.
   */
  private resolveDefaultExclude(
    defaultExclude: readonly string[] = DEFAULT_EXCLUDE_GLOBS,
  ): Pick<
    ResolvedCallidescopeConfiguration,
    "defaultExclude" | "skipsHiddenFolders"
  > {
    const globs = new Set([...DEPENDENCY_EXCLUDE_GLOBS, ...defaultExclude]);
    const skipsHiddenFolders = globs.delete(HIDDEN_FOLDERS_GLOB);

    return { defaultExclude: [...globs], skipsHiddenFolders };
  }

  /**
   * Applies defaults to the entry-point rules. Defaulting the authored object once keeps one branch per option.
   */
  private resolveEntryPoints(
    entryPoints: CallidescopeEntryPoints | undefined,
  ): ResolvedCallidescopeEntryPoints {
    const authored = entryPoints ?? {};

    return {
      addresses: authored.addresses ?? [],
      decorators: authored.decorators ?? [...DEFAULT_ENTRY_POINT_DECORATORS],
      includeExports: authored.includeExports ?? true,
      includeOrphans: authored.includeOrphans ?? true,
      includeTests: authored.includeTests ?? false,
    };
  }

  /** Applies defaults to the JSON output destination, if one was named. */
  private resolveJsonOutput(
    write: CallidescopeWriteConfiguration | undefined,
  ): ResolvedCallidescopeJsonOutputConfiguration | undefined {
    if (write?.json === undefined) {
      return undefined;
    }

    return {
      indentation: write.json.indentation ?? DEFAULT_JSON_INDENTATION,
      path: write.json.path,
    };
  }

  /** Applies defaults to every threshold. */
  private resolveLimits(
    limits: CallidescopeLimits | undefined,
  ): ResolvedCallidescopeLimits {
    const authored = limits ?? {};

    return {
      maximumCallableBreadth: authored.maximumCallableBreadth,
      maximumCallableDepth:
        authored.maximumCallableDepth ?? DEFAULT_MAXIMUM_DEPTH,
      maximumComponentBreadth: authored.maximumComponentBreadth,
      maximumComponentDepth: authored.maximumComponentDepth,
      maximumDomBreadth: authored.maximumDomBreadth,
      maximumDomDepth: authored.maximumDomDepth,
    };
  }

  /**
   * Applies defaults to one anchored markdown destination, if it was named. Shared by `markdown` and `mermaid`.
   */
  private resolveMarkdownDestination(
    destination: CallidescopeMarkdownOutputConfiguration | undefined,
  ): ResolvedCallidescopeMarkdownOutputConfiguration | undefined {
    if (destination === undefined) {
      return undefined;
    }

    return {
      description: destination.description,
      endMarker: destination.endMarker ?? DEFAULT_MARKDOWN_END_MARKER,
      heading: destination.heading ?? DEFAULT_RUN_HEADING,
      path: destination.path,
      previewCount: destination.previewCount ?? DEFAULT_PREVIEW_COUNT,
      // Left unset rather than defaulted: the built-in rendering and writing
      // live in the CLI that calls them, so "unset" is what selects them.
      render: destination.render,
      startMarker: destination.startMarker ?? DEFAULT_MARKDOWN_START_MARKER,
      writeBlock: destination.writeBlock,
    };
  }

  // 🌎 Public Methods

  /** Whether a file exists at exactly this path. Nothing is searched for. */
  public configurationFileExists(filePath: string): boolean {
    return existsSync(filePath);
  }

  /**
   * Loads and validates a configuration file. The path is required and must exist, so a typo fails rather than tracing with defaults.
   */
  public async loadConfiguration(
    args: LoadConfigurationArguments,
  ): Promise<ResolvedCallidescopeConfiguration> {
    const { configuration } = await this.loadConfigurationFile(args);

    return configuration;
  }

  /**
   * Loads a configuration, returning the authored object and the file it came from.
   * Its path lets a caller skip the run's own file.
   */
  public async loadConfigurationFile(
    args: LoadConfigurationArguments,
  ): Promise<LoadedCallidescopeConfiguration> {
    const resolvedPath = this.resolveConfigurationPath(args.configurationPath);

    const extension = path.extname(resolvedPath).toLowerCase();

    if (!SUPPORTED_CONFIGURATION_EXTENSIONS.has(extension)) {
      throw new UnknownConfigurationFileTypeError(resolvedPath);
    }

    const authored = callidescopeConfigurationSchema.parse(
      await this.loadConfigurationModule({
        configurationPath: resolvedPath,
        extension,
      }),
    );

    return {
      authored,
      configuration: this.resolveConfiguration(authored),
      path: resolvedPath,
    };
  }

  /**
   * Fills in every field a configuration may leave out. Also used by hosts that assemble a configuration object themselves.
   */
  public resolveConfiguration(
    configuration: CallidescopeConfiguration,
  ): ResolvedCallidescopeConfiguration {
    const { defaultExclude, skipsHiddenFolders } = this.resolveDefaultExclude(
      configuration.defaultExclude,
    );

    return {
      defaultExclude,
      directories: configuration.directories ?? [],
      entryPoints: this.resolveEntryPoints(configuration.entryPoints),
      // Added to the defaults, so a configuration need not restate them.
      exclude: [
        ...new Set([...defaultExclude, ...(configuration.exclude ?? [])]),
      ],
      excludeCallees: configuration.excludeCallees ?? [],
      excludeFrom: configuration.excludeFrom ?? [],
      limits: this.resolveLimits(configuration.limits),
      projectConfigurationPath: configuration.projectConfigurationPath,
      projectTsconfigPath: configuration.projectTsconfigPath,
      skipsHiddenFolders,
      testFolders: configuration.testFolders ?? [...DEFAULT_TEST_FOLDERS],
      write: {
        json: this.resolveJsonOutput(configuration.write),
        markdown: this.resolveMarkdownDestination(
          configuration.write?.markdown,
        ),
        mermaid: this.resolveMarkdownDestination(configuration.write?.mermaid),
      },
    };
  }
}
