import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import { NEWLY_PUBLISHED_FILE } from "../../release-group.constants";
import { ReleaseGroupService } from "../../release-group.service";

import {
  alreadyMirroredMessage,
  authenticationLine,
  DEFAULT_GITHUB_PACKAGES_REGISTRY,
  MIRROR_UNSEALED_MESSAGE,
  mirroringMessage,
  MIRRORS_DIRECTORY,
  PUBLISH_SUMMARY_FILE,
  PUBLISHING_MESSAGE,
  unsealedMessage,
} from "./publish-packages.constants";

import type { Environment } from "../../../../deployment.types";
import type {
  ParallelOutcome,
  ReleaseGroupMember,
} from "../../release-group.types";
import type {
  MirrorContext,
  PublishInputs,
  PublishSummary,
} from "./publish-packages.types";
import type { ExecutionResult } from "@codebase/processes";

/**
 * Publishes each released ic-suite package to npm and to GitHub Packages.
 *
 * Each package's changes are in the `documentation/CHANGELOG.md` it ships, which the version
 * step wrote, rather than in a GitHub release of its own: the repository's
 * releases are the codebase's `v*` ones alone.
 */
@Injectable()
export class PublishPackagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly releaseGroupService: ReleaseGroupService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Names a package's mirror in the owner's scope. */
  private mirrorName(root: string, { scope }: MirrorContext): string {
    return `@${scope}/${path.basename(root)}`;
  }

  /**
   * Packs, unpacks, and renames a package into the mirror's scope, dropping
   * `publishConfig`, whose `registry` would send it to npm.
   */
  private async packRenamed(
    root: string,
    mirror: string,
    context: MirrorContext,
  ): Promise<ExecutionResult> {
    const tarball = path.join(context.mirrors, `${path.basename(root)}.tgz`);
    const unpacked = path.join(context.mirrors, path.basename(root));
    const packed = await this.execution.executeAsync([
      "pnpm",
      "--dir",
      root,
      "pack",
      "--out",
      tarball,
    ]);

    if (packed.status !== 0) {
      return packed;
    }

    fs.mkdirSync(unpacked, { recursive: true });
    const extracted = await this.execution.executeAsync([
      "tar",
      "-xzf",
      tarball,
      "-C",
      unpacked,
      "--strip-components",
      "1",
    ]);

    if (extracted.status !== 0) {
      return extracted;
    }

    const file = path.join(unpacked, "package.json");
    const manifest = JSON.parse(fs.readFileSync(file, "utf8")) as Record<
      string,
      unknown
    >;

    manifest["name"] = mirror;
    delete manifest["publishConfig"];
    fs.writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);

    return { status: 0, stderr: "", stdout: unpacked, timedOut: false };
  }

  /**
   * Prepares mirroring to GitHub Packages, which accepts only the owner's
   * scope, so `@codometer/cli` is mirrored as `@organizzolini/codometer-cli`.
   */
  private prepareMirrors(inputs: PublishInputs): MirrorContext {
    const context: MirrorContext = {
      mirrors: path.join(inputs.scratchDirectory, MIRRORS_DIRECTORY),
      registry: inputs.githubPackagesRegistry,
      scope: inputs.owner.toLowerCase(),
    };

    fs.appendFileSync(
      path.join(os.homedir(), ".npmrc"),
      authenticationLine(context.registry, inputs.githubPackagesToken),
    );
    fs.rmSync(context.mirrors, { force: true, recursive: true });
    fs.mkdirSync(context.mirrors, { recursive: true });

    return context;
  }

  /**
   * Publishes unpublished packages with pnpm, recording what it published from
   * pnpm's own summary, since npm can lag minutes.
   */
  private publishToNpm(
    members: readonly ReleaseGroupMember[],
    inputs: PublishInputs,
  ): number {
    const registry = this.releaseGroupService.npmRegistry();
    const published = path.join(inputs.scratchDirectory, NEWLY_PUBLISHED_FILE);
    const summary = path.resolve(PUBLISH_SUMMARY_FILE);

    fs.appendFileSync(
      path.join(os.homedir(), ".npmrc"),
      authenticationLine(registry, inputs.npmToken),
    );
    console.info(PUBLISHING_MESSAGE);
    fs.rmSync(summary, { force: true });
    fs.writeFileSync(published, "");

    // Without a filter, pnpm would publish the whole workspace.
    if (members.length === 0) {
      return 0;
    }

    const { status } = this.execution.execute(
      [
        "pnpm",
        "-r",
        ...members.flatMap(({ root }) => ["--filter", `./${root}`]),
        "publish",
        ...(this.releaseGroupService.isRehearsal() ? [] : ["--provenance"]),
        "--no-git-checks",
        "--tag",
        "latest",
        "--registry",
        registry,
        "--report-summary",
      ],
      { output: "inherit" },
    );

    if (fs.existsSync(summary)) {
      const { publishedPackages } = JSON.parse(
        fs.readFileSync(summary, "utf8"),
      ) as PublishSummary;

      fs.writeFileSync(
        published,
        (publishedPackages ?? [])
          .map(
            ({ integrity, name, version }) =>
              `${name}@${version} ${integrity}\n`,
          )
          .join(""),
      );
      fs.rmSync(summary);
    }

    return status;
  }

  /** Reads every input the step needs, failing on the first one unset. */
  private readInputs(): PublishInputs {
    const configured = this.configService.get("GITHUB_PACKAGES_REGISTRY", {
      infer: true,
    });

    return {
      githubPackagesRegistry:
        configured === undefined || configured === ""
          ? DEFAULT_GITHUB_PACKAGES_REGISTRY
          : configured.replace(/\/+$/v, ""),
      githubPackagesToken: this.execution.requireVariable(
        "GITHUB_PACKAGES_TOKEN",
        this.configService.get("GITHUB_PACKAGES_TOKEN", { infer: true }),
      ),
      npmToken: this.execution.requireVariable(
        "NPM_TOKEN",
        this.configService.get("NPM_TOKEN", { infer: true }),
      ),
      owner: this.execution.requireVariable(
        "GITHUB_REPOSITORY_OWNER",
        this.configService.get("GITHUB_REPOSITORY_OWNER", { infer: true }),
      ),
      scratchDirectory: this.execution.requireVariable(
        "RUNNER_TEMP",
        this.configService.get("RUNNER_TEMP", { infer: true }),
      ),
    };
  }

  /**
   * Lists the packages GitHub Packages lacks. A mirror follows npm's
   * acceptance, which npm itself takes minutes to show.
   */
  private async readRemaining(
    members: readonly ReleaseGroupMember[],
    context: MirrorContext,
  ): Promise<ReleaseGroupMember[]> {
    const mirrored = new Set<string>();

    await this.releaseGroupService.runInParallel(
      members,
      async ({ root }): Promise<ParallelOutcome> => {
        const { version } = this.releaseGroupService.readManifest(root);
        const specifier = `${this.mirrorName(root, context)}@${version}`;
        const viewed = await this.execution.executeAsync([
          "npm",
          "view",
          specifier,
          "version",
          "--registry",
          context.registry,
        ]);

        if (viewed.status !== 0) {
          return { lines: [], succeeded: true };
        }

        mirrored.add(root);

        return { lines: [alreadyMirroredMessage(specifier)], succeeded: true };
      },
    );

    return members.filter(({ root }) => !mirrored.has(root));
  }

  /**
   * Refuses a rehearsal that would reach a real registry, such as a package's
   * `publishConfig.registry`, which overrides `--registry`. Runs before anything
   * is published.
   */
  private refuseUnsealedRehearsal(
    members: readonly ReleaseGroupMember[],
    inputs: PublishInputs,
  ): void {
    if (!this.releaseGroupService.isRehearsal()) {
      return;
    }

    if (inputs.githubPackagesRegistry === DEFAULT_GITHUB_PACKAGES_REGISTRY) {
      throw new Error(MIRROR_UNSEALED_MESSAGE);
    }

    for (const { root } of members) {
      const { name, publishConfig } =
        this.releaseGroupService.readManifest(root);
      const registry = publishConfig?.registry?.replace(/\/+$/v, "");

      if (
        registry !== undefined &&
        registry !== this.releaseGroupService.npmRegistry()
      ) {
        throw new Error(unsealedMessage(name, registry));
      }
    }
  }

  // 🌎 Public Methods

  /**
   * Publishes to npm, then mirrors, each package GitHub Packages lacks. Exits
   * with pnpm's code if npm failed, else 1 on a mirror failure.
   */
  public async run(): Promise<number> {
    const inputs = this.readInputs();
    const members = this.releaseGroupService.readPublished();

    this.refuseUnsealedRehearsal(members, inputs);
    const context = this.prepareMirrors(inputs);
    const remaining = await this.readRemaining(members, context);
    const status = this.publishToNpm(remaining, inputs);

    if (status !== 0) {
      return status;
    }

    // Packs each package in its own directory so several can run at once.
    const succeeded = await this.releaseGroupService.runInParallel(
      remaining,
      async ({ root }): Promise<ParallelOutcome> => {
        const mirror = this.mirrorName(root, context);
        const unpacked = await this.packRenamed(root, mirror, context);

        if (unpacked.status !== 0) {
          return {
            lines: [
              `❌ ${mirror}: ${this.execution.stderrOf(unpacked).trim()}`,
            ],
            succeeded: false,
          };
        }

        const published = await this.execution.executeAsync([
          "npm",
          "publish",
          unpacked.stdout,
          "--ignore-scripts",
          "--registry",
          context.registry,
        ]);

        return {
          lines: [
            mirroringMessage(this.releaseGroupService.specifier(root), mirror),
            ...[
              published.stdout.trim(),
              this.execution.stderrOf(published).trim(),
            ].filter(Boolean),
          ],
          succeeded: published.status === 0,
        };
      },
    );

    return succeeded ? 0 : 1;
  }
}
