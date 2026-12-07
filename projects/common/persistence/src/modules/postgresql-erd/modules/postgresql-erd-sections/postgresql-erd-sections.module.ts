import { Module } from "@nestjs/common";

import { RenderMermaidModule } from "../../../render/modules/render-mermaid/render-mermaid.module";

import { PostgresqlErdSectionsService } from "./postgresql-erd-sections.service";

/**
 * TODO: Document the postgresqlErdSections module.
 */
@Module({
  controllers: [],
  exports: [PostgresqlErdSectionsService],
  imports: [RenderMermaidModule],
  providers: [PostgresqlErdSectionsService],
})
export class PostgresqlErdSectionsModule {}
