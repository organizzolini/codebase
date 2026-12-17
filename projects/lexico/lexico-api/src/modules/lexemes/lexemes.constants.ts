import {
  AdjectivalFormType,
  AdverbFormType,
  FiniteVerbFormType,
  GerundFormType,
  InfinitiveFormType,
  NominalFormType,
  ParticipleFormType,
  SupineFormType,
} from "./modules/forms/form.entities";
import {
  AdjectiveInflectionType,
  AdverbInflectionType,
  NounInflectionType,
  PrepositionInflectionType,
  UninflectedInflectionType,
  VerbInflectionType,
} from "./modules/inflections/inflection.entities";

// 🔐 Private Constants

// 🔑 Public Constants

/** Concrete types no resolver names, so `Form` interfaces resolve. */
export const ORPHANED_GRAPHQL_TYPES = [
  NominalFormType,
  FiniteVerbFormType,
  ParticipleFormType,
  AdverbFormType,
  InfinitiveFormType,
  GerundFormType,
  SupineFormType,
  AdjectivalFormType,
  NounInflectionType,
  VerbInflectionType,
  AdjectiveInflectionType,
  AdverbInflectionType,
  PrepositionInflectionType,
  UninflectedInflectionType,
] as const;
