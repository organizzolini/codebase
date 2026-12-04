import { ObjectType } from "@nestjs/graphql";

import { SkyfieldMeasurementsEntity } from "./skyfield-measurements.entities";

// 🧬 Entities

/**
 * Deprecated alias of the skyfield measurements, named `NightSkyMeasurements`
 * for the deployed web. A stacked pull request removes it.
 */
@ObjectType("NightSkyMeasurements")
export class SkyfieldLegacyMeasurementsEntity extends SkyfieldMeasurementsEntity {}
