import { InputType } from "@nestjs/graphql";

import { NightSkyInput } from "../../../night-sky/modules/options/night-sky-input.entities";

// 📥 Inputs

/**
 * Every option the skyfield builder takes. Anything left out takes the
 * builder's default.
 */
@InputType("SkyfieldInput")
export class SkyfieldInput extends NightSkyInput {}
