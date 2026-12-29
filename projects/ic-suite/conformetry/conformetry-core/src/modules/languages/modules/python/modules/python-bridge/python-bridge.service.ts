import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { DifferencesService } from "../../../differences/differences.service";
import { ScoringService } from "../../../scoring/scoring.service";

import {
  DEFAULT_BRIDGE_WEIGHT,
  PYTHON_BRIDGE_PROGRAM,
  PYTHON_ROOT_VARIABLE,
  PYTHON_UNAVAILABLE_FIX,
} from "./python-bridge.constants";

import type { DocumentValidationResult } from "../../../../languages.types";
import type {
  PythonBridgeError,
  PythonBridgeResponse,
  RunPythonBridgeArguments,
} from "./python-bridge.types";
import type { ConformetryDifference } from "@conformetry/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Runs Python conformance checks through the Python interpreter.
 *
 * Python's syntax tree is only available from Python, so structural checks shell
 * out to a small module shipped in this package. The subprocess is synchronous,
 * since its callers are.
 */
@Injectable()
/* v8 ignore stop */
export class PythonBridgeService {
  // 🏗 Dependency Injection

  constructor(
    private readonly errorsService: DifferencesService,
    private readonly scoringService: ScoringService,
  ) {}

  // 🔐 Private Fields

  /** Directory of the `python` package, which ships beside the built code. */
  private readonly pythonRootPath = path.join(
    path.dirname(
      createRequire(import.meta.url).resolve("@conformetry/core/package.json"),
    ),
    "src",
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Wraps a bridge failure as a reportable error rather than throwing.
   *
   * The instance fails whatever its score, as the file went unchecked.
   */
  private buildBridgeError(message: string): DocumentValidationResult {
    return {
      differences: [
        {
          differenceType: "unchecked",
          fix: PYTHON_UNAVAILABLE_FIX,
          language: "python",
          message,
        },
      ],
      totalWeight: 1,
    };
  }

  /** Reads the optional location fields, omitting any the bridge left out. */
  private readLocations(
    error: PythonBridgeError,
  ): Partial<ConformetryDifference> {
    const instanceColumn = this.readNumber(error, "instance_column");
    const instanceLine = this.readNumber(error, "instance_line");
    const templateColumn = this.readNumber(error, "template_column");
    const templateLine = this.readNumber(error, "template_line");

    return {
      ...(instanceColumn === undefined ? {} : { instanceColumn }),
      ...(instanceLine === undefined ? {} : { instanceLine }),
      ...(templateColumn === undefined ? {} : { templateColumn }),
      ...(templateLine === undefined ? {} : { templateLine }),
    };
  }

  /** Narrows an untrusted numeric field from the bridge payload. */
  private readNumber(
    error: PythonBridgeError,
    key: string,
  ): number | undefined {
    const value = error[key];

    return typeof value === "number" ? value : undefined;
  }

  /** Narrows an untrusted string field from the bridge payload. */
  private readString(
    error: PythonBridgeError,
    key: string,
  ): string | undefined {
    const value = error[key];

    return typeof value === "string" ? value : undefined;
  }

  /** Reads the optional expected and actual values. */
  private readValues(error: PythonBridgeError): Partial<ConformetryDifference> {
    const actual = this.readString(error, "actual");
    const expected = this.readString(error, "expected");

    return {
      ...(actual === undefined ? {} : { actual }),
      ...(expected === undefined ? {} : { expected }),
    };
  }

  /** Maps one snake_case bridge error onto the shared error shape. */
  private toConformetryDifference(
    error: PythonBridgeError,
  ): ConformetryDifference {
    return {
      ...this.readValues(error),
      ...this.readLocations(error),
      differenceType: this.errorsService.resolveDifferenceType(
        error["difference_type"],
      ),
      fix: this.readString(error, "fix") ?? "Fix the conformance issue.",
      language:
        this.errorsService.resolveErrorLanguage(error["language"]) ?? "python",
      message:
        this.readString(error, "message") ?? "Python conformance issue found.",
      weight: this.readNumber(error, "weight") ?? DEFAULT_BRIDGE_WEIGHT,
    };
  }

  // 🌎 Public Methods

  /**
   * Compares one Python source against its rendered template.
   *
   * Bridge failures become reported differences, so one broken file does not abort the run.
   */
  public validatePythonSource(
    args: RunPythonBridgeArguments,
  ): DocumentValidationResult {
    const { python, ...document } = args;
    // Through a shell, since the command may hold arguments of its own.
    const result = spawnSync(
      `${python.command} -c "${PYTHON_BRIDGE_PROGRAM}"`,
      {
        cwd: python.workingDirectory,
        encoding: "utf8",
        env: { ...process.env, [PYTHON_ROOT_VARIABLE]: this.pythonRootPath },
        input: JSON.stringify(document),
        shell: true,
      },
    );

    if (result.error !== undefined) {
      return this.buildBridgeError(
        `Could not run ${python.command}: ${result.error.message}`,
      );
    }

    if (result.status !== 0) {
      return this.buildBridgeError(
        `Could not check Python with ${python.command}, which exited with status ${String(result.status)}: ${result.stderr || result.stdout}`,
      );
    }

    try {
      const payload = JSON.parse(result.stdout) as PythonBridgeResponse;
      const differences = payload.differences.map((error) => {
        return this.toConformetryDifference(error);
      });

      return {
        differences,
        totalWeight:
          typeof payload.total_weight === "number"
            ? payload.total_weight
            : // A bridge that reported findings but no total is broken in a
              // way that would otherwise inflate the score to 1; charge the
              // findings against themselves instead.
              this.scoringService.sumWeights(differences),
      };
    } catch {
      return this.buildBridgeError(
        "Python validator returned output that could not be parsed.",
      );
    }
  }
}
