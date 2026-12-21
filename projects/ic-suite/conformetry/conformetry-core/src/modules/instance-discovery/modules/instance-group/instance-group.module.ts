import { Module } from "@nestjs/common";

import { InstanceGroupService } from "./instance-group.service";

/**
 * Provides the reading of an instance group's own fields.
 *
 * Kept in its own module so instance discovery imports it like every other nested unit.
 */
@Module({
  controllers: [],
  exports: [InstanceGroupService],
  imports: [],
  providers: [InstanceGroupService],
})
export class InstanceGroupModule {}
