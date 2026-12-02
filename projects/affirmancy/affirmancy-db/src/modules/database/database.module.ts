import { Module } from "@nestjs/common";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import { AstrologyModule } from "../astrology/astrology.module";
import { BodyModule } from "../body/body.module";
import { CardModule } from "../card/card.module";
import { ChristianityModule } from "../christianity/christianity.module";
import { ElementModule } from "../element/element.module";
import { GenerationModule } from "../generation/generation.module";
import { GrammarModule } from "../grammar/grammar.module";
import { HandModule } from "../hand/hand.module";
import { KabbalahModule } from "../kabbalah/kabbalah.module";
import { SubjectModule } from "../subject/subject.module";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";

/**
 * Assembles the affirmancy database: the connection, every entity, and the
 * modules that seed each domain's tables.
 */
@Module({
  controllers: [],
  exports: [
    AstrologyModule,
    BodyModule,
    CardModule,
    ChristianityModule,
    DatabaseService,
    ElementModule,
    GenerationModule,
    GrammarModule,
    HandModule,
    KabbalahModule,
    SubjectModule,
  ],
  imports: [
    AstrologyModule,
    BodyModule,
    CardModule,
    ChristianityModule,
    ElementModule,
    GenerationModule,
    GrammarModule,
    HandModule,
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
