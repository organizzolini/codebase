import { Module } from "@nestjs/common";

import { RenderFormatModule } from "../render-format/render-format.module";

import { RenderConfigurationService } from "./render-configuration.service";

/**
 * Renders what a repository configures, as a document rather than a command.
 *
 * Renders a configuration listing as markdown or JSON, from what the caller found.
 */
@Module({
  controllers: [],
  exports: [RenderConfigurationService],
  imports: [RenderFormatModule],
  providers: [RenderConfigurationService],
})
export class RenderConfigurationModule {}
