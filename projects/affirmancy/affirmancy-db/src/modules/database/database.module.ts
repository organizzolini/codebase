import { Module } from "@nestjs/common";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import { GrammarModule } from "../grammar/grammar.module";
import { GenerationModule } from "../grammar/modules/generation/generation.module";
import { AstrologyModule } from "../subject/modules/subject/modules/astrology/astrology.module";
import { BodyModule } from "../subject/modules/subject/modules/body/body.module";
import { ChakraModule } from "../subject/modules/subject/modules/body/modules/chakra/chakra.module";
import { HandModule } from "../subject/modules/subject/modules/body/modules/hand/hand.module";
import { CardModule } from "../subject/modules/subject/modules/card/card.module";
import { ChristianityModule } from "../subject/modules/subject/modules/christianity/christianity.module";
import { ElementModule } from "../subject/modules/subject/modules/element/element.module";
import { KabbalahModule } from "../subject/modules/subject/modules/kabbalah/kabbalah.module";
import { KabbalahWorldModule } from "../subject/modules/subject/modules/kabbalah/modules/kabbalah-world/kabbalah-world.module";
import { SolfeggioModule } from "../subject/modules/subject/modules/music/modules/solfeggio/solfeggio.module";
import { MusicModule } from "../subject/modules/subject/modules/music/music.module";
import { RuneModule } from "../subject/modules/subject/modules/rune/rune.module";
import { SubjectModule } from "../subject/subject.module";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";
import { DatabaseSeedingModule } from "./modules/database-seeding/database-seeding.module";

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
    ChakraModule,
    ChristianityModule,
    DatabaseSeedingModule,
    DatabaseService,
    ElementModule,
    GenerationModule,
    GrammarModule,
    HandModule,
    KabbalahModule,
    KabbalahWorldModule,
    MusicModule,
    RuneModule,
    SolfeggioModule,
    SubjectModule,
  ],
  imports: [
    AstrologyModule,
    BodyModule,
    CardModule,
    ChakraModule,
    ChristianityModule,
    DatabaseSeedingModule,
    ElementModule,
    GenerationModule,
    GrammarModule,
    HandModule,
    KabbalahModule,
    KabbalahWorldModule,
    MusicModule,
    RuneModule,
    SolfeggioModule,
    SubjectModule,
    PersistenceDatabaseModule.forRoot({
      entities: [...DATABASE_ENTITIES],
      project: DATABASE_PROJECT,
    }),
  ],
  providers: [DatabaseService],
})
export class DatabaseModule {}
