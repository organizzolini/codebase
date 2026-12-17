import { Entity } from "typeorm";

import { GrammaticalAxis } from "../../../../../grammatical-axis/grammatical-axis.entities";

// 🧬 Entities

/** One value of the grammatical mood axis. */
@Entity({
  comment: "A grammatical mood: the speaker's attitude toward the proposition",
  name: "grammatical_moods",
})
export class GrammaticalMood extends GrammaticalAxis {}
