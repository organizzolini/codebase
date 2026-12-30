import { VectorsService } from "../../src/modules/embed-senses/modules/vectors/vectors.service";
import { WIDTH } from "../vectors";

import type { DatabaseTestingModule } from "@codebase/persistence/testing";

/** The model a placed embedding claims, the deterministic model's own. */
export const BASE_MODEL = "deterministic/text-hash";

const vectors = new VectorsService();

/** A stored sense, by its word and place among its senses. */
interface PlacedSense {
  readonly id: string;
  readonly lemma: string;
  readonly position: number;
}

/** Takes every sense's embedding away. */
export async function clearSenses(
  database: DatabaseTestingModule,
): Promise<void> {
  await database.dataSource.query(
    `update senses set embedding = null, embedding_model = null,
            embedding_dimensions = null, embedding_version = null`,
  );
}

/** Gives every induced sense of an affix this vector as its centroid. */
export async function placeCentroids(
  database: DatabaseTestingModule,
  form: string,
  vector: number[],
): Promise<void> {
  await database.dataSource.query(
    `update morpheme_senses m set embedding = $2::halfvec(${WIDTH}), embedding_model = $3
       from morphemes a where a.id = m.morpheme_id and a.form = $1`,
    [form, vectors.vectorLiteral(vector), BASE_MODEL],
  );
}

/** Gives a sense this vector, as the model that made it. */
export async function placeSense(
  database: DatabaseTestingModule,
  id: string | undefined,
  vector: number[],
  {
    dimensions = WIDTH,
    model = BASE_MODEL,
  }: { readonly dimensions?: number; readonly model?: string } = {},
): Promise<void> {
  await database.dataSource.query(
    `update senses set embedding = $2::halfvec(${WIDTH}), embedding_model = $3,
            embedding_dimensions = $4, embedding_version = 'test' where id = $1`,
    [id, vectors.vectorLiteral(vector), model, dimensions],
  );
}

/**
 * Gives every sense the vector its word and position call for, which makes
 * the clusters. Returns the senses in word order.
 */
export async function placeSenses(
  database: DatabaseTestingModule,
  model: string,
  vectorOf: (lemma: string, position: number) => number[],
): Promise<PlacedSense[]> {
  const senses = await database.dataSource.query<PlacedSense[]>(
    `select s.id, w.lemma, s.position from senses s join words w on w.id = s.word_id
      order by w.lemma, s.position`,
  );

  await database.dataSource.query(
    `update senses set embedding = v.vector::halfvec(${WIDTH}),
            embedding_model = $3, embedding_dimensions = ${WIDTH}, embedding_version = 'test'
       from unnest($1::uuid[], $2::text[]) as v(id, vector) where senses.id = v.id`,
    [
      senses.map(({ id }) => id),
      senses.map(({ lemma, position }) =>
        vectors.vectorLiteral(vectorOf(lemma, position)),
      ),
      model,
    ],
  );

  return senses;
}
