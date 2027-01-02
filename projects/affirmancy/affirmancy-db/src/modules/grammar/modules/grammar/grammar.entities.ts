import { Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import {
  Describable,
  Emotable,
  Nameable,
  PostgresqlUpdatableEntity,
  Sluggable,
} from "@codebase/persistence";

import { GRAMMAR_EMOJI_LENGTH } from "./grammar.constants";

import type { GrammaticalAspect } from "../grammatical-axis/modules/grammatical-aspect/grammatical-aspect.entities";
import type { GrammaticalDeixis } from "../grammatical-axis/modules/grammatical-deixis/grammatical-deixis.entities";
import type { GrammaticalForm } from "../grammatical-axis/modules/grammatical-form/grammatical-form.entities";
import type { GrammaticalMood } from "../grammatical-axis/modules/grammatical-form/modules/grammatical-mood/grammatical-mood.entities";
import type { GrammaticalNumber } from "../grammatical-axis/modules/grammatical-number/grammatical-number.entities";
import type { GrammaticalPerson } from "../grammatical-axis/modules/grammatical-person/grammatical-person.entities";
import type { GrammaticalPolarity } from "../grammatical-axis/modules/grammatical-polarity/grammatical-polarity.entities";
import type { GrammaticalTense } from "../grammatical-axis/modules/grammatical-tense/grammatical-tense.entities";
import type { GrammaticalVoice } from "../grammatical-axis/modules/grammatical-voice/grammatical-voice.entities";
import type { Relation } from "typeorm";

// 🧬 Entities

/**
 * One affirmation grammar: a value on each axis, or none. The seed builds its
 * name and slug from the values. No two rows choose the same values; the
 * migration adds `NULLS NOT DISTINCT`.
 */
@Entity({
  comment: "An affirmation grammar: one value, or none, on each axis",
  name: "grammars",
})
@Unique("grammars_natural_key", [
  "aspect",
  "deixis",
  "form",
  "mood",
  "number",
  "person",
  "polarity",
  "tense",
  "voice",
])
export class Grammar extends Sluggable(
  Describable(
    Nameable(
      Emotable(PostgresqlUpdatableEntity, {
        length: GRAMMAR_EMOJI_LENGTH,
        required: true,
      }),
    ),
    { required: true },
  ),
) {
  @JoinColumn({ name: "aspect_id" })
  @ManyToOne("GrammaticalAspect", { nullable: true, onDelete: "RESTRICT" })
  aspect?: null | Relation<GrammaticalAspect>;

  @JoinColumn({ name: "deixis_id" })
  @ManyToOne("GrammaticalDeixis", { nullable: true, onDelete: "RESTRICT" })
  deixis?: null | Relation<GrammaticalDeixis>;

  @JoinColumn({ name: "form_id" })
  @ManyToOne("GrammaticalForm", { nullable: true, onDelete: "RESTRICT" })
  form?: null | Relation<GrammaticalForm>;

  @JoinColumn({ name: "mood_id" })
  @ManyToOne("GrammaticalMood", { nullable: true, onDelete: "RESTRICT" })
  mood?: null | Relation<GrammaticalMood>;

  @JoinColumn({ name: "number_id" })
  @ManyToOne("GrammaticalNumber", { nullable: true, onDelete: "RESTRICT" })
  number?: null | Relation<GrammaticalNumber>;

  @JoinColumn({ name: "person_id" })
  @ManyToOne("GrammaticalPerson", { nullable: true, onDelete: "RESTRICT" })
  person?: null | Relation<GrammaticalPerson>;

  @JoinColumn({ name: "polarity_id" })
  @ManyToOne("GrammaticalPolarity", { nullable: true, onDelete: "RESTRICT" })
  polarity?: null | Relation<GrammaticalPolarity>;

  @JoinColumn({ name: "tense_id" })
  @ManyToOne("GrammaticalTense", { nullable: true, onDelete: "RESTRICT" })
  tense?: null | Relation<GrammaticalTense>;

  @JoinColumn({ name: "voice_id" })
  @ManyToOne("GrammaticalVoice", { nullable: true, onDelete: "RESTRICT" })
  voice?: null | Relation<GrammaticalVoice>;
}
