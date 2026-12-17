import { Module } from "@nestjs/common";

import { FormsBuilderGuardsService } from "./forms-builder-guards.service";
import { FormsBuilderVerbService } from "./forms-builder-verb.service";
import { FormsBuilderService } from "./forms-builder.service";
import { FormsTransientWordsService } from "./forms-transient-words.service";

/** Provides the building of the forms a lexeme inflects into. */
@Module({
  controllers: [],
  exports: [
    FormsBuilderService,
    FormsBuilderGuardsService,
    FormsBuilderVerbService,
    FormsTransientWordsService,
  ],
  imports: [],
  providers: [
    FormsBuilderService,
    FormsBuilderGuardsService,
    FormsBuilderVerbService,
    FormsTransientWordsService,
  ],
})
export class FormsBuilderModule {}
