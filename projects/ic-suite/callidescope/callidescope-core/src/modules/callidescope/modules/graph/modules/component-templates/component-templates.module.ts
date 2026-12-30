import { Module } from "@nestjs/common";

import { CallablesModule } from "../../../../../callables/callables.module";

import { ComponentTemplatesService } from "./component-templates.service";
import { TagsModule } from "./modules/tags/tags.module";

/**
 * Provides the component templates collected from callables.
 */
@Module({
  controllers: [],
  exports: [ComponentTemplatesService],
  imports: [CallablesModule, TagsModule],
  providers: [ComponentTemplatesService],
})
export class ComponentTemplatesModule {}
