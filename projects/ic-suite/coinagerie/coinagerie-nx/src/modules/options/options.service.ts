import { ConfigurationPathRequiredError } from "@coinagerie/interface";
import { Injectable } from "@nestjs/common";

import {
  CommandOptionRemovedError,
  DEFAULT_COMPARE_TARGET_NAME,
  DEFAULT_MEASURE_TARGET_NAME,
  OptionRenamedError,
} from "./options.constants";

import type { CoinageriePluginOptions, PluginInput } from "./options.types";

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

  /** Reads a non-blank string field from an untrusted record. */
  private readString(args: {
    key: string;
    options: Record<string, unknown>;
  }): string | undefined {
    const value = args.options[args.key];

    return typeof value === "string" && value.trim() !== ""
      ? value.trim()
      : undefined;
  }

  /** Refuses a registration that sets an option this plugin no longer has. */
  private refuseRemoved(record: Record<string, unknown>): void {
    if (record["command"] !== undefined) {
      throw new CommandOptionRemovedError();
    }

    if (record["checkTargetName"] !== undefined) {
      throw new OptionRenamedError();
    }
  }

  // 🌎 Public Methods

  /**
   * Resolves the effective plugin options from an untrusted value, throwing
   * when the registration names no `projectConfigurationPath` or still sets
   * a removed or renamed option.
   */
  public resolvePluginOptions(options: unknown): CoinageriePluginOptions {
    const record: Record<string, unknown> =
      typeof options === "object" && options !== null ? { ...options } : {};

    this.refuseRemoved(record);

    const projectConfigurationPath = this.readString({
      key: "projectConfigurationPath",
      options: record,
    });

    if (projectConfigurationPath === undefined) {
      throw new ConfigurationPathRequiredError(
        "The @coinagerie/nx plugin option projectConfigurationPath",
      );
    }

    return {
      compareTargetName:
        this.readString({ key: "compareTargetName", options: record }) ??
        DEFAULT_COMPARE_TARGET_NAME,
      configurationPath: this.readString({
        key: "configurationPath",
        options: record,
      }),
      inputs: this.readInputs(record),
      measureTargetName:
        this.readString({ key: "measureTargetName", options: record }) ??
        DEFAULT_MEASURE_TARGET_NAME,
      projectConfigurationPath,
    };
  }
}
