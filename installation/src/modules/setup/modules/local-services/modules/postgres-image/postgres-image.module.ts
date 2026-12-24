import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PostgresImageService } from "./postgres-image.service";

/** Gets the image the local Postgres container runs. */
@Module({
  controllers: [],
  exports: [PostgresImageService],
  imports: [ProcessesModule],
  providers: [PostgresImageService],
})
export class PostgresImageModule {}
