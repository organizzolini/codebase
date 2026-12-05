import { ArgsType as ArgumentsType, Field, Int } from "@nestjs/graphql";

import { Layout } from "./layout.entities";
import { TimelineScale } from "./timeline-scale.entities";

// ⚙️ Args

/**
 * Deprecated: what decides the days a layout shows around the day it opens on.
 */
@ArgumentsType()
export class WindowsArguments {
  @Field(() => Int, {
    deprecationReason: "There is no agenda layout; the agenda is the table.",
    description: "Ignored.",
    nullable: true,
  })
  agendaDays?: null | number;

  @Field(() => Date, {
    description:
      "An instant on the day the layout opens on, read as its UTC day.",
  })
  anchor!: Date | string;

  @Field(() => Layout, {
    description: "The calendar layout; the month when none is given.",
    nullable: true,
  })
  layout?: Layout | null;

  @Field(() => TimelineScale, {
    description: "The span the timeline shows; month by default.",
    nullable: true,
  })
  scale?: null | TimelineScale;
}
