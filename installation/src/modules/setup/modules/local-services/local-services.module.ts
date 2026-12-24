import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { LocalServicesCommand } from "./local-services.command";
import { LocalServicesService } from "./local-services.service";
import { LocalServicesLockModule } from "./modules/local-services-lock/local-services-lock.module";
import { PostgresImageModule } from "./modules/postgres-image/postgres-image.module";
import { PostgresRolesModule } from "./modules/postgres-roles/postgres-roles.module";

/** Starts the Docker daemon and the Postgres container that development needs. */
@Module({
  controllers: [],
  exports: [LocalServicesCommand, LocalServicesService],
  imports: [
    LocalServicesLockModule,
    LoggerModule,
    PostgresImageModule,
    PostgresRolesModule,
    ProcessesModule,
  ],
  providers: [LocalServicesCommand, LocalServicesService],
})
export class LocalServicesModule {}
