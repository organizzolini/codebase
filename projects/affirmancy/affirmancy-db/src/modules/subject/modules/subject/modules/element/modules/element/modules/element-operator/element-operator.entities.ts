import { Entity, Unique } from "typeorm";

import { LookupBase } from "../../../../../../../lookup-base/lookup-base.entities";

// 🧬 Entities

/** How an element acts on another: strengthen, weaken, support or neutral. */
@Entity({ comment: "An element operator", name: "element_operators" })
@Unique("element_operators_natural_key", ["slug"])
export class ElementOperator extends LookupBase {}
