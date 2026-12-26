import { Module } from "@nestjs/common";

import {
  SempientorProbeExpressionsModule,
  SempientorProbePointsModule,
} from "@codebase/sempientor-core";

import { ProbeCommand } from "./probe.command";

/**
 * Registers the `probe` command over the probe points service. A probe calls no
 * model but reads `OPENROUTER_EMBEDDING_MODEL` on first use, never at boot.
 */
@Module({
  controllers: [],
  exports: [ProbeCommand],
  imports: [SempientorProbePointsModule, SempientorProbeExpressionsModule],
  providers: [ProbeCommand],
})
export class ProbeModule {}
