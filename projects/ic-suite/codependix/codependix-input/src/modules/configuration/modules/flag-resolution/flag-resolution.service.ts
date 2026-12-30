import {
  CHECK_BOUNDARIES,
  CHECK_NAMES,
  CHECK_REPORTS,
} from "@codependix/interface";
import { Injectable } from "@nestjs/common";

import { CHECK_SEPARATOR } from "../../configuration.constants";

import type {
  MeasureCommandOptions,
  RunMode,
  RunModeSelection,
} from "@codependix/interface";

/**
 * Reads the command line into what the run will do. Internal to this module, since
 * `ConfigurationService` is the one public way to ask. The `--check reports` spelling matches the
 * sibling CLIs, since a stale destination is one finding across all three.
 */
@Injectable()
export class FlagResolutionService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** States what `--check` accepts, in front of whatever went wrong. */
  private describeAcceptedCheckNames(problem: string): string {
    return `${problem}. It takes a comma-separated set drawn from ${CHECK_NAMES.map((name) => `"${name}"`).join(" and ")}, as in "--check ${CHECK_NAMES.join(CHECK_SEPARATOR)}".`;
  }

  /** The mode nothing was selected for, so an error path has one to return. */
  private emptyMode(): RunMode {
    return { checksBoundaries: false, checksReports: false, writes: false };
  }

  /**
   * Reads `--check` into the things the run fails on. A bare `--check` is refused: a gate that cannot
   * fail looks like protection.
   */
  private readCheckNames(
    value: string | true | undefined,
    errors: string[],
  ): Set<string> {
    if (value === undefined) {
      return new Set();
    }

    const names =
      value === true
        ? []
        : value
            .split(CHECK_SEPARATOR)
            .map((name) => name.trim())
            .filter((name) => name !== "");

    if (names.length === 0) {
      errors.push(this.describeAcceptedCheckNames("--check needs a value"));
      return new Set();
    }

    return this.validateCheckNames(names, errors);
  }

  /** Keeps the names `--check` knows and complains about the rest. */
  private validateCheckNames(names: string[], errors: string[]): Set<string> {
    const accepted = new Set<string>();

    for (const name of names) {
      if (CHECK_NAMES.includes(name)) {
        accepted.add(name);
        continue;
      }

      errors.push(
        this.describeAcceptedCheckNames(`--check does not accept "${name}"`),
      );
    }

    return accepted;
  }

  // 🌎 Public Methods

  /**
   * Reads the flags into what the run writes and fails on. Naming neither checks boundaries;
   * `--write --check reports` is refused.
   */
  public selectMode(options: MeasureCommandOptions): RunModeSelection {
    const errors: string[] = [];
    const names = this.readCheckNames(options.check, errors);
    const writes = options.write === true;

    if (errors.length > 0) {
      return { errors, mode: this.emptyMode() };
    }

    // Never `reports`: a committed graph is written on `main`, so a branch's is always stale.
    if (names.size === 0 && !writes) {
      names.add(CHECK_BOUNDARIES);
    }

    if (writes && names.has(CHECK_REPORTS)) {
      errors.push(
        `--write cannot be combined with --check ${CHECK_REPORTS}: an export cannot be stale in the run that just wrote it. Drop one of them, or run --write and --check ${CHECK_REPORTS} separately.`,
      );
    }

    return {
      errors,
      mode: {
        checksBoundaries: names.has(CHECK_BOUNDARIES),
        checksReports: names.has(CHECK_REPORTS),
        writes,
      },
    };
  }

  /**
   * Whether a run reads or rewrites its exports. `--check boundaries` alone touches no file, so it is
   * safe on a branch.
   */
  public touchesFiles(mode: RunMode): boolean {
    return mode.checksReports || mode.writes;
  }
}
