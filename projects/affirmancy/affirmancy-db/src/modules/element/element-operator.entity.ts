import { Entity } from "typeorm";

import { LookupBase } from "../subject/lookup-base.entity";

/** How an element acts on another: strengthen, weaken, support or neutral. */
@Entity({ comment: "An element operator", name: "element_operators" })
export class ElementOperator extends LookupBase {}
