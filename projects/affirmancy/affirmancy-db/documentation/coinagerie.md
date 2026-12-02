<!-- coinagerie:start -->

## 🪙 Coinagerie

The words this project uses, regenerated with this project's `coinagerie-check:write` Nx target.

- **aa**: A run of letters inside a hexadecimal constraint name that TypeORM generated in the migration; it carries no meaning.
- **angle**: The separation, in degrees, between the two points an astrology aspect joins, held in `angle` of `AstrologyAspect` in `astrology-aspect.entity.ts`; a numeric column with two decimal places, checked to be at least 0 and under 360.
- **aspect**: Two things share this word. The grammatical aspect axis is how an action unfolds over time (simple, perfective, habitual and so on), held in `GrammaticalAspect` in `grammatical-aspect.entity.ts`, and a grammar names at most one value. The astrology aspect is the angle between two points, held in `AstrologyAspect` in `astrology-aspect.entity.ts`.
- **asteroid**: One of the six minor bodies the astrology subjects track (Chiron, Lilith, Ceres, Pallas, Juno, Vesta), held in `AstrologyAsteroid` in `astrology-asteroid.entity.ts`. Lilith and Chiron stay asteroids here, not planets.
- **ba**: A run of letters inside a hexadecimal constraint name that TypeORM generated in the migration; it carries no meaning.
- **chemical**: The alchemical element (Sulfur, Salt, Mercury) paired with a modality, held in `chemical` of `Modality` in `modality.entity.ts`; unrelated to modern chemistry.
- **composition**: The two primary elements and the operator a compound element is made of, held in `ElementComposition` in `element-composition.entity.ts`; Steam is Fire - Water.
- **degree**: A unit of angle, one 360th of a circle, in which an aspect's `angle` is stated.
- **denominator**: The bottom of the fraction of a circle an aspect spans, held in `fractionDenominator` of `AstrologyAspect`; checked to be above zero.
- **detriment**: The sign position where a planet is weakest because it opposes its domicile, held as the `detrimentPlanet` link of `AstrologySign` in `astrology-sign.entity.ts`. Everyday "detriment" means harm; here it is one of the four dignity cells of a sign.
- **df**: A run of letters inside a hexadecimal constraint name that TypeORM generated in the migration; it carries no meaning.
- **dfc**: A run of letters inside a hexadecimal constraint name that TypeORM generated in the migration; it carries no meaning.
- **dignity**: One of the four traditional strengths of a planet in a sign (domicile, exaltation, detriment, fall), held as four planet links on `AstrologySign` in `astrology-sign.entity.ts`. Everyday "dignity" means poise; here it is a planet-in-sign rating.
- **domicile**: The sign a planet rules, where it is strongest, held as the `domicilePlanet` link of `AstrologySign` in `astrology-sign.entity.ts`. Everyday "domicile" means a home; here it is one of the four dignity cells of a sign.
- **ea**: A run of letters inside a hexadecimal constraint name that TypeORM generated in the migration; it carries no meaning.
- **eac**: A run of letters inside a hexadecimal constraint name that TypeORM generated in the migration; it carries no meaning.
- **exaltation**: The sign where a planet is honored, a strength just below its domicile, held as the `exaltationPlanet` link of `AstrologySign` in `astrology-sign.entity.ts`. The workbook swapped this column with detriment; the seeds hold the corrected table.
- **fall**: The sign where a planet is weakest in honor because it opposes its exaltation, held as the `fallPlanet` link of `AstrologySign` in `astrology-sign.entity.ts`; not the season or an act of falling.
- **fd**: A run of letters inside a hexadecimal constraint name that TypeORM generated in the migration; it carries no meaning.
- **fire**: The first primary element in `element.constants.ts` (order 3 in `subjects.py`), with the season Summer, the time Noon, the direction South and the world Atziluth.
- **garnet**: The first gemstone in `gemstone.constants.ts`, born in January and colored Red.
- **gold**: The first metal in `metal.constants.ts`, the metal of the Sun; not the color.
- **grammar**: One affirmation grammar: a choice of one value, or none, on each of the nine axes, stored as a `GrammaticalCombination`. The `src/modules/grammar` module owns the tables and `GrammarService.seed`.
- **grammatical**: Prefix of every table and entity for the grammar axes and their combinations, such as `GrammaticalMood` and `grammatical_moods`.
- **modality**: The quality of a sign by its place in a season (Cardinal, Fixed, Mutable), held in `Modality` in `modality.entity.ts`; each sign links to one, and Ophiuchus to none.
- **monday**: The weekday whose subject has order 1 in `weekday.constants.ts`, ruled by the Moon; the week starts here, as it does in `subjects.py`, not on Sunday.
- **north**: A compass direction, held in `Direction` in `direction.entity.ts` and linked from Earth; also the first word of the North Node subject in `astrology-node.constants.ts`.
- **numerator**: The top of the fraction of a circle an aspect spans, held in `fractionNumerator` of `AstrologyAspect`; checked to be above zero.
- **ophiuchus**: The thirteenth sign, order 13 in `astrology-sign.constants.ts`, which has an emoji and a symbol but no modality, polarity or dignity links.
- **planet**: A classical astrology body, from the Sun to Pluto, held as a subject in `AstrologyPlanet` in `astrology-planet.entity.ts`; the Sun and Moon count, and Lilith and Chiron do not. Signs link to planets for their dignities and weekdays link to the planet that rules them.
- **pluto**: The tenth planet in `astrology-planet.constants.ts`; it stays a planet here, whatever astronomy says.
- **polarity**: Two things share this word. The grammatical polarity axis is whether a sentence affirms or negates, held in `GrammaticalPolarity` in `grammatical-polarity.entity.ts`. The astrology polarity is Positive or Negative, held in `Polarity` in `polarity.entity.ts`; the workbook calls them Active and Passive, and Active maps to Positive.
- **quincunx**: The aspect of 150 degrees, five twelfths of a circle, in `astrology-aspect.constants.ts`; its fraction was lost to a date in the workbook and recovered from the angle.
- **sand**: A compound element in `element.constants.ts`, Air - Earth; its symbol is stored as the workbook gives it, without the operator.
- **saturn**: The seventh planet in `astrology-planet.constants.ts`, which rules Saturday.
- **season**: A time of year or a festival that marks one, held in `Season` in `season.entity.ts`: the four seasons, then Midsummer, Mabon, Ostara and Yule. An element links to one.
- **semisextile**: The aspect of 30 degrees, one twelfth of a circle, in `astrology-aspect.constants.ts`; the workbook files it as a major aspect.
- **septile**: The aspect of about 51.43 degrees, one seventh of a circle, in `astrology-aspect.constants.ts`; a minor aspect, with its angle held to two decimals.
- **steam**: A compound element in `element.constants.ts`, Fire - Water, with the emoji ♨️.
- **strengthen**: The element operator whose sign is `*`, held as a row of `ElementOperator` in `element-operator.entity.ts`; Fire has it as its operator and Energy is Fire * Fire.
- **trine**: The aspect of 120 degrees, one third of a circle, in `astrology-aspect.constants.ts`.
- **updatable**: Name of the `PostgresqlUpdatableEntity` base class from @codebase/persistence, which gives a row its id, created and updated columns but no soft delete; the grammar tables extend it.
- **vesta**: The sixth asteroid in `astrology-asteroid.constants.ts`, whose emoji joins a bird and fire with a zero-width joiner.
- **weaken**: The element operator whose sign is `-`, held as a row of `ElementOperator` in `element-operator.entity.ts`; Air has it as its operator and Steam is Fire - Water.
- **weekday**: One of the seven days of the week as a subject, held in `Weekday` in `weekday.entity.ts`; each links to the classical planet that rules it.
- **winter**: The season linked from Earth, held in `Season` in `season.entity.ts`; the lookup seeding test also uses it as sample data.
- **world**: One of the four Kabbalah worlds (Atziluth, Briah, Yetzirah, Assiah), held in `KabbalahWorld` in `kabbalah-world.entity.ts`; each primary element links to one.

<!-- coinagerie:end -->
