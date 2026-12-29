import { createHash } from "node:crypto";
import path from "node:path";

import {
  InstanceDiscoveryService,
  TemplateDiscoveryService,
} from "@conformetry/core";
import { Injectable } from "@nestjs/common";

import {
  ConfigurationSourcesService,
  TaskOutputsService,
} from "@codebase/processes";

import { DEFAULT_OUTPUT_PATH } from "../../../generator/generator.constants";

import {
  CONTENT_HASH_SOURCE,
  FILES_PER_COMMAND,
} from "./cache-inputs.constants";

import type {
  InferredInput,
  ListCacheInputsArguments,
  ListInstanceInputsArguments,
} from "./cache-inputs.types";

/**
 * Lists what must change for a validation to run again: everything the executor reads.
 *
 * A file input is what `nx affected` follows. Nx hashes no file that is ignored or outside the workspace as one, so a command's output hashes those.
 */
@Injectable()
export class CacheInputsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationSourcesService: ConfigurationSourcesService,
    private readonly instanceDiscoveryService: InstanceDiscoveryService,
    private readonly taskOutputsService: TaskOutputsService,
    private readonly templateDiscoveryService: TemplateDiscoveryService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the command that digests a seed with files and folders.
   *
   * A Node program runs everywhere; base64 keeps paths out of the shell.
   */
  private buildHashCommand(locations: readonly string[], seed = ""): string {
    const program = CONTENT_HASH_SOURCE.replace("LOCATIONS", () =>
      JSON.stringify(locations),
    ).replace("SEED", () => JSON.stringify(seed));
    const encoded = Buffer.from(program).toString("base64");

    return `node -e 'eval(Buffer.from("${encoded}","base64").toString())'`;
  }

  /** Whether the file is in a project beneath the one, which Nx then hashes it for instead. */
  private isInNestedProject(
    file: string,
    projectRoot: string,
    projectRoots: readonly string[],
  ): boolean {
    return projectRoots.some(
      (root) =>
        root !== projectRoot &&
        file.startsWith(`${root}/`) &&
        (projectRoot === "." || root.startsWith(`${projectRoot}/`)),
    );
  }

  // 🌎 Public Methods

  /**
   * What any project's validation reads, but for instances outside its own files.
   *
   * Never the `default` input, which a workspace may narrow.
   */
  public list(args: ListCacheInputsArguments): InferredInput[] {
    const sources = this.configurationSourcesService
      .list(args.configurationPath)
      // Relative, so that machines sharing a cache name the same files.
      .map((file) =>
        path.relative(args.workspaceRoot, file).replaceAll("\\", "/"),
      );
    const folders = [
      DEFAULT_OUTPUT_PATH,
      ...new Set(
        args.configuration.generators.map(({ templatePath }) => templatePath),
      ),
    ];

    return [
      "{projectRoot}/**/*",
      ...sources
        .filter((file) => !file.startsWith("../"))
        .map((file) => `{workspaceRoot}/${file}`),
      ...folders.map((folder) => `{workspaceRoot}/${folder}/**/*`),
      {
        runtime: this.buildHashCommand(
          [...sources, ...folders],
          createHash("sha256")
            .update(JSON.stringify(args.expectedPlugin))
            .digest("base64"),
        ),
      },
    ];
  }

  /**
   * Each project's instance files that Nx does not hash for it.
   *
   * Asked for all projects at once, since each question starts git.
   */
  public listOfInstances(
    args: ListInstanceInputsArguments,
  ): Map<string, InferredInput[]> {
    const templates = this.templateDiscoveryService.collectTemplates({
      configuration: args.configuration,
      workingDirectory: args.workspaceRoot,
    });
    const filesByProject = [...args.instances].map(
      ([projectRoot, instances]) => ({
        files: this.instanceDiscoveryService
          .findDescribedFiles({ instances, templates })
          .map((file) =>
            path.relative(args.workspaceRoot, file).replaceAll("\\", "/"),
          ),
        projectRoot,
      }),
    );
    const ignored = this.taskOutputsService.listIgnored(
      filesByProject.flatMap(({ files }) => files),
      args.workspaceRoot,
    );

    return new Map(
      filesByProject.map(({ files, projectRoot }) => {
        const remaining = files.filter(
          (file) =>
            ignored.files.has(file) ||
            this.isInNestedProject(file, projectRoot, args.projectRoots),
        );
        const commandCount = Math.ceil(remaining.length / FILES_PER_COMMAND);

        return [
          projectRoot,
          Array.from({ length: commandCount }, (_command, index) => ({
            runtime: this.buildHashCommand(
              remaining.slice(
                index * FILES_PER_COMMAND,
                (index + 1) * FILES_PER_COMMAND,
              ),
            ),
          })),
        ];
      }),
    );
  }
}
