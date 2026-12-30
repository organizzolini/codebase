import { Module } from "@nestjs/common";

import { PythonImportGraphModule } from "./modules/python-import-graph/python-import-graph.module";
import { PythonProjectModule } from "./modules/python-project/python-project.module";
import { PythonService } from "./python.service";

/**
 * Provides the `python` module's public surface, `PythonService`.
 *
 * `PythonProjectModule` and `PythonImportGraphModule` stay internal
 * collaborators — not re-exported — so a consumer of this package reaches
 * every Python capability through one facade.
 */
@Module({
  controllers: [],
  exports: [PythonService],
  imports: [PythonImportGraphModule, PythonProjectModule],
  providers: [PythonService],
})
export class PythonModule {}
