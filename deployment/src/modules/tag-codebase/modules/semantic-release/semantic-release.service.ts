import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import semanticRelease from "semantic-release";

import { ExecutionService } from "@codebase/processes";

import {
  aggregateFailureSchema,
  localRepositoryEnvironment,
  RELEASE_CONFIGURATION_PATH,
  releaseConfigurationSchema,
} from "./semantic-release.constants";

import type {
  NextRelease,
  ReleaseConfiguration,
} from "./semantic-release.types";

/**
 * Asks semantic-release for the next version and its notes, and makes nothing.
 *
 * It refuses a commit behind the remote, so git is told this checkout is the
 * remote. Options go through its API, since only that takes `plugins` from
 * another file.
 */
@Injectable()
export class SemanticReleaseService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  private readonly requireFromCurrentModule = createRequire(import.meta.url);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Says what failed, listing each failure an aggregate gathers. */
  private describeFailure(error: unknown): string {
    const aggregate = aggregateFailureSchema.safeParse(error);

    return aggregate.success
      ? aggregate.data.errors
          .map((failure) => this.describeFailure(failure))
          .join("\n")
      : this.execution.describeError(error);
  }

  /** Reads the release configuration under `cwd`, or throws why it cannot. */
  private loadConfiguration(cwd: string): ReleaseConfiguration {
    return releaseConfigurationSchema.parse(
      this.requireFromCurrentModule(
        path.join(cwd, RELEASE_CONFIGURATION_PATH),
      ) as unknown,
    );
  }

  // 🌎 Public Methods

  /**
   * Says what semantic-release would release next, or nothing when no commit
   * asks for a release. Throws every failure it gathers.
   */
  public async readNextRelease(): Promise<NextRelease | undefined> {
    const cwd = process.cwd();

    try {
      const configuration = this.loadConfiguration(cwd);
      const result = await semanticRelease(
        { ...configuration, dryRun: true },
        {
          cwd,
          env: {
            ...process.env,
            ...localRepositoryEnvironment(cwd, configuration.repositoryUrl),
          },
        },
      );

      return result === false
        ? undefined
        : {
            notes: result.nextRelease.notes ?? "",
            version: result.nextRelease.version,
          };
    } catch (error: unknown) {
      throw new Error(this.describeFailure(error), { cause: error });
    }
  }
}
