import { Module } from "@nestjs/common";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import { AstrologyModule } from "../astrology/astrology.module";
import { CardModule } from "../card/card.module";
import { ElementModule } from "../element/element.module";
import { GrammarModule } from "../grammar/grammar.module";
import { KabbalahModule } from "../kabbalah/kabbalah.module";
import { SubjectModule } from "../subject/subject.module";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";

/**
 * TODO: Document the database module.
 */
@Module({
  controllers: [],
  exports: [
    AstrologyModule,
    CardModule,
    DatabaseService,
    ElementModule,
    GrammarModule,
    KabbalahModule,
    SubjectModule,
  ],
  imports: [
    AstrologyModule,
    CardModule,
    ElementModule,
    GrammarModule,
    KabbalahModule,
    SubjectModule,
    PersistenceDatabaseModule.forRoot({
      entities: [...DATABASE_ENTITIES],
      project: DATABASE_PROJECT,
    }),
  ],
  providers: [DatabaseService],
})
export class DatabaseModule {}
