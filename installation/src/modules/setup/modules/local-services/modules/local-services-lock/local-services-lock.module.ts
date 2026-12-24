import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { LocalServicesLockService } from "./local-services-lock.service";

/** Lets one run at a time start the local services. */
@Module({
  controllers: [],
  exports: [LocalServicesLockService],
  imports: [ProcessesModule],
  providers: [LocalServicesLockService],
})
export class LocalServicesLockModule {}
