import { Module } from "@nestjs/common";

import { SempientorProbePointsModule } from "@codebase/sempientor-core";

import { ProbeCommand } from "./probe.command";

/**
 * Registers the `probe` command over the probe points service, whose model
 * binds to OpenRouter and reads its variables on first use, never in a probe.
 */
@Module({
  controllers: [],
  exports: [ProbeCommand],
  imports: [SempientorProbePointsModule],
  providers: [ProbeCommand],
})
export class ProbeModule {}
