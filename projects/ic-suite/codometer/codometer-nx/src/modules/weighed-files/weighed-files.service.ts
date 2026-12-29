import path from "node:path";

import { InputsService } from "@codometer/core";
import { ConfigurationService, DEFAULT_INPUT_NAME } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { TaskOutputsService } from "@codebase/processes";

import { GLOB_CHARACTERS, InputNotBuiltError } from "./weighed-files.constants";

import type {
  CheckBuiltArguments,
  ListGlobsArguments,
  NotBuiltFile,
} from "./weighed-files.types";
import type { ResolvedCodometerInput } from "@codometer/input";

/**
 * Says what a configuration weighs beside its source, which Nx can neither hash nor trust unless a task before writes it.
 */
@Injectable()
export class WeighedFilesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly inputsService: InputsService,
    private readonly taskOutputsService: TaskOutputsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The first glob of an input that matches no file, where no output could hold one. Only a size needs one. */
  private findNeverBuilt(
    input: ResolvedCodometerInput,
    { outputs, projectRoot, workspaceRoot }: CheckBuiltArguments,
  ): NotBuiltFile | undefined {
    if (!input.analyses.includes("size")) return undefined;

    const globs = this.listGlobs({
      inputs: [input],
      projectRoot,
      workspaceRoot,
    });

    const [file] = globs;
    const isBuilt = globs.some((glob) =>
      outputs.some((output) => this.overlaps(glob, output)),
    );

    return isBuilt || file === undefined
      ? undefined
      : { file, problem: undefined };
  }

  /** A file, or a glob matching none, that an input measures and no output holds. */
  private findNotBuilt(
    input: ResolvedCodometerInput,
    written: ReadonlySet<string>,
    args: CheckBuiltArguments,
  ): NotBuiltFile | undefined {
    const { projectRoot, workspaceRoot } = args;
    const files = this.inputsService
      .matchFiles({
        input,
        workingDirectory: path.join(workspaceRoot, projectRoot),
      })
      .flatMap((file) => {
        const weighed = path.posix.join(projectRoot, file);

        return written.has(weighed) ? [] : weighed;
      });

    return files.length === 0
      ? this.findNeverBuilt(input, args)
      : this.findOld(files, args);
  }

  /** A file no output holds. Nx hashes one that is not ignored, so its age is no matter. */
  private findOld(
    files: readonly string[],
    { outputs, workspaceRoot }: CheckBuiltArguments,
  ): NotBuiltFile | undefined {
    const notWritten = files.filter(
      (file) => !outputs.some((output) => this.holds(output, file)),
    );
    const { files: ignored, problem } = this.taskOutputsService.listIgnored(
      notWritten,
      workspaceRoot,
    );

    const [file] = ignored;

    return file === undefined ? undefined : { file, problem };
  }

  /** Whether an output, a path or a glob of files or folders, holds a file. */
  private holds(output: string, file: string): boolean {
    return (
      this.isWithin(file, output) ||
      path.posix.matchesGlob(file, output) ||
      path.posix.matchesGlob(file, `${output}/**`)
    );
  }

  /** Whether a path is a folder or sits beneath it. */
  private isWithin(file: string, folder: string): boolean {
    return folder === "." || file === folder || file.startsWith(`${folder}/`);
  }

  /** Whether two globs start in the same branch of the tree. */
  private overlaps(left: string, right: string): boolean {
    const [one, other] = [left, right].map((glob) => this.readFolder(glob));

    return (
      one !== undefined &&
      other !== undefined &&
      (this.isWithin(one, other) || this.isWithin(other, one))
    );
  }

  // 🌎 Public Methods

  /** Refuses a configuration that weighs what no task before this one wrote. */
  async checkBuilt(args: CheckBuiltArguments): Promise<void> {
    const { inputs, outputs } =
      await this.configurationService.loadConfiguration({
        configurationPath: args.configurationPath,
      });
    // No run measures a report it writes.
    const written = new Set(
      outputs.map((output) =>
        path.posix.join(args.projectRoot, output.path ?? ""),
      ),
    );

    for (const input of inputs) {
      const notBuilt =
        input.name === DEFAULT_INPUT_NAME
          ? undefined
          : this.findNotBuilt(input, written, args);

      if (notBuilt !== undefined) {
        throw new InputNotBuiltError(input.name, notBuilt);
      }
    }
  }

  /** The globs of every input beside the source, from the workspace root. */
  listGlobs({
    inputs,
    projectRoot,
    workspaceRoot,
  }: ListGlobsArguments): string[] {
    return inputs
      .filter(({ name }) => name !== DEFAULT_INPUT_NAME)
      .flatMap(({ directory, include }) =>
        include.map((glob) =>
          path.posix.relative(
            workspaceRoot,
            path.posix.resolve(workspaceRoot, projectRoot, directory, glob),
          ),
        ),
      );
  }

  /** The folder a glob starts from: its segments before the first that is no plain name. */
  readFolder(glob: string): string {
    const segments = glob.split("/");
    const index = segments.findIndex((segment) =>
      GLOB_CHARACTERS.test(segment),
    );

    return (
      (index === -1 ? segments : segments.slice(0, index)).join("/") || "."
    );
  }
}
