import { Entity } from "typeorm";

import { LookupBase } from "../subject/lookup-base.entity";

/** A compass direction that an element holds. */
@Entity({ comment: "A compass direction", name: "directions" })
export class Direction extends LookupBase {}
