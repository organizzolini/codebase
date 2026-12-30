import { FiniteVerbForm, NominalForm } from "@codebase/lexico-db";

/** Builds a nominal form for the given case and number. */
export function createNominalForm(
  case_: NominalForm["case"],
  number: NominalForm["number"],
): NominalForm {
  return Object.assign(new NominalForm(), { case: case_, number });
}

/** Builds the singular present indicative active form for the given person. */
export function createPresentSingular(
  person: FiniteVerbForm["person"],
): FiniteVerbForm {
  return Object.assign(new FiniteVerbForm(), {
    mood: "indicative",
    number: "singular",
    person,
    tense: "present",
    voice: "active",
  });
}
