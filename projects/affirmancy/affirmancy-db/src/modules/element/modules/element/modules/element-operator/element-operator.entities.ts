import { Entity } from "typeorm";

import { LookupBase } from "../../../../../subject/modules/lookup-base/lookup-base.entities";

// 🧬 Entities

/** How an element acts on another: strengthen, weaken, support or neutral. */
@Entity({ comment: "An element operator", name: "element_operators" })
export class ElementOperator extends LookupBase {}
