import { Module } from "@nestjs/common";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import { GrammarModule } from "../grammar/grammar.module";
import { SubjectModule } from "../subject/subject.module";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";

/**
 * TODO: Document the database module.
 */
@Module({
  controllers: [],
  exports: [DatabaseService, GrammarModule, SubjectModule],
  imports: [
    GrammarModule,
    SubjectModule,
    PersistenceDatabaseModule.forRoot({
      entities: [...DATABASE_ENTITIES],
      project: DATABASE_PROJECT,
    }),
  ],
  providers: [DatabaseService],
})
export class DatabaseModule {}
