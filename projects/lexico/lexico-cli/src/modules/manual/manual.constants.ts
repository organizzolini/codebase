import type {
  ManualDeclinedLexeme,
  ManualDeletionLexeme,
  ManualPraenomenAbbreviation,
} from "./manual.types";

// 🔐 Private Constants

const CAESO_ABBREVIATION = "k";

const MINO_ABBREVIATION = "min";

// 🔑 Public Constants

/** Pronouns and adjectives whose Wiktionary entries are replaced by hand. */
export const MANUAL_DECLINED_LEXEMES: readonly ManualDeclinedLexeme[] = [
  {
    declension: "first/second",
    forms: {
      feminine: {
        ablative: { plural: ["hīs"], singular: ["hāc"] },
        accusative: { plural: ["hās"], singular: ["hanc"] },
        dative: { plural: ["hīs"], singular: ["huic"] },
        genitive: { plural: ["hārum"], singular: ["huius", "hujus"] },
        nominative: { plural: ["hae"], singular: ["haec"] },
      },
      masculine: {
        ablative: { plural: ["hīs"], singular: ["hōc"] },
        accusative: { plural: ["hōs"], singular: ["hunc"] },
        dative: { plural: ["hīs"], singular: ["huic"] },
        genitive: { plural: ["hōrum"], singular: ["huius", "hujus"] },
        nominative: { plural: ["hī"], singular: ["hic"] },
      },
      neuter: {
        ablative: { plural: ["hīs"], singular: ["hōc"] },
        accusative: { plural: ["haec"], singular: ["hoc"] },
        dative: { plural: ["hīs"], singular: ["huic"] },
        genitive: { plural: ["hōrum"], singular: ["huius", "hujus"] },
        nominative: { plural: ["haec"], singular: ["hoc"] },
      },
    },
    lemma: "hic",
    partOfSpeech: "pronoun",
    translations: ["he, she, it; ", "this (thing); these (things)"],
  },
  {
    declension: "first/second",
    forms: {
      feminine: {
        ablative: { plural: ["illīs"], singular: ["illā"] },
        accusative: { plural: ["illās"], singular: ["illam"] },
        dative: { plural: ["illīs"], singular: ["illī"] },
        genitive: { plural: ["illārum"], singular: ["illīus"] },
        nominative: { plural: ["illae"], singular: ["illa"] },
      },
      masculine: {
        ablative: { plural: ["illīs"], singular: ["illō"] },
        accusative: { plural: ["illōs"], singular: ["illum"] },
        dative: { plural: ["illīs"], singular: ["illī"] },
        genitive: { plural: ["illōrum"], singular: ["illīus"] },
        nominative: { plural: ["illī"], singular: ["ille"] },
      },
      neuter: {
        ablative: { plural: ["illīs"], singular: ["illōc"] },
        accusative: { plural: ["illa"], singular: ["illud"] },
        dative: { plural: ["illīs"], singular: ["illī"] },
        genitive: { plural: ["illōrum"], singular: ["illīus"] },
        nominative: { plural: ["illa"], singular: ["illud"] },
      },
    },
    lemma: "ille",
    partOfSpeech: "pronoun",
    translations: [
      "that (thing); those (things)",
      "(Vulgar Latin) he, she, it (third-person personal pronoun)",
    ],
  },
  {
    declension: "third",
    forms: {
      feminine: {
        ablative: { plural: ["omnibus"], singular: ["omnī"] },
        accusative: { plural: ["omnēs", "omnīs"], singular: ["omnem"] },
        dative: { plural: ["omnibus"], singular: ["omnī"] },
        genitive: { plural: ["omnium"], singular: ["omnis"] },
        nominative: { plural: ["omnēs"], singular: ["omnis"] },
        vocative: { plural: ["omnēs"], singular: ["omnis"] },
      },
      masculine: {
        ablative: { plural: ["omnibus"], singular: ["omnī"] },
        accusative: { plural: ["omnēs", "omnīs"], singular: ["omnem"] },
        dative: { plural: ["omnibus"], singular: ["omnī"] },
        genitive: { plural: ["omnium"], singular: ["omnis"] },
        nominative: { plural: ["omnēs"], singular: ["omnis"] },
        vocative: { plural: ["omnēs"], singular: ["omnis"] },
      },
      neuter: {
        ablative: { plural: ["omnibus"], singular: ["omnī"] },
        accusative: { plural: ["omnia"], singular: ["omne"] },
        dative: { plural: ["omnibus"], singular: ["omnī"] },
        genitive: { plural: ["omnium"], singular: ["omnis"] },
        nominative: { plural: ["omnia"], singular: ["omne"] },
        vocative: { plural: ["omnia"], singular: ["omne"] },
      },
    },
    lemma: "omnis",
    partOfSpeech: "adjective",
    translations: ["every (sg), all (pl)"],
  },
];

export const MANUAL_LEXEMES_TO_DELETE: readonly ManualDeletionLexeme[] = [
  { disambiguator: 0, lemma: "qui" },
  { disambiguator: 0, lemma: "quis" },
  { disambiguator: 0, lemma: "latinitas" },
  { disambiguator: 0, lemma: "ille" },
  { disambiguator: 1, lemma: "ille" },
  { disambiguator: 0, lemma: "omnis" },
];

export const PRAENOMEN_ABBREVIATIONS: Readonly<
  Record<string, ManualPraenomenAbbreviation>
> = {
  a: { feminine: "aula", masculine: "aulus" },
  agr: { masculine: "agrippa" },
  ap: { feminine: "appia", masculine: "appius" },
  c: { feminine: "gaia", masculine: "gaius" },
  [CAESO_ABBREVIATION]: { masculine: "caeso" },
  d: { feminine: "decima", masculine: "decimo" },
  f: { feminine: "fausta", masculine: "faustus" },
  gn: { feminine: "gnaea", masculine: "gnaeus" },
  h: { feminine: "hosta" },
  l: { feminine: "lucia", masculine: "lucius" },
  m: { feminine: "marcia", masculine: "marcus" },
  "m'": { feminine: "mania", masculine: "manius" },
  mai: { feminine: "maio" },
  mam: { feminine: "mamerca", masculine: "mamercus" },
  [MINO_ABBREVIATION]: { feminine: "mino" },
  n: { feminine: "numeria", masculine: "numerius" },
  o: { masculine: "octavius" },
  oct: { feminine: "octavia" },
  opet: { masculine: "opiter" },
  p: { masculine: "publius" },
  post: { feminine: "postuma", masculine: "postumus" },
  pro: { feminine: "procula", masculine: "proculus" },
  q: { feminine: "quinta", masculine: "quintus" },
  s: { masculine: "spurius" },
  sec: { feminine: "secunda" },
  seq: { feminine: "secunda" },
  ser: { feminine: "servia", masculine: "servius" },
  sert: { masculine: "sertor" },
  sex: { feminine: "sexta", masculine: "sextus" },
  sp: { feminine: "spuria" },
  st: { feminine: "statia", masculine: "statius" },
  t: { feminine: "titia", masculine: "titus" },
  ti: { feminine: "tiberia", masculine: "tiberius" },
  v: { feminine: "vibia", masculine: "vibius" },
  vol: { feminine: "volusa", masculine: "volesus" },
  vop: { feminine: "vopisca", masculine: "vopiscus" },
};
