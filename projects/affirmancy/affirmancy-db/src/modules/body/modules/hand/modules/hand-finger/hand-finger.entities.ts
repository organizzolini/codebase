import { Entity } from "typeorm";

import { LookupBase } from "../../../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** A finger of the hand, which a mount sits under and a phalanx belongs to. */
@Entity({ comment: "A finger of the hand", name: "hand_fingers" })
export class HandFinger extends LookupBase {}
