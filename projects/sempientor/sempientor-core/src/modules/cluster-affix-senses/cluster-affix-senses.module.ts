import { Module } from "@nestjs/common";

import { ClusterAffixSensesService } from "./cluster-affix-senses.service";
import { ClusterVectorsModule } from "./modules/cluster-vectors/cluster-vectors.module";

/**
 * Registers the cluster affix senses service, which reads and writes only the
 * database and never the model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ClusterAffixSensesService],
  imports: [ClusterVectorsModule],
  providers: [ClusterAffixSensesService],
})
export class ClusterAffixSensesModule {}
