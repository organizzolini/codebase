import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import { ReleaseGroupService } from "../release-group/release-group.service";

import {
  DEFAULT_PUSH_RETRY_DELAY,
  noBaselineMessage,
  PUSH_ATTEMPTS,
  pushingTagsMessage,
  REFS_PER_PUSH,
  RELEASED_COMMIT_TRAILER,
  retryingMessage,
  UNRELEASED_VERSION,
} from "./tag-packages.constants";

import type { Environment } from "../../deployment.types";
import type { ReleaseGroupMember } from "../release-group/release-group.types";

/**
 * Tags each newly versioned ic-suite package and pushes the tags.
 *
 * A package is newly versioned when its `<project>@<version>` tag is missing.
 * GitHub rejects pushes over 6 refs, so tags go 6 at a time, retrying a
 * rejected batch. The next run pushes any still missing.
 */
@Injectable()
export class TagPackagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly releaseGroupService: ReleaseGroupService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Makes an annotated tag on the given commit. */
  private createTag(tag: string, commit: string): void {
    const args = ["tag", "--annotate", tag, commit, "--message", tag];
    const { status } = this.execution.execute(["git", ...args], {
      output: "inherit",
    });

    if (status !== 0) {
      throw new Error(`❌ git ${args.join(" ")} exited ${String(status)}`);
    }
  }

  /** Finds the commit before the one that added a package's manifest. */
  private parentOfAddition(member: ReleaseGroupMember): string {
    const added = this.execution
      .requireSuccess(
        this.execution.execute([
          "git",
          "log",
          "--diff-filter=A",
          "--format=%H",
          "--",
          `${member.root}/package.json`,
        ]),
        "git log",
      )
      .split("\n")
      .findLast((line) => line !== "");
    const parent =
      added === undefined
        ? undefined
        : this.execution.execute([
            "git",
            "rev-parse",
            "--verify",
            "--quiet",
            `${added}^`,
          ]);

    if (parent?.status !== 0) {
      throw new Error(noBaselineMessage(member.project));
    }

    return parent.stdout.trim();
  }

  /** Pushes the given refs, trying again after a rejection. */
  private async pushWithRetries(
    references: readonly string[],
  ): Promise<number> {
    const delay = this.retryDelay();

    for (let attempt = 1; attempt < PUSH_ATTEMPTS; attempt += 1) {
      if (
        this.execution.execute(["git", "push", "origin", ...references], {
          output: "inherit",
        }).status === 0
      ) {
        return 0;
      }

      console.info(retryingMessage(delay));
      await new Promise((resolve) => {
        setTimeout(resolve, delay * 1000);
      });
    }

    return this.execution.execute(["git", "push", "origin", ...references], {
      output: "inherit",
    }).status;
  }

  /**
   * The merged commit a version was made for, which its release commit names,
   * since that commit itself still moves.
   */
  private releasedCommit(root: string, version: string): string {
    const released = this.execution
      .requireSuccess(
        this.execution.execute([
          "git",
          "log",
          "-1",
          `--format=%(trailers:key=${RELEASED_COMMIT_TRAILER})`,
          `--grep=^${RELEASED_COMMIT_TRAILER}: `,
          `-S"version": "${version}"`,
          "--",
          `${root}/package.json`,
        ]),
        "git log",
      )
      .replace(`${RELEASED_COMMIT_TRAILER}: `, "")
      .trim();

    return released === ""
      ? this.execution.requireVariable(
          "GITHUB_SHA",
          this.configService.get("GITHUB_SHA", { infer: true }),
        )
      : released;
  }

  /** Seconds between push attempts, which tests can shorten. */
  private retryDelay(): number {
    const configured = this.configService.get("PUSH_RETRY_DELAY", {
      infer: true,
    });

    return configured === undefined || configured === ""
      ? DEFAULT_PUSH_RETRY_DELAY
      : Number(configured);
  }

  /**
   * Tags each never-tagged package `<project>@0.0.0` on the commit before the
   * one that added it, so Nx's changelog starts there.
   */
  private tagBaselines(group: readonly ReleaseGroupMember[]): string[] {
    const tags: string[] = [];

    for (const member of group) {
      const { version } = this.releaseGroupService.readManifest(member.root);
      const existing = this.execution.requireSuccess(
        this.execution.execute(["git", "tag", "--list", `${member.project}@*`]),
        "git tag --list",
      );

      if (version !== UNRELEASED_VERSION || existing.trim() !== "") {
        continue;
      }

      const tag = `${member.project}@${UNRELEASED_VERSION}`;
      this.createTag(tag, this.parentOfAddition(member));
      tags.push(tag);
    }

    return tags;
  }

  /**
   * Tags every release-group package whose version has no tag yet.
   * A new package's hand-written `0.0.0` is never tagged as a release.
   */
  private tagNewVersions(group: readonly ReleaseGroupMember[]): string[] {
    const tags: string[] = [];

    for (const member of group) {
      const { version } = this.releaseGroupService.readManifest(member.root);
      const tag = `${member.project}@${version}`;

      if (
        version === UNRELEASED_VERSION ||
        this.execution.execute([
          "git",
          "rev-parse",
          "--quiet",
          "--verify",
          `refs/tags/${tag}`,
        ]).status === 0
      ) {
        continue;
      }

      this.createTag(tag, this.releasedCommit(member.root, version));
      tags.push(tag);
    }

    return tags;
  }

  // 🌎 Public Methods

  /**
   * Tags and pushes each newly versioned package. Returns the last rejected
   * push's code, or 0.
   */
  public async run(): Promise<number> {
    const group = this.releaseGroupService.readGroup();
    const tags = [...this.tagBaselines(group), ...this.tagNewVersions(group)];
    console.info(pushingTagsMessage(tags.length));

    for (let start = 0; start < tags.length; start += REFS_PER_PUSH) {
      const references = tags
        .slice(start, start + REFS_PER_PUSH)
        .map((tag) => `refs/tags/${tag}`);
      const status = await this.pushWithRetries(references);

      if (status !== 0) {
        return status;
      }
    }

    return 0;
  }
}
