import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { NxService } from "@codebase/processes";

import { shortenReport } from "../../comment-comparison.constants";

import {
  NO_AFFECTED_PROJECT_MESSAGE,
  NORMALIZATION_TARGET,
  notComparedMessage,
  SCHEMA_ONLY_NOTE,
} from "./compare-normalization.constants";

import type { Environment } from "../../../../integration.types";
import type {
  CompareNormalizationArguments,
  CompareNormalizationOutcome,
} from "./compare-normalization.types";

/**
 * Checks each database project a branch affects, and joins what changed. The
 * checks run one at a time, because they read the production database.
 */
@Injectable()
export class CompareNormalizationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly nx: NxService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A project's section, empty when nothing changed, or undefined when its check failed. */
  private check(
    project: string,
    folder: string,
    isSchemaOnly: boolean,
  ): string | undefined {
    // Absolute, because the check runs in its project's folder.
    const file = path.resolve(folder, `${project}.md`);
    const { status } = this.nx.run(
      [
        "run",
        `${project}:${NORMALIZATION_TARGET}:check`,
        // Nx hides a task's output away from CI otherwise, and with it why a check failed.
        "--output-style=static",
        "--",
        "--output-comparison",
        file,
        ...(isSchemaOnly ? ["--schema-only"] : []),
      ],
      { output: "inherit" },
    );

    // A check that passes always writes the file, so a missing one compared nothing.
    return status === 0 && fs.existsSync(file)
      ? fs.readFileSync(file, "utf8").trim()
      : undefined;
  }

  /** Joins the sections within the limit, undefined when none of it fits. */
  private render(
    sections: readonly string[],
    isSchemaOnly: boolean,
    maximumCharacters = Number.POSITIVE_INFINITY,
  ): string | undefined {
    if (sections.length === 0) {
      return "";
    }

    // The delivered file ends with a line break.
    const limit = maximumCharacters - 1;
    const report = shortenReport(
      [...(isSchemaOnly ? [SCHEMA_ONLY_NOTE] : []), ...sections].join("\n\n"),
      limit,
    );

    return report.length > limit ? undefined : report;
  }

  // 🌎 Public Methods

  /** Compares every affected project, going on past one whose check fails. */
  public compare({
    base,
    head,
    maximumCharacters,
  }: CompareNormalizationArguments): CompareNormalizationOutcome {
    const projects = this.nx.listAffected({
      base,
      head,
      target: NORMALIZATION_TARGET,
    });

    if (projects.length === 0) {
      return {
        exitCode: 0,
        lines: [NO_AFFECTED_PROJECT_MESSAGE],
        markdown: "",
      };
    }

    const isSchemaOnly =
      this.configService.get("NORMALIZATION_SCHEMA_ONLY", { infer: true }) ===
      "true";
    const folder = fs.mkdtempSync(
      path.join(
        this.configService.get("RUNNER_TEMP", { infer: true }) || os.tmpdir(),
        "compare-normalization-",
      ),
    );

    try {
      const checked = projects.map(({ name }) => ({
        name,
        section: this.check(name, folder, isSchemaOnly),
      }));
      const failed = checked.filter(({ section }) => section === undefined);

      return {
        exitCode: failed.length === 0 ? 0 : 1,
        lines: failed.map(({ name }) => notComparedMessage(name)),
        markdown: this.render(
          checked.flatMap(({ section }) => section || []),
          isSchemaOnly,
          maximumCharacters,
        ),
      };
    } finally {
      fs.rmSync(folder, { force: true, recursive: true });
    }
  }
}
