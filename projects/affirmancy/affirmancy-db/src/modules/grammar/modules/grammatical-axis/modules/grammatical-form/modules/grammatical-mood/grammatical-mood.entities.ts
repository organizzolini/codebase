import { Entity, Unique } from "typeorm";

import { GrammaticalAxis } from "../../../../grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical mood axis. */
@Entity({
  comment: "A grammatical mood: the speaker's attitude toward the proposition",
  name: "grammatical_moods",
})
@Unique("grammatical_moods_natural_key", ["slug"])
export class GrammaticalMood extends GrammaticalAxis {}
