import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ProcessRunnerService } from "../process-runner/process-runner.service";
import { requireSuccess } from "../process-runner/process-runner.utilities";
import { ReleaseGroupService } from "../release-group/release-group.service";

import {
  bumpedMessage,
  IMAGE_BUILD_PATHS,
  IMAGE_COMPOSE_FILE,
  noVersionLineMessage,
} from "./image-build-files.constants";

import type { ReleaseGroupMember } from "../release-group/release-group.types";

/**
 * Patch-bumps every image whose shared build files changed since its last tag.
 *
 * Nx release versions a project when a commit touches it or a project it
 * depends on, and the Dockerfile every image builds from belongs to none of
 * them, so a change to it would otherwise ship no new image.
 */
@Injectable()
export class ImageBuildFilesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly processRunner: ProcessRunnerService,
    private readonly releaseGroupService: ReleaseGroupService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a commit since `tag` touched the shared build files. */
  private buildFilesChangedSince(tag: string): boolean {
    return (
      requireSuccess(
        this.processRunner.capture("git", [
          "log",
          "-1",
          "--format=%H",
          `${tag}..HEAD`,
          "--",
          ...IMAGE_BUILD_PATHS,
        ]),
        "git log",
      ).trim() !== ""
    );
  }

  /** The highest `<project>@<version>` tag, or none for a project never tagged. */
  private latestTag(project: string): string | undefined {
    return requireSuccess(
      this.processRunner.capture("git", [
        "tag",
        "--list",
        `${project}@*`,
        "--sort=-v:refname",
      ]),
      "git tag --list",
    )
      .split("\n")
      .find((line) => line !== "");
  }

  /** Writes the next patch version into the manifest, keeping its formatting. */
  private writePatchBump(member: ReleaseGroupMember, version: string): string {
    const [major = "0", minor = "0", patch = "0"] = version.split(".");
    const next = `${major}.${minor}.${String(Number(patch) + 1)}`;
    const file = path.resolve(member.root, "package.json");
    const manifest = fs.readFileSync(file, "utf8");
    const bumped = manifest.replace(/("version":\s*")[^"]+(")/v, `$1${next}$2`);

    if (bumped === manifest) {
      throw new Error(noVersionLineMessage(member.project));
    }

    fs.writeFileSync(file, bumped);

    return next;
  }

  // 🌎 Public Methods

  /**
   * Bumps each image whose build files changed and whose version Nx left alone.
   * A project never tagged is left for its first tag. Returns how many it bumped.
   */
  public run(): number {
    let bumped = 0;

    for (const member of this.releaseGroupService.readGroup()) {
      if (!fs.existsSync(path.resolve(member.root, IMAGE_COMPOSE_FILE))) {
        continue;
      }

      const { version } = this.releaseGroupService.readManifest(member.root);
      const tag = this.latestTag(member.project);

      if (
        tag === undefined ||
        tag !== `${member.project}@${version}` ||
        !this.buildFilesChangedSince(tag)
      ) {
        continue;
      }

      console.info(
        bumpedMessage(
          member.project,
          version,
          this.writePatchBump(member, version),
        ),
      );
      bumped += 1;
    }

    return bumped;
  }
}
