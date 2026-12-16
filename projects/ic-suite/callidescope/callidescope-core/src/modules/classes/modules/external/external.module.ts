import { Module } from "@nestjs/common";

import { ExternalService } from "./external.service";

/**
 * Provides the verdict on whether a declaration lives outside the traced code.
 */
@Module({
  controllers: [],
  exports: [ExternalService],
  imports: [],
  providers: [ExternalService],
})
export class ExternalModule {}
