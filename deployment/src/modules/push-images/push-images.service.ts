import fs from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { isScalar, parseDocument, Scalar } from "yaml";

import { ExecutionService } from "@codebase/processes";

import { MainTipService } from "../main-tip/main-tip.service";

import {
  ATTEST_IMAGES_OUTPUT_LINE,
  DIGEST_ATTEMPTS,
  DIGEST_RETRY_DELAY,
  dryRunPushMessage,
  IMAGE_PROJECT_TAG,
  IMAGE_REPOSITORY_PREFIX,
  IMAGE_SUBJECTS_FILE,
  invalidVersionMessage,
  NO_IMAGES_MESSAGE,
  noDigestMessage,
  projectSchema,
  pushArguments,
  retryingDigestMessage,
  skippedMessage,
  VALUES_GLOB,
  VERSION_PATTERN,
} from "./push-images.constants";

import type { Environment } from "../../deployment.types";
import type { ImageValues } from "./push-images.types";

/**
 * Pushes each image not yet released and records its digest for attestation,
 * then writes each project's `package.json` version as the image tag in its Helm
 * values. Nothing is tagged unless every push succeeded, and nothing is pushed
 * when `main` has moved.
 */
@Injectable()
export class PushImagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly mainTipService: MainTipService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The `sha256:` digest the registry holds for a pushed image, read again after a failure. */
  private async digestOf(reference: string): Promise<string> {
    for (let attempt = 1; ; attempt += 1) {
      const inspected = this.execution.execute([
        "docker",
        "buildx",
        "imagetools",
        "inspect",
        reference,
        "--format",
        "{{.Manifest.Digest}}",
      ]);
      const digest = inspected.stdout.trim();

      if (inspected.status === 0 && digest.startsWith("sha256:")) {
        return digest;
      }

      const failure = noDigestMessage(
        reference,
        this.execution.stderrOf(inspected).trim(),
      );

      if (attempt === DIGEST_ATTEMPTS) {
        throw new Error(failure);
      }

      console.info(retryingDigestMessage(failure));
      await setTimeout(DIGEST_RETRY_DELAY * 1000);
    }
  }

  /**
   * Whether an image's version has its release tag. One without it may hold
   * older code, from a run that stepped aside.
   */
  private isReleased(reference: string): boolean {
    const tag = path.basename(reference).replace(":", "@");

    return (
      this.execution.execute([
        "git",
        "rev-parse",
        "--quiet",
        "--verify",
        `refs/tags/${tag}`,
      ]).status === 0
    );
  }

  /**
   * Whether a values file's project pushes an image, per its `container:image`
   * tag; one that names an image it never pushes is left untagged.
   */
  private pushesImage(file: string): boolean {
    const project = path.join(
      process.cwd(),
      path.dirname(path.dirname(file)),
      "project.json",
    );
    if (!fs.existsSync(project)) return false;

    const { tags } = projectSchema.parse(
      JSON.parse(fs.readFileSync(project, "utf8")),
    );

    return tags.includes(IMAGE_PROJECT_TAG);
  }

  /** Pushes one image unless released and in the registry, adding its digest to `subjects`. Returns the push's exit code. */
  private async pushImage(
    { document, file }: ImageValues,
    dryRun: boolean,
    subjects: string[],
  ): Promise<number> {
    const repository = String(document.getIn(["image", "repository"]));
    const reference = `${repository}:${this.readVersion(file)}`;

    if (this.isReleased(reference) && this.registryHas(reference)) {
      console.info(skippedMessage(reference));

      return 0;
    }

    if (dryRun) {
      console.info(dryRunPushMessage(reference));

      return 0;
    }

    const { status } = this.execution.execute(
      ["pnpm", ...pushArguments(path.basename(repository))],
      { output: "inherit" },
    );

    if (status === 0) {
      const digest = await this.digestOf(reference);
      subjects.push(`${digest.replace("sha256:", "")}  ${repository}`);
    }

    return status;
  }

  /**
   * Pushes each image not yet released, or with `DRY_RUN=1` only says which.
   * Returns the first failed push's exit code, after recording what was pushed.
   */
  private async pushImages(images: readonly ImageValues[]): Promise<number> {
    const dryRun = this.configService.get("DRY_RUN") === "1";
    const subjects: string[] = [];

    try {
      for (const image of images) {
        const status = await this.pushImage(image, dryRun, subjects);

        if (status !== 0) {
          return status;
        }
      }
    } finally {
      this.recordSubjects(subjects);
    }

    return 0;
  }

  /** Reads the values files that set an image repository. */
  private readImages(): ImageValues[] {
    const images: ImageValues[] = [];

    for (const file of fs
      .globSync(VALUES_GLOB, { cwd: process.cwd() })
      .toSorted()) {
      const document = parseDocument(
        fs.readFileSync(path.join(process.cwd(), file), "utf8"),
      );
      const repository: unknown = document.getIn(["image", "repository"]);

      if (
        typeof repository === "string" &&
        repository.startsWith(IMAGE_REPOSITORY_PREFIX) &&
        this.pushesImage(file)
      ) {
        images.push({ document, file });
      }
    }

    return images;
  }

  /** Reads the version of the project a values file belongs to: the `package.json` beside its `infrastructure` folder. */
  private readVersion(file: string): string {
    const manifest = path.join(
      process.cwd(),
      path.dirname(path.dirname(file)),
      "package.json",
    );
    const { version } = JSON.parse(fs.readFileSync(manifest, "utf8")) as {
      version?: unknown;
    };

    if (typeof version !== "string" || !VERSION_PATTERN.test(version)) {
      throw new Error(invalidVersionMessage(`${file}: ${String(version)}`));
    }

    return version;
  }

  /** Writes the pushed images' digests as a checksums file, and tells the workflow to attest them. Does nothing outside a workflow. */
  private recordSubjects(subjects: readonly string[]): void {
    const scratch = this.configService.get("RUNNER_TEMP", { infer: true });
    const output = this.configService.get("GITHUB_OUTPUT", { infer: true });

    if (
      subjects.length === 0 ||
      scratch === undefined ||
      output === undefined
    ) {
      return;
    }

    fs.writeFileSync(
      path.join(scratch, IMAGE_SUBJECTS_FILE),
      `${subjects.join("\n")}\n`,
    );
    fs.appendFileSync(output, ATTEST_IMAGES_OUTPUT_LINE);
  }

  /** Whether the registry already holds an image reference. */
  private registryHas(reference: string): boolean {
    return (
      this.execution.execute([
        "docker",
        "buildx",
        "imagetools",
        "inspect",
        reference,
      ]).status === 0
    );
  }

  /** Writes each project's version as the tag, or with `DRY_RUN=1` only prints the files it would write. */
  private writeTags(images: readonly ImageValues[]): void {
    const dryRun = this.configService.get("DRY_RUN") === "1";

    for (const { document, file } of images) {
      const version = this.readVersion(file);

      if (dryRun) {
        console.info(`🌵 Dry run, would write image.tag ${version} to ${file}`);
        continue;
      }

      document.setIn(["image", "tag"], version);
      // `setIn` keeps the placeholder's quotes, which the YAML linters reject.
      const tag = document.getIn(["image", "tag"], true);
      if (isScalar(tag)) tag.type = Scalar.PLAIN;
      fs.writeFileSync(
        path.join(process.cwd(), file),
        document.toString({ flowCollectionPadding: false, lineWidth: 0 }),
      );
    }
  }

  // 🌎 Public Methods

  /**
   * Pushes, then tags, or steps aside when `main` moved. Returns the push's exit
   * code, so a failed push tags nothing.
   */
  public async run(): Promise<number> {
    const images = this.readImages();

    if (images.length === 0) {
      throw new Error(NO_IMAGES_MESSAGE);
    }

    if (this.configService.get("DRY_RUN") !== "1") {
      const base = this.mainTipService.head();

      if (this.mainTipService.hasMovedFrom(base)) {
        this.mainTipService.stepAsideFrom(base);

        return 0;
      }
    }

    const pushed = await this.pushImages(images);

    if (pushed !== 0) {
      return pushed;
    }

    this.writeTags(images);

    return 0;
  }
}
