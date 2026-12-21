import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Form } from "@codebase/lexico-db";

import { WordsModule } from "../words/words.module";

import { FormsService } from "./forms.service";
import { FormsBuilderModule } from "./modules/forms-builder/forms-builder.module";
import { FormsTransientWordsModule } from "./modules/forms-transient-words/forms-transient-words.module";

/**
 * Forms ingestion and entity management module.
 *
 * Coordinates parsing of morphological form data, building Form entities,
 * and persisting forms along with their associated transient words.
 */
@Module({
  controllers: [],
  exports: [FormsBuilderModule, FormsService],
  imports: [
    FormsBuilderModule,
    FormsTransientWordsModule,
    TypeOrmModule.forFeature([Form]),
    WordsModule,
  ],
  providers: [FormsService],
})
export class FormsModule {}
