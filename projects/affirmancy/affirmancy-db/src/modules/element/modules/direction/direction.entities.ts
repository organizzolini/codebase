import { Entity } from "typeorm";

import { LookupBase } from "../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** A compass direction that an element holds. */
@Entity({ comment: "A compass direction", name: "directions" })
export class Direction extends LookupBase {}
