import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical voice axis. */
@Entity({
  comment:
    "A grammatical voice: the relationship between subject and verb action",
  name: "grammatical_voices",
})
@Unique("grammatical_voices_natural_key", ["slug"])
export class GrammaticalVoice extends GrammaticalAxis {}
