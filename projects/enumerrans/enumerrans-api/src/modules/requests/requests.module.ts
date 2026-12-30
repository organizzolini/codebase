import { Module } from "@nestjs/common";

import { QueryPathsModule, QueryRootsModule } from "@codebase/interface";

import { RequestsService } from "./requests.service";

/**
 * Requests module: the helpers that turn a query into a statement request, shared by the query modules.
 */
@Module({
  controllers: [],
  exports: [RequestsService],
  imports: [QueryPathsModule, QueryRootsModule],
  providers: [RequestsService],
})
export class RequestsModule {}
