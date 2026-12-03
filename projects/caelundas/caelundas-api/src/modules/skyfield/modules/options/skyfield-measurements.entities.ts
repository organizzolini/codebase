import { ObjectType } from "@nestjs/graphql";

import { NightSkyMeasurementsEntity } from "../../../night-sky/modules/options/night-sky-measurements.entities";

// 🧬 Entities

/**
 * What building the skyfield measured, for the tuning view.
 */
@ObjectType("SkyfieldMeasurements")
export class SkyfieldMeasurementsEntity extends NightSkyMeasurementsEntity {}
