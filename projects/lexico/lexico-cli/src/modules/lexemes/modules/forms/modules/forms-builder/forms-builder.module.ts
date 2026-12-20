import { Module } from "@nestjs/common";

import { FormsTransientWordsModule } from "../forms-transient-words/forms-transient-words.module";

import { FormsBuilderGuardsService } from "./forms-builder-guards.service";
import { FormsBuilderVerbService } from "./forms-builder-verb.service";
import { FormsBuilderService } from "./forms-builder.service";

/** Provides the building of the forms a lexeme inflects into. */
@Module({
  controllers: [],
  exports: [
    FormsBuilderService,
    FormsBuilderGuardsService,
    FormsBuilderVerbService,
  ],
  imports: [FormsTransientWordsModule],
  providers: [
    FormsBuilderService,
    FormsBuilderGuardsService,
    FormsBuilderVerbService,
  ],
})
export class FormsBuilderModule {}
