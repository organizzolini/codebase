import path from "node:path";

import { ConfigurationService } from "@coinagerie/configuration";
import { DeliveryService } from "@coinagerie/output";
import { VocabularyService } from "@coinagerie/vocabulary";
import { Injectable } from "@nestjs/common";

import { REPORT_MARK } from "./check.constants";

import type {
  CheckVerdict,
  Difference,
  RunCheckArguments,
  Written,
} from "./check.types";
import type { ResolvedCoinagerieConfiguration } from "@coinagerie/configuration";

/**
 * Judges or rewrites one project's glossaries in this process, as the
 * `coinagerie` command does for the working directory.
 *
 * A project that cannot be read, collected, or compared fails with its reason
 * instead of throwing, so one failure does not sink the other batch verdicts.
 */
@Injectable()
export class CheckService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly vocabularyService: VocabularyService,
    private readonly deliveryService: DeliveryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Checks or writes every destination against the collected words. */
  private deliver(args: {
    configuration: ResolvedCoinagerieConfiguration;
    mode: RunCheckArguments["mode"];
    words: string[];
    workspaceRoot: string;
  }): CheckVerdict {
    const { configuration, mode, words, workspaceRoot } = args;
    const destinations = configuration.outputs;

    if (destinations.length === 0) {
      return {
        ok: false,
        report: `${REPORT_MARK} Found no glossary destination to ${mode}: ${path.relative(workspaceRoot, configuration.configurationPath)}`,
      };
    }

    return mode === "write"
      ? this.reportWritten({
          results: this.deliveryService.write({ destinations, words }),
          workspaceRoot,
        })
      : this.judgeDifferences({
          differences: this.deliveryService.check({ destinations, words }),
          workspaceRoot,
        });
  }

  /**
   * Judges a check: it passes when no destination has a missing or stale word,
   * and otherwise names each destination that has, with its words.
   */
  private judgeDifferences(args: {
    differences: readonly Difference[];
    workspaceRoot: string;
  }): CheckVerdict {
    const disagreeing = args.differences.filter(
      ({ missing, stale }) => missing.length > 0 || stale.length > 0,
    );

    return {
      ok: disagreeing.length === 0,
      report: disagreeing
        .map(
          ({ missing, path: file, stale }) =>
            `${REPORT_MARK} Found a glossary out of step with the code: ${path.relative(args.workspaceRoot, file)}\n  missing: ${missing.join(", ")}\n  stale: ${stale.join(", ")}`,
        )
        .join("\n"),
    };
  }

  /** Reports a write, naming only the files it changed. A write cannot fail. */
  private reportWritten(args: {
    results: readonly Written[];
    workspaceRoot: string;
  }): CheckVerdict {
    return {
      ok: true,
      report: args.results
        .filter(({ written }) => written)
        .map(
          ({ path: file }) =>
            `${REPORT_MARK} Wrote the glossary: ${path.relative(args.workspaceRoot, file)}`,
        )
        .join("\n"),
    };
  }

  // 🌎 Public Methods

  /** Runs one project's check or write, failing with the reason on any fault. */
  public async run(args: RunCheckArguments): Promise<CheckVerdict> {
    try {
      const configuration = await this.configurationService.loadConfiguration({
        configurationPath: args.projectConfigurationPath,
        overrides: {},
        rootDirectory: args.directory,
        workingDirectory: args.directory,
      });
      const words = await this.vocabularyService.collect(configuration);

      return this.deliver({
        configuration,
        mode: args.mode,
        words,
        workspaceRoot: args.workspaceRoot,
      });
    } catch (error) {
      return {
        ok: false,
        report: `${REPORT_MARK} Could not ${args.mode} ${path.relative(args.workspaceRoot, args.directory)}: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }
}
