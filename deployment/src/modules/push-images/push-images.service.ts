import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { parseDocument } from "yaml";

import { ProcessRunnerService } from "../process-runner/process-runner.service";

import {
  IMAGE_PROJECT_TAG,
  IMAGE_REPOSITORY_PREFIX,
  invalidVersionMessage,
  NO_IMAGES_MESSAGE,
  projectSchema,
  PUSH_IMAGES_ARGUMENTS,
  VALUES_GLOB,
  VERSION_PATTERN,
} from "./push-images.constants";

import type { Environment } from "../../deployment.types";
import type { ImageValues } from "./push-images.types";

/**
 * Pushes each image whose version the registry lacks, then writes each
 * project's own version, read from its `package.json`, as the image tag of its
 * Helm values file, for every values file that names one of this repository's
 * images. Nothing is tagged unless every push succeeded.
 */
@Injectable()
export class PushImagesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly processRunner: ProcessRunnerService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether the project that owns a values file pushes an image, which its
   * `container:image` tag says. A project that names an image it never pushes
   * is left untagged, so no values file names a missing one.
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

  /** Pushes the new images, or with `DRY_RUN=1` only says so. Returns the push's exit code. */
  private pushImages(): number {
    if (this.configService.get("DRY_RUN") === "1") {
      console.info("🌵 Dry run, would push the images the registry lacks");

      return 0;
    }

    return this.processRunner.stream("pnpm", PUSH_IMAGES_ARGUMENTS);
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

  /** Writes each project's version as the tag, or with `DRY_RUN=1` only prints the files it would write. */
  private writeTags(): void {
    const images = this.readImages();

    if (images.length === 0) {
      throw new Error(NO_IMAGES_MESSAGE);
    }

    const dryRun = this.configService.get("DRY_RUN") === "1";

    for (const { document, file } of images) {
      const version = this.readVersion(file);

      if (dryRun) {
        console.info(`🌵 Dry run, would write image.tag ${version} to ${file}`);
        continue;
      }

      document.setIn(["image", "tag"], version);
      fs.writeFileSync(
        path.join(process.cwd(), file),
        document.toString({ lineWidth: 0 }),
      );
    }
  }

  // 🌎 Public Methods

  /** Pushes, then tags. Returns the push's exit code, so a failed push tags nothing. */
  public run(): number {
    const pushed = this.pushImages();

    if (pushed !== 0) {
      return pushed;
    }

    this.writeTags();

    return 0;
  }
}
