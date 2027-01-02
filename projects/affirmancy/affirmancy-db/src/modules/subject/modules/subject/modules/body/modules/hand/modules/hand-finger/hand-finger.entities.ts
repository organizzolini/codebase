import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** A finger of the hand, which a mount sits under and a phalanx belongs to. */
@Entity({ comment: "A finger of the hand", name: "hand_fingers" })
@Unique("hand_fingers_natural_key", ["slug"])
export class HandFinger extends LookupBase {}
