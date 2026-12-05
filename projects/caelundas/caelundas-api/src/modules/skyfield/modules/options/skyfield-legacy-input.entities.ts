import { InputType } from "@nestjs/graphql";

import { SkyfieldInput } from "./skyfield-input.entities";

// 📥 Inputs

/**
 * Deprecated alias of the skyfield input: the deployed web declares
 * `NightSkyInput`. A stacked pull request removes it.
 */
@InputType("NightSkyInput")
export class SkyfieldLegacyInput extends SkyfieldInput {}
