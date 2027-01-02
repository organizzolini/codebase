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
  notComparedNote,
} from "./compare-normalization.constants";

import type { Environment } from "../../../../integration.types";
import type {
  CompareNormalizationArguments,
  CompareNormalizationOutcome,
} from "./compare-normalization.types";

/**
 * Compares each database project a branch affects, and joins what changed. They
 * run one at a time, because they read the production database.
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

  /** A project's section, empty when nothing changed, or undefined when it could not be compared. */
  private compareProject(
    project: string,
    folder: string,
    { base, head }: Pick<CompareNormalizationArguments, "base" | "head">,
  ): string | undefined {
    // Absolute, because the target runs in its project's folder.
    const file = path.resolve(folder, `${project}.md`);
    const { status } = this.nx.run(
      [
        "run",
        `${project}:${NORMALIZATION_TARGET}`,
        // Nx hides a task's output away from CI otherwise, and with it why it failed.
        "--output-style=static",
        "--",
        `--base=${base}`,
        ...(head === undefined ? [] : [`--head=${head}`]),
        `--output=${file}`,
      ],
      { output: "inherit" },
    );

    // A run that passes always writes the file, so a missing one compared nothing.
    return status === 0 && fs.existsSync(file)
      ? fs.readFileSync(file, "utf8").trim()
      : undefined;
  }

  /** Joins the sections within the limit, undefined when none of it fits. */
  private render(
    sections: readonly string[],
    maximumCharacters = Number.POSITIVE_INFINITY,
  ): string | undefined {
    if (sections.length === 0) {
      return "";
    }

    // The delivered file ends with a line break.
    const limit = maximumCharacters - 1;
    const report = shortenReport(sections.join("\n\n"), limit);

    return report.length > limit ? undefined : report;
  }

  // 🌎 Public Methods

  /** Compares every affected project, going on past one that fails. */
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

    const folder = fs.mkdtempSync(
      path.join(
        this.configService.get("RUNNER_TEMP", { infer: true }) || os.tmpdir(),
        "compare-normalization-",
      ),
    );

    try {
      const compared = projects.map(({ name }) => ({
        name,
        section: this.compareProject(name, folder, { base, head }),
      }));
      const failed = compared.filter(({ section }) => section === undefined);

      return {
        exitCode: failed.length === 0 ? 0 : 1,
        lines: failed.map(({ name }) => notComparedMessage(name)),
        markdown: this.render(
          // First, where no shortening can take them.
          [
            ...failed.map(({ name }) => notComparedNote(name)),
            ...compared.flatMap(({ section }) => section || []),
          ],
          maximumCharacters,
        ),
      };
    } finally {
      fs.rmSync(folder, { force: true, recursive: true });
    }
  }
}
