import { ConfigurationService } from "@callidescope/input";
import { CALLIDESCOPE_OUTPUT_FORMATS } from "@callidescope/interface";
import { Injectable } from "@nestjs/common";

import {
  DEFAULT_BREADTH_TARGET_NAME,
  DEFAULT_COMPARE_TARGET_NAME,
  DEFAULT_DEPTH_TARGET_NAME,
  DEFAULT_MEASURE_TARGET_NAME,
  DEFAULT_SOURCE_INPUT,
  EXECUTOR_CONFIGURATION_SURFACE,
  OptionRenamedError,
  PLUGIN_CONFIGURATION_SURFACE,
  PLUGIN_PROJECT_CONFIGURATION_SURFACE,
  PLUGIN_PROJECT_TSCONFIG_SURFACE,
  RENAMED_OPTIONS,
} from "./options.constants";

import type { CallidescopePluginOptions, PluginInput } from "./options.types";
import type { CallidescopeOutputFormat } from "@callidescope/interface";

/**
 * Narrows the untyped options object Nx hands a plugin.
 *
 * Nx passes unvalidated `nx.json` options, so every field is checked before use. A bad value falls back to its default, so a typo does not stop the project graph.
 */
@Injectable()
export class OptionsService {
  // 🏗 Dependency Injection

  constructor(private readonly configurationService: ConfigurationService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Narrows an untrusted value to an Nx input object, such as `{ env }`. */
  private isInputObject(value: unknown): value is Exclude<PluginInput, string> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  /** Narrows an untrusted value to an array without widening it to `any`. */
  private isUnknownArray(value: unknown): value is unknown[] {
    return Array.isArray(value);
  }

  /**
   * Reads inputs from an untrusted record. Nx input objects pass whole, so a
   * cached verdict cannot outlive what it tracks; junk is dropped.
   */
  private readInputs(options: Record<string, unknown>): PluginInput[] {
    const value = options["inputs"];

    if (!this.isUnknownArray(value)) {
      return [];
    }

    return value.flatMap((entry): PluginInput[] => {
      if (this.isInputObject(entry)) {
        return [entry];
      }

      const trimmed = typeof entry === "string" ? entry.trim() : "";

      return trimmed === "" ? [] : [trimmed];
    });
  }

  /** Reads a string field from an untrusted record, or `undefined`. */
  private readString(args: {
    key: string;
    options: Record<string, unknown>;
  }): string | undefined {
    const value = args.options[args.key];

    return typeof value === "string" && value !== "" ? value : undefined;
  }

  /** Refuses a renamed option rather than falling back to the new one's default. */
  private refuseRenamedOptions(options: Record<string, unknown>): void {
    for (const [removed, replacement] of Object.entries(RENAMED_OPTIONS)) {
      if (options[removed] !== undefined) {
        throw new OptionRenamedError(removed, replacement);
      }
    }
  }

  // 🌎 Public Methods

  /**
   * Reads the `configuration` option of an executor, refusing a missing one, since
   * hand-written targets skip `schema.json`.
   */
  public readConfiguration(value: unknown): string {
    return this.configurationService.requireConfigurationPath(
      typeof value === "string" ? value : undefined,
      EXECUTOR_CONFIGURATION_SURFACE,
    );
  }

  /**
   * Narrows an untrusted output format to one callidescope renders, since hand-written targets
   * bypass the `schema.json` enum.
   */
  public readFormat(value: unknown): CallidescopeOutputFormat | undefined {
    return CALLIDESCOPE_OUTPUT_FORMATS.find(
      (format): boolean => format === value,
    );
  }

  /**
   * Reads the two options every lookup executor shares, the configuration
   * path refused when missing and the format narrowed.
   */
  public readLookupOptions(options: {
    configuration: unknown;
    format?: unknown;
  }): {
    configurationPath: string;
    format: CallidescopeOutputFormat | undefined;
  } {
    return {
      configurationPath: this.readConfiguration(options.configuration),
      format: this.readFormat(options.format),
    };
  }

  /**
   * Reads a list of strings from executor options, trimming entries and dropping blanks, so
   * `a,b,` names two projects.
   */
  public readStringList(value: unknown): string[] {
    if (!this.isUnknownArray(value)) {
      return typeof value === "string" ? this.readStringList([value]) : [];
    }

    return value
      .filter((entry): entry is string => typeof entry === "string")
      .flatMap((entry) => entry.split(","))
      .map((entry) => entry.trim())
      .filter((entry) => entry !== "");
  }

  /**
   * Resolves the effective plugin options from an untrusted value. Only `configurationPath`,
   * `projectConfigurationPath`, and `projectTsconfigPath` have no default, and none is ever searched for.
   */
  public resolvePluginOptions(options: unknown): CallidescopePluginOptions {
    const record: Record<string, unknown> =
      typeof options === "object" && options !== null ? { ...options } : {};

    this.refuseRenamedOptions(record);

    const configurationPath =
      this.configurationService.requireConfigurationPath(
        this.readString({ key: "configurationPath", options: record }),
        PLUGIN_CONFIGURATION_SURFACE,
      );
    const projectConfigurationPath =
      this.configurationService.requireProjectConfigurationPath(
        this.readString({ key: "projectConfigurationPath", options: record }),
        PLUGIN_PROJECT_CONFIGURATION_SURFACE,
      );
    const projectTsconfigPath =
      this.configurationService.requireProjectTsconfigPath(
        this.readString({ key: "projectTsconfigPath", options: record }),
        PLUGIN_PROJECT_TSCONFIG_SURFACE,
      );

    return {
      breadthTargetName:
        this.readString({ key: "breadthTargetName", options: record }) ??
        DEFAULT_BREADTH_TARGET_NAME,
      compareTargetName:
        this.readString({ key: "compareTargetName", options: record }) ??
        DEFAULT_COMPARE_TARGET_NAME,
      configurationPath,
      depthTargetName:
        this.readString({ key: "depthTargetName", options: record }) ??
        DEFAULT_DEPTH_TARGET_NAME,
      inputs: this.readInputs(record),
      measureTargetName:
        this.readString({ key: "measureTargetName", options: record }) ??
        DEFAULT_MEASURE_TARGET_NAME,
      projectConfigurationPath,
      projectTsconfigPath,
      sourceInput:
        this.readString({ key: "sourceInput", options: record }) ??
        DEFAULT_SOURCE_INPUT,
    };
  }
}
