import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService, requireSuccess } from "@codebase/processes";

import { WORKSPACE_ROOT } from "../helm-releases/helm-releases.constants";
import { HelmReleasesService } from "../helm-releases/helm-releases.service";

import { TEMPLATE_COMMAND } from "./helm-render.constants";

/** Templates every discovered Helm release into one file each. */
@Injectable()
export class HelmRenderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly helmReleases: HelmReleasesService,
    private readonly execution: ExecutionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Templates each release into `<directory>/<release>.yaml`, failing on the first error. */
  public render(directory: string, root = WORKSPACE_ROOT): void {
    fs.mkdirSync(directory, { recursive: true });

    for (const release of this.helmReleases.discover(root)) {
      const args = [
        TEMPLATE_COMMAND,
        release.release,
        ...this.helmReleases.chartArguments(root, release),
      ];

      requireSuccess(
        this.execution.execute(["helm", ...args], {
          output: { file: path.join(directory, `${release.release}.yaml`) },
        }),
        `helm ${args.join(" ")}`,
      );
    }
  }
}
