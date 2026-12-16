import { Module } from "@nestjs/common";

import { InstanceDiscoveryModule } from "../../../instance-discovery/instance-discovery.module";
import { DifferencesModule } from "../../../languages/modules/differences/differences.module";

import { FilesService } from "./files.service";

/**
 * Provides file and directory existence checking.
 *
 * Imported by the validation module, which runs it before delegating to any
 * language validator — a file that is absent cannot be compared.
 */
@Module({
  controllers: [],
  exports: [FilesService],
  imports: [InstanceDiscoveryModule, DifferencesModule],
  providers: [FilesService],
})
export class FilesModule {}
