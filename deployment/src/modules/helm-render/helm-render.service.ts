import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService, HelmService } from "@codebase/processes";

import { WORKSPACE_ROOT } from "../helm-releases/helm-releases.constants";
import { HelmReleasesService } from "../helm-releases/helm-releases.service";

import { TEMPLATE_COMMAND } from "./helm-render.constants";

/** Templates every discovered Helm release into one file each. */
@Injectable()
export class HelmRenderService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly helmReleases: HelmReleasesService,
    private readonly helm: HelmService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Templates each release into `<directory>/<release>.yaml`, failing on the first error. */
  public render(directory: string, root = WORKSPACE_ROOT): void {
    fs.mkdirSync(directory, { recursive: true });

    for (const release of this.helmReleases.discover(root)) {
      const chart = this.helmReleases.chartArguments(root, release);

      this.execution.requireSuccess(
        this.helm.template(
          release.release,
          chart,
          path.join(directory, `${release.release}.yaml`),
        ),
        `helm ${TEMPLATE_COMMAND} ${release.release} ${chart.join(" ")}`,
      );
    }
  }
}
