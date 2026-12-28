import fs from "node:fs";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { isScalar, parseDocument, Scalar } from "yaml";

import { ExecutionService } from "@codebase/processes";

import { MainTipService } from "../main-tip/main-tip.service";

import { ImageInputsService } from "./modules/image-inputs/image-inputs.service";
import {
  ATTEST_IMAGES_OUTPUT_LINE,
  dryRunPushMessage,
  IMAGE_PROJECT_TAG,
  IMAGE_REPOSITORY_PREFIX,
  IMAGE_REVISION_FORMAT,
  IMAGE_SUBJECTS_FILE,
  invalidImageMessage,
  invalidVersionMessage,
  keptMessage,
  NO_IMAGES_MESSAGE,
  PARALLEL_PUSHES,
  projectSchema,
  pushArguments,
  pushingMessage,
  READ_ATTEMPTS,
  READ_RETRY_DELAY,
  retryingDigestMessage,
  REVISION_PATTERN,
  skippedMessage,
  unreadableMessage,
  VALUES_GLOB,
  valuesSchema,
  VERSION_PATTERN,
} from "./push-images.constants";

import type { Environment } from "../../deployment.types";
import type { ImageValues } from "./push-images.types";

/**
 * Pushes each image not yet released and records its digest for attestation,
 * then writes each project's `package.json` version as the image tag in its Helm
 * values. An image whose declared inputs did not change keeps its tag.
 */
@Injectable()
export class PushImagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly imageInputsService: ImageInputsService,
    private readonly mainTipService: MainTipService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether the deployed image was built from the checkout's inputs. One the
   * registry cannot show, or naming no commit, was not.
   */
  private async isCurrent({
    file,
    inputs,
    repository,
    tag,
  }: ImageValues): Promise<boolean> {
    if (inputs.length === 0 || tag === "") return false;

    const reference = `${repository}:${tag}`;
    let revision: string;

    try {
      revision = await this.readRegistry(reference, {
        format: IMAGE_REVISION_FORMAT,
        pattern: REVISION_PATTERN,
        subject: "commit",
      });
    } catch (error: unknown) {
      console.info(this.execution.describeError(error));

      return false;
    }

    const project = path.dirname(path.dirname(file));
    const unchanged = this.imageInputsService.unchangedSince(
      revision,
      project,
      inputs,
    );

    if (unchanged) console.info(keptMessage(reference));

    return unchanged;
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

  /** Whether to push an image: not once released and in the registry, nor on a dry run. Says why not. */
  private needsPush(reference: string, dryRun: boolean): boolean {
    if (this.isReleased(reference) && this.registryHas(reference)) {
      console.info(skippedMessage(reference));

      return false;
    }

    if (dryRun) console.info(dryRunPushMessage(reference));

    return !dryRun;
  }

  /** Pushes one image unless released and in the registry, adding its digest to `subjects`. Returns the push's exit code. */
  private async pushImage(
    { file, repository }: ImageValues,
    dryRun: boolean,
    subjects: string[],
  ): Promise<number> {
    const reference = `${repository}:${this.readVersion(file)}`;

    if (!this.needsPush(reference, dryRun)) return 0;

    console.info(pushingMessage(reference));
    const pushed = await this.execution.executeAsync([
      "pnpm",
      ...pushArguments(path.basename(repository)),
    ]);
    // Printed whole once done, so pushes running side by side stay readable.
    console.info(`${pushed.stdout}${this.execution.stderrOf(pushed)}`);

    if (pushed.status === 0) {
      const digest = await this.readRegistry(reference, {
        format: "{{.Manifest.Digest}}",
        pattern: /^sha256:/v,
        subject: "digest",
      });
      subjects.push(`${digest.replace("sha256:", "")}  ${repository}`);
    }

    return pushed.status;
  }

  /**
   * Pushes `PARALLEL_PUSHES` images at a time, starting none after a failure.
   * Returns a failed push's exit code, once the others are recorded.
   */
  private async pushImages(images: readonly ImageValues[]): Promise<number> {
    const dryRun = this.configService.get("DRY_RUN") === "1";
    const subjects: string[] = [];
    const waiting = [...images];

    /** Pushes waiting images in turn, emptying the queue on a failure. */
    const pushWaiting = async (): Promise<number> => {
      let status = 0;

      try {
        for (
          let image = waiting.shift();
          image !== undefined;
          image = waiting.shift()
        ) {
          status = await this.pushImage(image, dryRun, subjects);
          if (status !== 0) break;
        }
      } finally {
        waiting.length = 0;
      }

      return status;
    };

    // Settled, not raced, so every push that finishes is recorded.
    const outcomes = await Promise.allSettled(
      Array.from({ length: PARALLEL_PUSHES }, pushWaiting),
    );
    this.recordSubjects(subjects);

    for (const outcome of outcomes) {
      if (outcome.status === "rejected") throw outcome.reason;
      if (outcome.value !== 0) return outcome.value;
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
        repository.startsWith(IMAGE_REPOSITORY_PREFIX)
      ) {
        const inputs = this.readInputs(file);
        if (inputs === undefined) continue;

        const image = valuesSchema.safeParse(document.toJS());

        if (!image.success) {
          const field = image.error.issues[0]?.path.join(".") ?? "image";
          throw new Error(invalidImageMessage(file, field));
        }

        const { repository: name, tag } = image.data.image;
        images.push({
          document,
          file,
          inputs,
          repository: name,
          tag: tag ?? "",
        });
      }
    }

    return images;
  }

  /**
   * The inputs of a values file's project, per its docker target, or `undefined`
   * unless its `container:image` tag says it pushes an image.
   */
  private readInputs(file: string): readonly string[] | undefined {
    const project = path.join(
      process.cwd(),
      path.dirname(path.dirname(file)),
      "project.json",
    );
    if (!fs.existsSync(project)) return undefined;

    const { tags, targets } = projectSchema.parse(
      JSON.parse(fs.readFileSync(project, "utf8")),
    );

    return tags.includes(IMAGE_PROJECT_TAG)
      ? (targets?.docker?.inputs ?? [])
      : undefined;
  }

  /**
   * One `imagetools` reading of an image that matches `pattern`, read again
   * after a failure, and thrown with the reason after the last.
   */
  private async readRegistry(
    reference: string,
    {
      format,
      pattern,
      subject,
    }: { format: string; pattern: RegExp; subject: string },
  ): Promise<string> {
    for (let attempt = 1; ; attempt += 1) {
      const inspected = this.execution.execute([
        "docker",
        "buildx",
        "imagetools",
        "inspect",
        reference,
        "--format",
        format,
      ]);
      const value = inspected.stdout.trim();

      if (inspected.status === 0 && pattern.test(value)) {
        return value;
      }

      const failure = unreadableMessage(
        subject,
        reference,
        this.execution.stderrOf(inspected).trim(),
      );

      if (attempt === READ_ATTEMPTS) {
        throw new Error(failure);
      }

      console.info(retryingDigestMessage(failure));
      await setTimeout(READ_RETRY_DELAY * 1000);
    }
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

    // The images whose tag this release moves: all but those still current.
    const stale: ImageValues[] = [];

    for (const image of images) {
      if (!(await this.isCurrent(image))) stale.push(image);
    }

    const pushed = await this.pushImages(stale);

    if (pushed !== 0) {
      return pushed;
    }

    this.writeTags(stale);

    return 0;
  }
}
