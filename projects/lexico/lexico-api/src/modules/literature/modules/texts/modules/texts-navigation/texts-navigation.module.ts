import { Module } from "@nestjs/common";

import { GraphqlServerModule } from "@codebase/interface";

import { LiteratureMappingModule } from "../../../literature-mapping/literature-mapping.module";
import { LiteratureRelationsModule } from "../../../literature-relations/literature-relations.module";

import { TextsNavigationResolver } from "./texts-navigation.resolver";
import { TextsNavigationService } from "./texts-navigation.service";

/** Provides text ancestor and sibling navigation field resolution. */
@Module({
  controllers: [],
  exports: [TextsNavigationService],
  imports: [
    GraphqlServerModule,
    LiteratureMappingModule,
    LiteratureRelationsModule,
  ],
  providers: [TextsNavigationResolver, TextsNavigationService],
})
export class TextsNavigationModule {}
