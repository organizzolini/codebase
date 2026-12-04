import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { HelmReleasesModule } from "../helm-releases/helm-releases.module";

import { HelmRenderCommand } from "./helm-render.command";
import { HelmRenderService } from "./helm-render.service";

/** Provides the command that renders every Helm release. */
@Module({
  controllers: [],
  exports: [HelmRenderCommand, HelmRenderService],
  imports: [HelmReleasesModule, LoggerModule, ProcessesModule],
  providers: [HelmRenderCommand, HelmRenderService],
})
export class HelmRenderModule {}
