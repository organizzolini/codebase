import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical voice axis. */
@Entity({
  comment:
    "A grammatical voice: the relationship between subject and verb action",
  name: "grammatical_voices",
})
export class GrammaticalVoice extends GrammaticalAxis {}
