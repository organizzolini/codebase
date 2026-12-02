import { Column, Entity, JoinColumn, ManyToOne, Unique } from "typeorm";

import { PostgresqlUpdatableEntity } from "@codebase/persistence";

import type { GrammaticalAspect } from "./grammatical-aspect.entity";
import type { GrammaticalDeixis } from "./grammatical-deixis.entity";
import type { GrammaticalForm } from "./grammatical-form.entity";
import type { GrammaticalMood } from "./grammatical-mood.entity";
import type { GrammaticalNumber } from "./grammatical-number.entity";
import type { GrammaticalPerson } from "./grammatical-person.entity";
import type { GrammaticalPolarity } from "./grammatical-polarity.entity";
import type { GrammaticalTense } from "./grammatical-tense.entity";
import type { GrammaticalVoice } from "./grammatical-voice.entity";
import type { Relation } from "typeorm";

/**
 * One affirmation grammar: a choice of value on each axis, where an unset axis
 * is left to the model. The name, slug and instructions are derived from the
 * joined rows, never stored.
 *
 * Two rows may not choose the same values, unset axes included. TypeORM cannot
 * declare `NULLS NOT DISTINCT`, so the migration adds it to this constraint.
 */
@Entity({
  comment: "An affirmation grammar: one value, or none, on each axis",
  name: "grammatical_combinations",
})
@Unique([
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
export class GrammaticalCombination extends PostgresqlUpdatableEntity {
  @JoinColumn({ name: "aspect_id" })
  @ManyToOne("GrammaticalAspect", { nullable: true, onDelete: "RESTRICT" })
  aspect?: null | Relation<GrammaticalAspect>;

  @JoinColumn({ name: "deixis_id" })
  @ManyToOne("GrammaticalDeixis", { nullable: true, onDelete: "RESTRICT" })
  deixis?: null | Relation<GrammaticalDeixis>;

  @Column("text", {
    comment: "What this grammar asserts, in a sentence",
  })
  description!: string;

  @Column("varchar", {
    comment: "The emoji that prefixes the derived name",
    length: 16,
  })
  emoji!: string;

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
