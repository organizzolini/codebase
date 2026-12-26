import { ObjectType } from "@nestjs/graphql";

import { Attributes } from "@codebase/interface/attributes";

// 🧬 Entities

/** Everything a calendar query can name. */
@ObjectType("CaelundasAttributes")
export class CaelundasAttributesEntity extends Attributes {}
