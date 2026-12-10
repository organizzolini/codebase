import { Module } from "@nestjs/common";

import { SempientorAssaySurveyModule } from "@codebase/sempientor-core";

import { AssayCommand } from "./assay.command";

/**
 * Registers the `assay` command over the survey assay service, whose model
 * binds to OpenRouter and reads its variables on first use.
 */
@Module({
  controllers: [],
  exports: [AssayCommand],
  imports: [SempientorAssaySurveyModule],
  providers: [AssayCommand],
})
export class AssayModule {}
