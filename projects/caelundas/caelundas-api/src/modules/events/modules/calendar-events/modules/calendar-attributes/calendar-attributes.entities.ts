import { Field, ObjectType } from "@nestjs/graphql";

import { Attributes } from "@codebase/interface/attributes";

import { TIMEZONE_DESCRIPTION } from "../../calendar-events.constants";

// 🧬 Entities

/** Everything a calendar query can name. */
@ObjectType("CaelundasAttributes")
export class CaelundasAttributesEntity extends Attributes {
  @Field(() => String, { description: TIMEZONE_DESCRIPTION })
  timezone!: string;
}
