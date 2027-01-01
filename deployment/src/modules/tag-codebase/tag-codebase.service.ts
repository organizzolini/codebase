import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import { PENDING_REFERENCE } from "../land-commit/modules/land-release/land-release.constants";
import { LandReleaseService } from "../land-commit/modules/land-release/land-release.service";
import { ReleaseGroupService } from "../release-group/release-group.service";

import { SemanticReleaseService } from "./modules/semantic-release/semantic-release.service";
import {
  CHANGELOG_FILE,
  CHANGELOG_TITLE,
  NOTHING_MESSAGE,
  RELEASE_HEADING,
  releaseCommitMessage,
  RELEASED_FILE_PATTERNS,
} from "./tag-codebase.constants";

import type { Environment } from "../../deployment.types";
import type { NextRelease } from "./modules/semantic-release/semantic-release.types";
import type { TagCodebaseOptions } from "./tag-codebase.types";

/**
 * Makes the one `chore(release)` commit that carries a release's versions,
 * changelogs and image tags, and the codebase's own tag and GitHub release.
 *
 * The tag goes on the merged commit, since the release commit still has to land.
 */
@Injectable()
export class TagCodebaseService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly landReleaseService: LandReleaseService,
    private readonly releaseGroupService: ReleaseGroupService,
    private readonly semanticReleaseService: SemanticReleaseService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Commits what the release steps wrote, or reports that they wrote nothing. */
  private commitReleasedFiles(message: string): boolean {
    const files = RELEASED_FILE_PATTERNS.flatMap((pattern) =>
      fs.globSync(pattern, { cwd: process.cwd() }).toSorted(),
    );

    this.execution.executeOrThrow(["git", "add", "--", ...files]);

    if (
      this.execution.execute(["git", "diff", "--cached", "--quiet"]).status ===
      0
    ) {
      return false;
    }

    this.execution.executeOrThrow([
      "env",
      "HUSKY=0",
      "git",
      "commit",
      "--quiet",
      "--message",
      message,
    ]);

    return true;
  }

  /**
   * Makes the GitHub release of the codebase's version unless it exists, which
   * completes a run that stopped just before it.
   */
  private ensureGithubRelease(): void {
    const repository = this.requireVariable("GITHUB_REPOSITORY");
    const { version } = this.releaseGroupService.readManifest(".");
    const tag = `v${version}`;
    const found = this.execution.execute([
      "gh",
      "api",
      "--silent",
      `repos/${repository}/releases/tags/${tag}`,
    ]);

    if (found.status === 0) return;

    this.execution.executeOrThrow([
      "gh",
      "api",
      "--silent",
      `repos/${repository}/releases`,
      "--raw-field",
      `tag_name=${tag}`,
      "--raw-field",
      `name=${tag}`,
      "--raw-field",
      `body=${this.readNewestNotes()}`,
    ]);
    console.info(`🔖 Released ${tag}`);
  }

  /**
   * Pushes the release commit to the pending ref with the codebase's tag,
   * so neither is ever there without the other.
   */
  private pushRelease(merged: string, next: NextRelease | undefined): void {
    const references = [`+HEAD:${PENDING_REFERENCE}`];

    if (next !== undefined) {
      const tag = `v${next.version}`;

      this.execution.executeOrThrow(["git", "tag", tag, merged]);
      references.push(`refs/tags/${tag}`);
    }

    this.execution.executeOrThrow([
      "env",
      "HUSKY=0",
      "git",
      "push",
      "--atomic",
      "origin",
      ...references,
    ]);
  }

  /** The newest release's notes, as the changelog holds them. */
  private readNewestNotes(): string {
    const changelog = fs.readFileSync(
      path.join(process.cwd(), CHANGELOG_FILE),
      "utf8",
    );

    return (changelog.split(RELEASE_HEADING)[1] ?? "").trim();
  }

  /** Reads a variable the workflow sets, or fails naming it. */
  private requireVariable(name: "GITHUB_REPOSITORY" | "GITHUB_SHA"): string {
    return this.execution.requireVariable(
      name,
      this.configService.get(name, { infer: true }),
    );
  }

  /** Writes the codebase's version, and its notes above the earlier ones. */
  private writeRelease({ notes, version }: NextRelease): void {
    const manifestFile = path.join(process.cwd(), "package.json");
    const changelogFile = path.join(process.cwd(), CHANGELOG_FILE);
    const current = this.releaseGroupService.readManifest(".").version;
    const manifest = fs.readFileSync(manifestFile, "utf8");
    const earlier = fs
      .readFileSync(changelogFile, "utf8")
      .slice(CHANGELOG_TITLE.length)
      .trim();

    fs.writeFileSync(
      manifestFile,
      manifest.replace(
        `\n  "version": "${current}"`,
        `\n  "version": "${version}"`,
      ),
    );
    fs.writeFileSync(
      changelogFile,
      `${CHANGELOG_TITLE}\n\n${notes.trim()}\n\n${earlier}\n`,
    );
  }

  // 🌎 Public Methods

  /**
   * Commits, tags and releases the codebase, then lands the commit if the merge
   * queue is empty. A dry run only previews.
   */
  public async run(options: TagCodebaseOptions = {}): Promise<number> {
    const next = await this.semanticReleaseService.readNextRelease();

    if (options.dryRun === true) return 0;

    const merged = this.requireVariable("GITHUB_SHA");

    // The version before this one, whose run may have stopped just short of it.
    this.ensureGithubRelease();

    if (next !== undefined) this.writeRelease(next);

    if (this.commitReleasedFiles(releaseCommitMessage(merged, next?.version))) {
      this.pushRelease(merged, next);
    } else {
      console.info(NOTHING_MESSAGE);
    }

    if (next !== undefined) this.ensureGithubRelease();

    this.landReleaseService.tryToLand();

    return 0;
  }
}
