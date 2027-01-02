# AffirmancyDb Entity Relationship Diagram

<!-- postgresql-erd:start -->

[grammars (21 tables)](#grammars-21-tables) · [angelic\_choirs (2 tables)](#angelic_choirs-2-tables) · [astrology\_aspects (2 tables)](#astrology_aspects-2-tables) · [elements (37 tables)](#elements-37-tables) · [runes (2 tables)](#runes-2-tables) · [sins (2 tables)](#sins-2-tables) · [Standalone tables](#standalone-tables)

## grammars (21 tables)

```mermaid
erDiagram
  direction LR
  affirmations }o--|| grammars : grammar
  grammars }o--|| grammatical_aspects : aspect
  grammars }o--|| grammatical_deixis : deixis
  grammars }o--|| grammatical_forms : form
  grammars }o--|| grammatical_moods : mood
  grammars }o--|| grammatical_numbers : number
  grammars }o--|| grammatical_persons : person
  grammars }o--|| grammatical_polarities : polarity
  grammars }o--|| grammatical_tenses : tense
  grammars }o--|| grammatical_voices : voice
  grammar_examples }o--|| grammars : parent
  grammatical_aspect_examples }o--|| grammatical_aspects : parent
  grammatical_deixis_examples }o--|| grammatical_deixis : parent
  grammatical_form_examples }o--|| grammatical_forms : parent
  grammatical_mood_examples }o--|| grammatical_moods : parent
  grammatical_number_examples }o--|| grammatical_numbers : parent
  grammatical_person_examples }o--|| grammatical_persons : parent
  grammatical_polarity_examples }o--|| grammatical_polarities : parent
  grammatical_tense_examples }o--|| grammatical_tenses : parent
  grammatical_voice_examples }o--|| grammatical_voices : parent
  affirmations {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string subject_id "not nullable"
    enum subject_type "not nullable"
    string text "not nullable"
    string thread_id "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammars {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammar_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_aspects {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_aspect_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_deixis {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_deixis_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_forms {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_form_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_moods {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_mood_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_numbers {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_number_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_persons {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_person_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_polarities {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_polarity_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_tenses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_tense_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_voices {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string name "not nullable"
    string note "not nullable"
    string slug "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  grammatical_voice_examples {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    int rank "not nullable"
    string text "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

## angelic\_choirs (2 tables)

```mermaid
erDiagram
  direction LR
  angelic_choirs }o--|| angelic_choir_spheres : angelicChoirSphere
  angelic_choirs {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  angelic_choir_spheres {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

## astrology\_aspects (2 tables)

```mermaid
erDiagram
  direction LR
  astrology_aspects }o--|| aspect_classes : aspectClass
  aspect_classes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_aspects {
    string id PK "not nullable"
    float angle "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    int fraction_denominator "not nullable"
    int fraction_numerator "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

## elements (37 tables)

```mermaid
erDiagram
  direction LR
  astrology_planets }o--|| metals : metal
  astrology_signs }o--|| astrology_planets : detrimentPlanet
  astrology_signs }o--|| astrology_planets : domicilePlanet
  astrology_signs }o--|| elements : element
  astrology_signs }o--|| astrology_planets : exaltationPlanet
  astrology_signs }o--|| astrology_planets : fallPlanet
  astrology_signs }o--|| modalities : modality
  astrology_signs }o--|| polarities : polarity
  astrology_sign_decans }o--|| astrology_decans : astrologyDecan
  astrology_sign_decans }o--|| astrology_planets : planet
  astrology_sign_decans }o--|| astrology_signs : sign
  body_regions }o--|| astrology_signs : sign
  card_ranks }o--|| sefirahs : sefirah
  card_suits }o--|| elements : element
  chakras }o--|| colors : color
  chakras }o--|| elements : element
  chakras }o--|| solfeggios : solfeggio
  elements }o--|| directions : direction
  elements }o--|| element_operators : operator
  elements }o--|| seasons : season
  elements }o--|| time_of_days : timeOfDay
  elements }o--|| kabbalah_worlds : world
  element_compositions }o--|| elements : element
  element_compositions }o--|| elements : firstElement
  element_compositions }o--|| element_operators : operator
  element_compositions }o--|| elements : secondElement
  gemstones }o--|| colors : color
  guidonian_hand_positions }o--|| pitches : alternatePitch
  guidonian_hand_positions }o--|| hand_phalanxes : handPhalanx
  guidonian_hand_positions }o--|| pitches : pitch
  guidonian_hand_position_syllables }o--|| guidonian_hand_positions : guidonianHandPosition
  guidonian_hand_position_syllables }o--|| hexachords : hexachord
  guidonian_hand_position_syllables }o--|| solfeggios : solfeggio
  hand_phalanxes }o--|| hand_fingers : finger
  hand_phalanxes }o--|| astrology_planets : planet
  hand_phalanxes }o--|| astrology_signs : sign
  hand_regions }o--|| hand_fingers : finger
  hand_regions }o--|| astrology_planets : planet
  hebrew_letters }o--|| elements : element
  hebrew_letters }o--|| sefirahs : firstSefirah
  hebrew_letters }o--|| hebrew_letter_classes : letterClass
  hebrew_letters }o--|| astrology_planets : planet
  hebrew_letters }o--|| sefirahs : secondSefirah
  hebrew_letters }o--|| astrology_signs : sign
  lenormand_cards }o--|| astrology_asteroids : asteroid
  lenormand_cards }o--|| card_ranks : cardRank
  lenormand_cards }o--|| chakras : chakra
  lenormand_cards }o--|| card_decks : deck
  lenormand_cards }o--|| elements : element
  lenormand_cards }o--|| modalities : modality
  lenormand_cards }o--|| astrology_planets : planet
  lenormand_cards }o--|| playing_card_suits : playingCardSuit
  lenormand_cards }o--|| polarities : polarity
  lenormand_cards }o--|| sefirahs : sefirah
  lenormand_cards }o--|| astrology_signs : sign
  playing_card_suits }o--|| card_suits : tarotSuit
  sefirahs }o--|| chakras : chakra
  sefirahs }o--|| colors : color
  sefirahs }o--|| kabbalah_worlds : world
  tarot_cards }o--|| astrology_sign_decans : astrologySignDecan
  tarot_cards }o--|| card_ranks : cardRank
  tarot_cards }o--|| chakras : chakra
  tarot_cards }o--|| card_decks : deck
  tarot_cards }o--|| elements : element
  tarot_cards }o--|| hebrew_letters : hebrewLetter
  tarot_cards }o--|| modalities : modality
  tarot_cards }o--|| astrology_planets : planet
  tarot_cards }o--|| polarities : polarity
  tarot_cards }o--|| astrology_signs : sign
  tarot_cards }o--|| card_suits : suit
  weekdays }o--|| astrology_planets : planet
  astrology_asteroids {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_decans {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_planets {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_signs {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_sign_decans {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  body_regions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  card_decks {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  card_ranks {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    string numeral "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  card_suits {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  chakras {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int petals "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    string syllable "nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  colors {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  directions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  elements {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  element_compositions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  element_operators {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  gemstones {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    int month "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  guidonian_hand_positions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    string note_name "not nullable"
    int position "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  guidonian_hand_position_syllables {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hand_fingers {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hand_phalanxes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int position "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hand_regions {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hebrew_letters {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string governs "not nullable"
    string name "not nullable"
    string note "nullable"
    int pathNumber "not nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hebrew_letter_classes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string governs "not nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  hexachords {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string starting_letter "not nullable"
    string symbol "nullable"
    string traditional_name "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  kabbalah_worlds {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  lenormand_cards {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  metals {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  modalities {
    string id PK "not nullable"
    string chemical "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  pitches {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string flat_name "not nullable"
    float frequency_hertz "not nullable"
    string letter "not nullable"
    int midi_note_number "not nullable"
    string name "not nullable"
    string note "nullable"
    int octave "not nullable"
    int pitch_class "not nullable"
    int rank "not nullable"
    string sharp_name "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  playing_card_suits {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  polarities {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  seasons {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  sefirahs {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string hebrewName "not nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  solfeggios {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string intervalEmoji "not nullable"
    string intervalName "not nullable"
    string modeName "not nullable"
    string name "not nullable"
    string note "nullable"
    string pitch "not nullable"
    int rank "not nullable"
    int ratioDenominator "not nullable"
    int ratioNumerator "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    string tonalFunction "not nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  tarot_cards {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  time_of_days {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  weekdays {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

## runes (2 tables)

```mermaid
erDiagram
  direction LR
  runes }o--|| rune_aetts : aett
  runes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string letter "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  rune_aetts {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "nullable"
    string name "not nullable"
    string note "nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

## sins (2 tables)

```mermaid
erDiagram
  direction LR
  sins }o--|| virtues : virtue
  sins {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  virtues {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string latinName "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

## Standalone tables

```mermaid
erDiagram
  direction LR
  astrology_houses {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  astrology_nodes {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  numbers {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
  palm_lines {
    string id PK "not nullable"
    date createdAt "not nullable"
    string createdBy "nullable"
    string emoji "not nullable"
    string name "not nullable"
    string note "nullable"
    int rank "not nullable"
    string slug "not nullable"
    string symbol "nullable"
    date updatedAt "not nullable"
    string updatedBy "nullable"
  }
```

<!-- postgresql-erd:end -->
