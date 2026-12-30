import { statSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import type { CompareRunOptions } from "../../../run/run.types";
import type { ReportChangesArguments } from "../../changes.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Reads what a `compare` run asks for, for every host of the report.
 */
@Injectable()
/* v8 ignore stop */
export class ComparisonService {
  // 🏗 Dependency Injection

  constructor(private readonly configurationService: ConfigurationService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reads `--baseline`, refusing a file. A folder that is not there holds no reports. */
  private readBaseline(
    value: unknown,
    workingDirectory: string,
  ): string | undefined {
    const baseline = this.configurationService.parseOptionalOption(value);
    const found =
      baseline === undefined
        ? undefined
        : statSync(path.resolve(workingDirectory, baseline), {
            throwIfNoEntry: false,
          });

    if (found?.isDirectory() === false) {
      throw new Error(
        `--baseline takes a folder of saved reports, not the file "${baseline}".`,
      );
    }

    return baseline;
  }

  /** Refuses a `--maximum-characters` that is not a positive whole number. */
  private refuseCharacterLimit(value: unknown): void {
    if (value === undefined) {
      return;
    }

    const text = typeof value === "string" ? value : "";

    if (!/^[1-9]\d*$/.test(text) || !Number.isSafeInteger(Number(text))) {
      throw new Error(
        `--maximum-characters takes a positive whole number, not "${text}".`,
      );
    }
  }

  // 🌎 Public Methods

  /** What to compare, refusing flags that cannot say it. */
  readArguments(options: CompareRunOptions): ReportChangesArguments {
    const { base, head } = options;
    const configurationPath = this.configurationService.parseOptionalOption(
      options.config,
    );

    if (base !== undefined && (typeof base !== "string" || base === "")) {
      throw new Error("--base needs a ref.");
    }

    if (head !== undefined && (typeof head !== "string" || head === "")) {
      throw new Error("--head needs a ref.");
    }

    if (configurationPath === undefined) {
      throw new Error(
        "--config is required, naming the configuration that declares `changes`.",
      );
    }

    this.refuseCharacterLimit(options.maximumCharacters);

    const workingDirectory = path.resolve(
      this.configurationService.parseDirectoryOption(options.directory),
    );

    return {
      base,
      baselineDirectory: this.readBaseline(options.baseline, workingDirectory),
      // Read from where the command runs, not from `--directory`.
      configurationPath: path.resolve(configurationPath),
      head,
      workingDirectory,
    };
  }
}
