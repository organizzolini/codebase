import { Entity } from "typeorm";

import {
  Describable,
  Nameable,
  PostgresqlUpdatableEntity,
  Sluggable,
} from "@codebase/persistence";

// 🧬 Entities

/** The width of every grammatical axis `name` and `slug`, in characters. */
const AXIS_TEXT_LENGTH = 32;

/**
 * The columns every grammatical axis table shares: a named value with a
 * required note, the instruction given to the model when the value applies.
 */
export abstract class GrammaticalAxis extends Sluggable(
  Describable(
    Nameable(PostgresqlUpdatableEntity, { length: AXIS_TEXT_LENGTH }),
    { required: true },
  ),
  { length: AXIS_TEXT_LENGTH },
) {}

/** One value of the grammatical aspect axis. */
@Entity({
  comment: "A grammatical aspect: how an action unfolds over time",
  name: "grammatical_aspects",
})
export class GrammaticalAspect extends GrammaticalAxis {}

/** One value of the grammatical deixis axis. */
@Entity({
  comment: "A grammatical deixis: the distance the statement points across",
  name: "grammatical_deixis",
})
export class GrammaticalDeixis extends GrammaticalAxis {}

/** One value of the grammatical form axis. */
@Entity({
  comment: "A grammatical form: the verb form the sentence is built on",
  name: "grammatical_forms",
})
export class GrammaticalForm extends GrammaticalAxis {}

/** One value of the grammatical mood axis. */
@Entity({
  comment: "A grammatical mood: the speaker's attitude toward the proposition",
  name: "grammatical_moods",
})
export class GrammaticalMood extends GrammaticalAxis {}

/** One value of the grammatical number axis. */
@Entity({
  comment: "A grammatical number: how many the subject is",
  name: "grammatical_numbers",
})
export class GrammaticalNumber extends GrammaticalAxis {}

/** One value of the grammatical person axis. */
@Entity({
  comment: "A grammatical person: who the subject is",
  name: "grammatical_persons",
})
export class GrammaticalPerson extends GrammaticalAxis {}

/** One value of the grammatical polarity axis. */
@Entity({
  comment: "A grammatical polarity: whether the statement affirms or negates",
  name: "grammatical_polarities",
})
export class GrammaticalPolarity extends GrammaticalAxis {}

/** One value of the grammatical tense axis. */
@Entity({
  comment: "A grammatical tense: the time an action or state is placed at",
  name: "grammatical_tenses",
})
export class GrammaticalTense extends GrammaticalAxis {}

/** One value of the grammatical voice axis. */
@Entity({
  comment:
    "A grammatical voice: the relationship between subject and verb action",
  name: "grammatical_voices",
})
export class GrammaticalVoice extends GrammaticalAxis {}
