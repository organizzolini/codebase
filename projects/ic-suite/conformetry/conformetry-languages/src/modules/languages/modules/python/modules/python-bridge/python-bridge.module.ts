import { Module } from "@nestjs/common";

import { DifferencesModule } from "../../../../../differences/differences.module";
import { ScoringModule } from "../../../../../scoring/scoring.module";

import { PythonBridgeService } from "./python-bridge.service";

/**
 * Runs Python conformance checks through the Python interpreter.
 *
 * A notebook's code cells are Python, so the Python and Jupyter validators share it.
 */
@Module({
  controllers: [],
  exports: [PythonBridgeService],
  imports: [DifferencesModule, ScoringModule],
  providers: [PythonBridgeService],
})
export class PythonBridgeModule {}
