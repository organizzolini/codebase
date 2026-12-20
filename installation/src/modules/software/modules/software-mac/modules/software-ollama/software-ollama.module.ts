import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { SoftwareBrewModule } from "../../../software-brew/software-brew.module";

import { SoftwareOllamaService } from "./software-ollama.service";

/** Provides the software ollama installer. */
@Module({
  controllers: [],
  exports: [SoftwareOllamaService],
  imports: [LoggerModule, ProcessesModule, SoftwareBrewModule],
  providers: [SoftwareOllamaService],
})
export class SoftwareOllamaModule {}
