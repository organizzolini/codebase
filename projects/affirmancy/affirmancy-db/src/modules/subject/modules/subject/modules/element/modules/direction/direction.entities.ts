import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** A compass direction that an element holds. */
@Entity({ comment: "A compass direction", name: "directions" })
@Unique("directions_natural_key", ["slug"])
export class Direction extends LookupBase {}
