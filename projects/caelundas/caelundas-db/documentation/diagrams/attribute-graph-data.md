[Aspect Nature](#aspect-nature-aspect-rank-aspect-stage) · [Aspect Rank](#aspect-nature-aspect-rank-aspect-stage) · [Aspect Stage](#aspect-nature-aspect-rank-aspect-stage) · [Body](#body) · [Body Class](#body-class-body-type-event-type) · [Body Type](#body-class-body-type-event-type) · [Event Type](#body-class-body-type-event-type) · [Harmonic](#harmonic-simple-aspect-temporality) · [Simple Aspect](#harmonic-simple-aspect-temporality) · [Temporality](#harmonic-simple-aspect-temporality) · [Solar Day](#solar-day-body-polarity-compound-aspect-compound-size) · [Body Polarity](#solar-day-body-polarity-compound-aspect-compound-size) · [Compound Aspect](#solar-day-body-polarity-compound-aspect-compound-size) · [Compound Size](#solar-day-body-polarity-compound-aspect-compound-size) · [Focal Body](#focal-body) · [Twilight](#twilight-element-modality-sign-sign-polarity) · [Element](#twilight-element-modality-sign-sign-polarity) · [Modality](#twilight-element-modality-sign-sign-polarity) · [Sign](#twilight-element-modality-sign-sign-polarity) · [Sign Polarity](#twilight-element-modality-sign-sign-polarity) · [Sign Portion](#sign-portion-lunar-day-dignity-station-moon-phase-solar-apsis) · [Lunar Day](#sign-portion-lunar-day-dignity-station-moon-phase-solar-apsis) · [Dignity](#sign-portion-lunar-day-dignity-station-moon-phase-solar-apsis) · [Station](#sign-portion-lunar-day-dignity-station-moon-phase-solar-apsis) · [Moon Phase](#sign-portion-lunar-day-dignity-station-moon-phase-solar-apsis) · [Solar Apsis](#sign-portion-lunar-day-dignity-station-moon-phase-solar-apsis) · [Duration](#duration-direction-lunar-apsis-synodic-cycle-synodic-phase) · [Direction](#duration-direction-lunar-apsis-synodic-cycle-synodic-phase) · [Lunar Apsis](#duration-direction-lunar-apsis-synodic-cycle-synodic-phase) · [Synodic Cycle](#duration-direction-lunar-apsis-synodic-cycle-synodic-phase) · [Synodic Phase](#duration-direction-lunar-apsis-synodic-cycle-synodic-phase) · [Synodic Stage](#synodic-stage-year-division) · [Year Division](#synodic-stage-year-division) · [Year Event](#year-event) · [Season](#season-eclipse-eclipse-type-eclipse-frame-eclipse-stage) · [Eclipse](#season-eclipse-eclipse-type-eclipse-frame-eclipse-stage) · [Eclipse Type](#season-eclipse-eclipse-type-eclipse-frame-eclipse-stage) · [Eclipse Frame](#season-eclipse-eclipse-type-eclipse-frame-eclipse-stage) · [Eclipse Stage](#season-eclipse-eclipse-type-eclipse-frame-eclipse-stage)

## Aspect Nature, Aspect Rank, Aspect Stage

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb0["Aspect Nature"]
        direction LR
        n0["Aspect Nature"] --> n1["Soft"] & n2["Neutral"] & n3["Hard"]
    end
    subgraph nb1["Aspect Rank"]
        direction LR
        n4["Aspect Rank"] --> n5["Major"] & n6["Minor"] & n7["Specialty"] & n8["Declination"]
    end
    subgraph nb2["Aspect Stage"]
        direction LR
        n9["Aspect Stage"] --> n10["Forming"] & n11["Dissolving"] & n12["Exact"]
    end
    nb0 ~~~ nb1 ~~~ nb2
    class n0,n4,n9 root
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n13["Body"] --> n14["Mercury Perihelion"] & n15["Uranus"] & n16["Moon"] & n17["Vesta"] & n18["Mercury"] & n19["Mercury Empty Focus"] & n20["Pallas"] & n21["Astraea"] & n22["Saturn North Node"] & n23["Pluto Perihelion"] & n24["North Lunar Node"] & n25["Venus"] & n26["Lunar Apogee"] & n27["Pluto"] & n28["Neptune Perihelion"] & n29["Saturn Aphelion"] & n30["Mercury North Node"] & n31["Shapley Attractor"] & n32["Mars"] & n33["Typhon"] & n34["Mars Aphelion"] & n35["Makemake"] & n36["Mercury South Node"] & n37["Pluto Aphelion"] & n38["Saturn South Node"] & n39["Dipole Repeller"] & n40["Saturn"] & n41["Venus North Node"] & n42["Neptune"] & n43["Pholus"] & n44["Neptune North Node"] & n45["Jupiter South Node"] & n46["Mars Empty Focus"] & n47["Eris"] & n48["Hygiea"] & n49["Mercury Aphelion"] & n50["Neptune South Node"] & n51["Pluto Empty Focus"] & n52["Jupiter"] & n53["Venus Perihelion"] & n54["Supergalactic Center"] & n55["Chiron"] & n56["Interpolated Lunar Apogee"] & n57["Neptune Aphelion"] & n58["Jupiter Perihelion"] & n59["Mars Perihelion"] & n60["Galactic Center"] & n61["Venus Empty Focus"] & n62["Uranus Empty Focus"] & n63["Hebe"] & n64["Venus Aphelion"] & n65["Sun"] & n66["Neptune Empty Focus"] & n67["Haumea"] & n68["Cmb Dipole Apex"] & n69["Andromeda Galaxy"] & n70["Ceres"] & n71["Juno"] & n72["Uranus Perihelion"] & n73["Pleiades"] & n74["Lilith"] & n75["Quaoar"] & n76["Interpolated Lunar Perigee"] & n77["Sedna"] & n78["Mean Lunar Node"] & n79["Ixion"] & n80["Gonggong"] & n81["Saturn Empty Focus"] & n82["Galactic North Pole"] & n83["Jupiter Aphelion"] & n84["Orion Nebula"] & n85["Saturn Perihelion"] & n86["Mars North Node"] & n87["Venus South Node"] & n88["Jupiter North Node"] & n89["Orcus"] & n90["Crab Nebula"] & n91["Great Attractor"] & n92["Solar Apex"] & n93["Nessus"] & n94["Jupiter Empty Focus"] & n95["Mars South Node"] & n96["Pluto South Node"] & n97["Uranus Aphelion"] & n98["Earth Aphelion"] & n99["Earth Perihelion"] & n100["Uranus North Node"] & n101["Pluto North Node"] & n102["Uranus South Node"]
    class n13 root
```

## Body Class, Body Type, Event Type

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb4["Body Class"]
        direction LR
        n103["Body Class"] --> n104["Outer"] & n105["Planetary Apsis"] & n106["Main Belt"] & n107["Personal"] & n108["Planetary Focus"] & n109["Planetary Node"] & n110["Lunar"] & n111["Deep Sky"] & n112["Centaur"] & n113["Trans-Neptunian"] & n114["Social"] & n115["Earth Apsis"]
    end
    subgraph nb5["Body Type"]
        direction LR
        n116["Body Type"] --> n117["Planet"] & n118["Point"] & n119["Luminary"] & n120["Asteroid"]
    end
    subgraph nb6["Event Type"]
        direction LR
        n121["Event Type"] --> n122["Simple Aspect"] & n123["Solar Day"] & n124["Compound Aspect"] & n125["Twilight"] & n126["Sign Transit"] & n127["Lunar Day"] & n128["Direction"] & n129["Lunar Phase"] & n130["Solar Apsis"] & n131["Lunar Apsis"] & n132["Synodic Phase"] & n133["Solar Year"] & n134["Eclipse"]
    end
    nb4 ~~~ nb5 ~~~ nb6
    class n103,n116,n121 root
```

## Harmonic, Simple Aspect, Temporality

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb7["Harmonic"]
        direction LR
        n135["Harmonic"] --> n136["Harmonic 3"] & n137["Harmonic 12"] & n138["Harmonic 1"] & n139["Harmonic 7"] & n140["Harmonic 5"] & n141["Harmonic 6"] & n142["Harmonic 8"] & n143["Harmonic 2"] & n144["Harmonic 10"] & n145["Harmonic 9"] & n146["Harmonic 11"] & n147["Harmonic 4"]
    end
    subgraph nb8["Simple Aspect"]
        direction LR
        n148["Simple Aspect"] --> n149["Trine"] & n150["Quincunx"] & n151["Conjunct"] & n152["Septile"] & n153["Semisextile"] & n154["Biquintile"] & n155["Sextile"] & n156["Semisquare"] & n157["Opposite"] & n158["Tredecile"] & n159["Decile"] & n160["Novile"] & n161["Undecile"] & n162["Sesquiquadrate"] & n163["Square"] & n164["Quintile"] & n165["Parallel"] & n166["Contraparallel"]
    end
    subgraph nb9["Temporality"]
        direction LR
        n167["Temporality"] --> n168["Perfective"] & n169["Progressive"] & n170["Boundary"]
    end
    nb7 ~~~ nb8 ~~~ nb9
    class n135,n148,n167 root
```

## Solar Day, Body Polarity, Compound Aspect, Compound Size

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb10["Solar Day"]
        direction LR
        n171["Solar Day"] --> n172["Solar Nadir"] & n173["Sunrise"] & n174["Solar Zenith"] & n175["Sunset"] & n176["Daylight"] & n177["Night"]
    end
    subgraph nb11["Body Polarity"]
        direction LR
        n178["Body Polarity"] --> n179["Benefic"] & n180["Malefic"]
    end
    subgraph nb12["Compound Aspect"]
        direction LR
        n181["Compound Aspect"] --> n182["Cradle"] & n183["Hammer"] & n184["T Square"] & n185["Grand Trine"] & n186["Kite"] & n187["Yod"] & n188["Boomerang"] & n189["Grand Cross"] & n190["Mystic Rectangle"] & n191["Hourglass"] & n192["Stellium"] & n193["Butterfly"] & n194["Pentagram"] & n195["Hexagram"]
    end
    subgraph nb13["Compound Size"]
        direction LR
        n196["Compound Size"] --> n197["4 Bodies"] & n198["3 Bodies"] & n199["5 Bodies"] & n200["6 Bodies"] & n201["7 Bodies"] & n202["8 Bodies"] & n203["9 Bodies"] & n204["10 Bodies"] & n205["11 Bodies"] & n206["12 Bodies"]
    end
    nb10 ~~~ nb11 ~~~ nb12
    class n171,n178,n181,n196 root
```

## Focal Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n207["Focal Body"] --> n208["Uranus Focal"] & n209["Hebe Focal"] & n210["Juno Focal"] & n211["Ixion Focal"] & n212["Moon Focal"] & n213["Jupiter Focal"] & n214["Ceres Focal"] & n215["Saturn Focal"] & n216["Mercury Focal"] & n217["Neptune Focal"] & n218["Makemake Focal"] & n219["Lunar Apogee Focal"] & n220["Chiron Focal"] & n221["Eris Focal"] & n222["Sun Focal"] & n223["Pluto Focal"] & n224["Sedna Focal"] & n225["Haumea Focal"] & n226["Nessus Focal"] & n227["Venus Focal"] & n228["North Lunar Node Focal"] & n229["Hygiea Focal"] & n230["Gonggong Focal"] & n231["Pholus Focal"] & n232["Quaoar Focal"] & n233["Mars Focal"] & n234["Pallas Focal"] & n235["Vesta Focal"] & n236["Astraea Focal"] & n237["Typhon Focal"] & n238["Orcus Focal"] & n239["Lilith Focal"]
    class n207 root
```

## Twilight, Element, Modality, Sign, Sign Polarity

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb15["Twilight"]
        direction LR
        n240["Twilight"] --> n241["Astronomical Dawn"] & n242["Nautical Dawn"] & n243["Civil Dawn"] & n244["Civil Dusk"] & n245["Nautical Dusk"] & n246["Astronomical Dusk"] & n247["Astronomical Twilight"] & n248["Nautical Twilight"]
    end
    subgraph nb16["Element"]
        direction LR
        n249["Element"] --> n250["Fire"] & n251["Water"] & n252["Air"] & n253["Earth"]
    end
    subgraph nb17["Modality"]
        direction LR
        n254["Modality"] --> n255["Mutable"] & n256["Cardinal"] & n257["Fixed"]
    end
    subgraph nb18["Sign"]
        direction LR
        n258["Sign"] --> n259["Sagittarius"] & n260["Cancer"] & n261["Aquarius"] & n262["Capricorn"] & n263["Leo"] & n264["Pisces"] & n265["Gemini"] & n266["Taurus"] & n267["Aries"] & n268["Scorpio"] & n269["Libra"] & n270["Virgo"]
    end
    subgraph nb19["Sign Polarity"]
        direction LR
        n271["Sign Polarity"] --> n272["Positive"] & n273["Negative"]
    end
    nb15 ~~~ nb16 ~~~ nb17
    nb18 ~~~ nb19
    class n240,n249,n254,n258,n271 root
```

## Sign Portion, Lunar Day, Dignity, Station, Moon Phase, Solar Apsis

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb20["Sign Portion"]
        direction LR
        n274["Sign Portion"] --> n275["Third Decan"] & n276["Whole"] & n277["Second Decan"] & n278["Second Half"] & n279["First Decan"] & n280["First Half"]
    end
    subgraph nb21["Lunar Day"]
        direction LR
        n281["Lunar Day"] --> n282["Moonset"] & n283["Lunar Nadir"] & n284["Moonrise"] & n285["Lunar Zenith"] & n286["Moon Up"] & n287["Moon Down"]
    end
    subgraph nb22["Dignity"]
        direction LR
        n288["Dignity"] --> n289["Domicile"] & n290["Exaltation"] & n291["Peregrine"] & n292["Detriment"] & n293["Fall"]
    end
    subgraph nb23["Station"]
        direction LR
        n294["Station"] --> n295["Stations Prograde"] & n296["Stations Retrograde"]
    end
    subgraph nb24["Moon Phase"]
        direction LR
        n297["Moon Phase"] --> n298["Full"] & n299["Waxing Gibbous"] & n300["New"] & n301["Waxing Crescent"] & n302["First Quarter"] & n303["Waning Gibbous"] & n304["Last Quarter"] & n305["Waning Crescent"]
    end
    subgraph nb25["Solar Apsis"]
        direction LR
        n306["Solar Apsis"] --> n307["Perihelion"] & n308["Advancing"] & n309["Retreating"] & n310["Aphelion"]
    end
    nb20 ~~~ nb21 ~~~ nb22
    nb23 ~~~ nb24 ~~~ nb25
    class n274,n281,n288,n294,n297,n306 root
```

## Duration, Direction, Lunar Apsis, Synodic Cycle, Synodic Phase

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb26["Duration"]
        direction LR
        n311["Duration"] --> n312["Weeks"] & n313["Days"] & n314["Hours"] & n315["Months"] & n316["Years"] & n317["Decades"] & n318["Minutes"] & n319["Centuries"]
    end
    subgraph nb27["Direction"]
        direction LR
        n320["Direction"] --> n321["Prograde"] & n322["Retrograde"]
    end
    subgraph nb28["Lunar Apsis"]
        direction LR
        n323["Lunar Apsis"] --> n324["Retreating"] & n325["Perigee"] & n326["Apogee"] & n327["Advancing"]
    end
    subgraph nb29["Synodic Cycle"]
        direction LR
        n328["Synodic Cycle"] --> n329["Mercurian"] & n330["Venusian"] & n331["Martian"]
    end
    subgraph nb30["Synodic Phase"]
        direction LR
        n332["Synodic Phase"] --> n333["Morning Visibility"] & n334["Morning Closing"] & n335["Inferior Conjunction"] & n336["Solar Conjunction"] & n337["Superior Conjunction"] & n338["Evening Rise"] & n339["Evening Set"] & n340["Morning Rise"] & n341["Morning Set"] & n342["Evening Visibility"] & n343["Evening Widening"] & n344["Morning Widening"] & n345["Eastern Elongation"] & n346["Western Elongation"] & n347["Eastern Brightest"] & n348["Western Brightest"] & n349["Solar Opposition"] & n350["Evening Closing"]
    end
    nb26 ~~~ nb27 ~~~ nb28
    nb29 ~~~ nb30
    class n311,n320,n323,n328,n332 root
```

## Synodic Stage, Year Division

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb31["Synodic Stage"]
        direction LR
        n351["Synodic Stage"] --> n352["Visibility"] & n353["Closing"] & n354["Conjunction"] & n355["Rise and Set"] & n356["Widening"] & n357["Elongation"] & n358["Brightest"] & n359["Opposition"]
    end
    subgraph nb32["Year Division"]
        direction LR
        n360["Year Division"] --> n361["Halves"] & n362["Quarters"] & n363["Wheel Sixteenths"] & n364["Wheel Eighths"] & n365["Eighths"] & n366["Hexadecans"]
    end
    nb31 ~~~ nb32
    class n351,n360 root
```

## Year Event

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n367["Year Event"] --> n368["Darker"] & n369["Winter Season"] & n370["Post-Winter Solstice"] & n371["Yule to Imbolc"] & n372["Brightening"] & n373["Brighter"] & n374["Darkening"] & n375["Vernal Equinox"] & n376["Summer Solstice"] & n377["Autumnal Equinox"] & n378["Winter Solstice"] & n379["Spring Season"] & n380["Summer Season"] & n381["Autumn Season"] & n382["Imbolc"] & n383["Beltane"] & n384["Lammas"] & n385["Samhain"] & n386["Ostara to Beltane"] & n387["Beltane to Litha"] & n388["Litha to Lammas"] & n389["Lammas to Mabon"] & n390["Mabon to Samhain"] & n391["Samhain to Yule"] & n392["Imbolc to Ostara"] & n393["First Hexadecan"] & n394["Third Hexadecan"] & n395["Fifth Hexadecan"] & n396["Seventh Hexadecan"] & n397["Ninth Hexadecan"] & n398["Eleventh Hexadecan"] & n399["Thirteenth Hexadecan"] & n400["Fifteenth Hexadecan"] & n401["Post-Vernal Equinox"] & n402["Pre-Beltane"] & n403["Post-Beltane"] & n404["Pre-Summer Solstice"] & n405["Post-Summer Solstice"] & n406["Pre-Lammas"] & n407["Post-Lammas"] & n408["Pre-Autumnal Equinox"] & n409["Post-Autumnal Equinox"] & n410["Pre-Samhain"] & n411["Post-Samhain"] & n412["Pre-Winter Solstice"] & n413["Pre-Imbolc"] & n414["Post-Imbolc"] & n415["Pre-Vernal Equinox"]
    class n367 root
```

## Season, Eclipse, Eclipse Type, Eclipse Frame, Eclipse Stage

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb34["Season"]
        direction LR
        n416["Season"] --> n417["Winter"] & n418["Spring"] & n419["Summer"] & n420["Autumn"]
    end
    subgraph nb35["Eclipse"]
        direction LR
        n421["Eclipse"] --> n422["Solar Eclipse"] & n423["Lunar Eclipse"]
    end
    subgraph nb36["Eclipse Type"]
        direction LR
        n424["Eclipse Type"] --> n425["Total"] & n426["Annular"] & n427["Hybrid"] & n428["Partial"] & n429["Penumbral"]
    end
    subgraph nb37["Eclipse Frame"]
        direction LR
        n430["Eclipse Frame"] --> n431["Geocentric"] & n432["Topocentric"]
    end
    subgraph nb38["Eclipse Stage"]
        direction LR
        n433["Eclipse Stage"] --> n434["Beginning"] & n435["Maximum"] & n436["Ending"]
    end
    nb34 ~~~ nb35 ~~~ nb36
    nb37 ~~~ nb38
    class n416,n421,n424,n430,n433 root
```
