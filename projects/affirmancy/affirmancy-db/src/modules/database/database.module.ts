import { Module } from "@nestjs/common";

import { DatabaseModule as PersistenceDatabaseModule } from "@codebase/persistence";

import { AstrologyModule } from "../astrology/astrology.module";
import { BodyModule } from "../body/body.module";
import { ChakraModule } from "../body/modules/chakra/chakra.module";
import { HandModule } from "../body/modules/hand/hand.module";
import { CardModule } from "../card/card.module";
import { ChristianityModule } from "../christianity/christianity.module";
import { ElementModule } from "../element/element.module";
import { KabbalahModule } from "../kabbalah/kabbalah.module";
import { KabbalahWorldModule } from "../kabbalah/modules/kabbalah-world/kabbalah-world.module";
import { SolfeggioModule } from "../music/modules/solfeggio/solfeggio.module";
import { MusicModule } from "../music/music.module";
import { RuneModule } from "../rune/rune.module";
import { SubjectModule } from "../subject/subject.module";

import { DATABASE_ENTITIES } from "./data-source.constants";
import { DATABASE_PROJECT } from "./database.constants";
import { DatabaseService } from "./database.service";
import { GrammarModule } from "./modules/grammar/grammar.module";
import { GenerationModule } from "./modules/grammar/modules/generation/generation.module";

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
