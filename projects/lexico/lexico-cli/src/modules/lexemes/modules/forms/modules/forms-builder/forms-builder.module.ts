import { Module } from "@nestjs/common";

import { FormsTransientWordsModule } from "../forms-transient-words/forms-transient-words.module";

import { FormsBuilderService } from "./forms-builder.service";

/** Provides the building of the forms a lexeme inflects into. */
@Module({
  controllers: [],
  exports: [FormsBuilderService],
  imports: [FormsTransientWordsModule],
  providers: [FormsBuilderService],
})
export class FormsBuilderModule {}
