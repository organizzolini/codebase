import { Module } from "@nestjs/common";

import { ComposeCandidatesService } from "./compose-candidates.service";

/**
 * Registers the compose candidates service, which reads and writes only the
 * database and never the model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ComposeCandidatesService],
  imports: [],
  providers: [ComposeCandidatesService],
})
export class ComposeCandidatesModule {}
