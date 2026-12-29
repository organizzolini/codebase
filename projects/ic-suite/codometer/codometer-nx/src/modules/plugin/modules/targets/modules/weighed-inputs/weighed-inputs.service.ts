import path from "node:path";

import { Injectable } from "@nestjs/common";

import { GLOB_CHARACTERS } from "../../../../../weighed-files/weighed-files.constants";
import { WeighedFilesService } from "../../../../../weighed-files/weighed-files.service";

import type { PluginInput } from "../../../../../options/options.types";
import type { ListWeighedInputsArguments } from "./weighed-inputs.types";

/**
 * Hashes what a build measure weighs, built or as source, but never the report it writes there.
 */
@Injectable()
export class WeighedInputsService {
  // 🏗 Dependency Injection

  constructor(private readonly weighedFilesService: WeighedFilesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a glob starts from a folder the report is in. */
  private isAbove(glob: string, report: string): boolean {
    const folder = this.weighedFilesService.readFolder(glob);

    return folder === "." || report.startsWith(`${folder}/`);
  }

  /**
   * A glob without the report. Nx takes no `!` for another task's files, so a folder is split around each step to it.
   */
  private splitAround(glob: string, report: string | undefined): string[] {
    const folder = this.weighedFilesService.readFolder(glob);
    const isWhole = ["**", "**/*"].some(
      (rest) => path.posix.join(folder, rest) === glob,
    );

    if (
      report === undefined ||
      !isWhole ||
      !this.isAbove(glob, report) ||
      GLOB_CHARACTERS.test(report)
    ) {
      return [glob];
    }

    const steps = path.posix.relative(folder, report).split("/");

    return steps.flatMap((step, depth) => {
      const others = path.posix.join(
        folder,
        ...steps.slice(0, depth),
        `!(${step})`,
      );

      return [others, `${others}/**/*`];
    });
  }

  // 🌎 Public Methods

  /** The inputs of what is weighed and of the projects within, less the report. */
  list({ globs, nested, report }: ListWeighedInputsArguments): PluginInput[] {
    const within = nested.map((root) => `${root}/**/*`);
    const isExcluded =
      report !== undefined &&
      [...globs, ...within].some((glob) => this.isAbove(glob, report));

    return [
      ...globs.flatMap((glob): PluginInput[] => [
        ...this.splitAround(glob, report).map((part) => ({
          dependentTasksOutputFiles: part,
          transitive: true,
        })),
        `{workspaceRoot}/${glob}`,
      ]),
      ...within.map((glob) => `{workspaceRoot}/${glob}`),
      ...(isExcluded ? [`!{workspaceRoot}/${report}`] : []),
    ];
  }
}
