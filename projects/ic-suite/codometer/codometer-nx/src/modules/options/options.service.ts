import path from "node:path";

import { ConfigurationPathRequiredError } from "@codometer/interface";
import { Injectable } from "@nestjs/common";

import {
  BuildTargetNameError,
  CommandOptionRemovedError,
  DEFAULT_BUILD_TARGET_NAME,
  DEFAULT_COMPARE_TARGET_NAME,
  DEFAULT_MEASURE_BUILD_TARGET_NAME,
  DEFAULT_MEASURE_TARGET_NAME,
  OptionRenamedError,
  RENAMED_OPTIONS,
} from "./options.constants";

import type { CodometerPluginOptions, PluginInput } from "./options.types";

/**
 * Narrows the unvalidated options object Nx hands a plugin from `nx.json`.
 *
 * A bad name falls back to its default, so a typo never stops the project graph;
 * a missing configuration path does, since nothing may assume where one lives.
 */
@Injectable()
export class OptionsService {
  // 🏗 Dependency Injection

  constructor() {}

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

  /** Reads a non-blank string field from an untrusted record, or its fallback. */
  private readString<Fallback extends string | undefined>(args: {
    fallback: Fallback;
    key: string;
    options: Record<string, unknown>;
  }): Fallback | string {
    const value = args.options[args.key];

    return typeof value === "string" && value.trim() !== ""
      ? value.trim()
      : args.fallback;
  }

  /** Stops a registration setting `command`, a renamed option, or `true` for the build target. */
  private refuseBadOptions(record: Record<string, unknown>): void {
    if (record["command"] !== undefined) {
      throw new CommandOptionRemovedError();
    }

    if (record["buildTargetName"] === true) {
      throw new BuildTargetNameError();
    }

    for (const [removed, replacement] of RENAMED_OPTIONS) {
      if (record[removed] !== undefined) {
        throw new OptionRenamedError(removed, replacement);
      }
    }
  }

  // 🌎 Public Methods

  /**
   * Resolves the options from an untrusted value, throwing for a missing
   * `projectConfigurationPath`, a build target of `true` or a removed option.
   */
  public resolvePluginOptions(options: unknown): CodometerPluginOptions {
    const record: Record<string, unknown> =
      typeof options === "object" && options !== null ? { ...options } : {};

    this.refuseBadOptions(record);

    const projectConfigurationPath = this.readString({
      fallback: undefined,
      key: "projectConfigurationPath",
      options: record,
    });

    if (projectConfigurationPath === undefined) {
      throw new ConfigurationPathRequiredError(
        "The @codometer/nx plugin option projectConfigurationPath",
      );
    }

    const configurationPath = this.readString({
      fallback: undefined,
      key: "configurationPath",
      options: record,
    });

    return {
      buildTargetName:
        record["buildTargetName"] !== false &&
        this.readString({
          fallback: DEFAULT_BUILD_TARGET_NAME,
          key: "buildTargetName",
          options: record,
        }),
      compareTargetName: this.readString({
        fallback: DEFAULT_COMPARE_TARGET_NAME,
        key: "compareTargetName",
        options: record,
      }),
      // Nx writes paths without a leading `./`, and so must this.
      configurationPath:
        configurationPath && path.posix.normalize(configurationPath),
      inputs: this.readInputs(record),
      measureBuildTargetName: this.readString({
        fallback: DEFAULT_MEASURE_BUILD_TARGET_NAME,
        key: "measureBuildTargetName",
        options: record,
      }),
      measureTargetName: this.readString({
        fallback: DEFAULT_MEASURE_TARGET_NAME,
        key: "measureTargetName",
        options: record,
      }),
      projectConfigurationPath,
      sourceInput: this.readString({
        fallback: undefined,
        key: "sourceInput",
        options: record,
      }),
    };
  }
}
