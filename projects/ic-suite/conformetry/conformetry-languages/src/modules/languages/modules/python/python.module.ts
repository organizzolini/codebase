import { Module } from "@nestjs/common";

import { PythonBridgeModule } from "../python-bridge/python-bridge.module";

import { PythonService } from "./python.service";

/**
 * Provides the Python language validator.
 */
@Module({
  controllers: [],
  exports: [PythonService],
  imports: [PythonBridgeModule],
  providers: [PythonService],
})
export class PythonModule {}
