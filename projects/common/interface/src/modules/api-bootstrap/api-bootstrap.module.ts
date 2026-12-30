import { Module } from "@nestjs/common";

import { ApiBootstrapService } from "./api-bootstrap.service";

/**
 * Owns the CORS options the bootstrap enables for browser clients.
 */
@Module({
  controllers: [],
  exports: [ApiBootstrapService],
  imports: [],
  providers: [ApiBootstrapService],
})
export class ApiBootstrapModule {}
