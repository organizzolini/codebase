[Aspect](#aspect) · [Body](#body) · [Event](#event-lunar) · [Lunar](#event-lunar) · [Sign](#sign) · [Terrestrial](#terrestrial) · [Planetary](#planetary) · [Solar](#solar) · [Eclipse](#eclipse)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n0["Aspect"] --> n1["Aspect Nature"] & n2["Aspect Type"] & n3["Aspect Stage"] & n4["Harmonic"] & n5["Simple Aspect"] & n6["Compound Aspect"] & n7["Compound Size"] & n8["Focal Body"]
    n1 --> n9["Hard"] & n10["Soft"] & n11["Neutral"]
    n2 --> n12["Major"] & n13["Specialty"] & n14["Minor"] & n15["Declination"] & n16["Compound"]
    n3 --> n17["Forming"] & n18["Dissolving"] & n19["Exact"]
    n4 --> n141["Harmonic 4"] & n142["Harmonic 2"] & n143["Harmonic 5"] & n144["Harmonic 3"] & n145["Harmonic 12"] & n146["Harmonic 6"] & n147["Harmonic 8"] & n148["Harmonic 9"] & n149["Harmonic 7"] & n150["Harmonic 10"] & n151["Harmonic 11"] & n152["Harmonic 1"]
    n5 --> n153["Square"] & n154["Opposite"] & n155["Quintile"] & n156["Trine"] & n157["Semisextile"] & n158["Sextile"] & n159["Semisquare"] & n160["Novile"] & n161["Biquintile"] & n162["Septile"] & n163["Tredecile"] & n164["Parallel"] & n165["Undecile"] & n166["Sesquiquadrate"] & n167["Quincunx"] & n168["Conjunct"] & n169["Decile"] & n170["Contraparallel"]
    n6 --> n174["Cradle"] & n175["T Square"] & n176["Grand Cross"] & n177["Yod"] & n178["Hammer"] & n179["Stellium"] & n180["Kite"] & n181["Butterfly"] & n182["Grand Trine"] & n183["Mystic Rectangle"] & n184["Boomerang"] & n185["Hourglass"] & n186["Pentagram"] & n187["Hexagram"]
    n7 --> n188["4 Bodies"] & n189["3 Bodies"] & n190["5 Bodies"] & n191["6 Bodies"] & n192["7 Bodies"] & n193["8 Bodies"] & n194["9 Bodies"] & n195["10 Bodies"] & n196["11 Bodies"] & n197["12 Bodies"]
    n8 --> n211["Moon Focal"] & n212["Uranus Focal"] & n213["Chiron Focal"] & n214["Eris Focal"] & n215["Sun Focal"] & n216["Gonggong Focal"] & n217["Hebe Focal"] & n218["Neptune Focal"] & n219["North Lunar Node Focal"] & n220["Jupiter Focal"] & n221["Venus Focal"] & n222["Pallas Focal"] & n223["Typhon Focal"] & n224["Ixion Focal"] & n225["Lunar Apogee Focal"] & n226["Lilith Focal"] & n227["Pholus Focal"] & n228["Haumea Focal"] & n229["Quaoar Focal"] & n230["Vesta Focal"] & n231["Ceres Focal"] & n232["Mars Focal"] & n233["Mercury Focal"] & n234["Astraea Focal"] & n235["Hygiea Focal"] & n236["Saturn Focal"] & n237["Orcus Focal"] & n238["Sedna Focal"] & n239["Juno Focal"] & n240["Pluto Focal"] & n241["Nessus Focal"] & n242["Makemake Focal"]
    class n0 root
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n20["Body"] --> n21["Body"] & n22["Body Class"] & n23["Body Type"] & n24["Body Polarity"]
    n21 --> n25["Moon"] & n26["Uranus North Node"] & n27["Mercury"] & n28["Pleiades"] & n29["Crab Nebula"] & n30["Pluto Empty Focus"] & n31["Pholus"] & n32["Sun"] & n33["Haumea"] & n34["Pluto North Node"] & n35["Gonggong"] & n36["Ixion"] & n37["Lilith"] & n38["Mercury South Node"] & n39["Saturn North Node"] & n40["Mars"] & n41["Saturn"] & n42["Ceres"] & n43["Makemake"] & n44["Vesta"] & n45["Mars Empty Focus"] & n46["Jupiter North Node"] & n47["Shapley Attractor"] & n48["Jupiter Aphelion"] & n49["Venus North Node"] & n50["Galactic Center"] & n51["Pluto Aphelion"] & n52["Jupiter Empty Focus"] & n53["Uranus Aphelion"] & n54["Hebe"] & n55["Neptune Perihelion"] & n56["Uranus"] & n57["Astraea"] & n58["Saturn Perihelion"] & n59["Earth Aphelion"] & n60["Juno"] & n61["Pluto"] & n62["Venus Empty Focus"] & n63["Typhon"] & n64["Venus"] & n65["Mars Aphelion"] & n66["Chiron"] & n67["Lunar Apogee"] & n68["Mars Perihelion"] & n69["Venus Perihelion"] & n70["Eris"] & n71["Mercury Empty Focus"] & n72["Neptune Aphelion"] & n73["Neptune South Node"] & n74["Mars North Node"] & n75["Solar Apex"] & n76["Cmb Dipole Apex"] & n77["Andromeda Galaxy"] & n78["Interpolated Lunar Apogee"] & n79["Hygiea"] & n80["Saturn South Node"] & n81["Venus Aphelion"] & n82["Orcus"] & n83["Mercury Perihelion"] & n84["Quaoar"] & n85["Jupiter"] & n86["Saturn Aphelion"] & n87["Neptune North Node"] & n88["Jupiter South Node"] & n89["Mercury Aphelion"] & n90["Nessus"] & n91["Pallas"] & n92["Mercury North Node"] & n93["Pluto Perihelion"] & n94["Venus South Node"] & n95["Galactic North Pole"] & n96["Supergalactic Center"] & n97["Uranus Empty Focus"] & n98["Mars South Node"] & n99["Earth Perihelion"] & n100["Pluto South Node"] & n101["Uranus South Node"] & n102["Great Attractor"] & n103["Neptune Empty Focus"] & n104["Dipole Repeller"] & n105["Uranus Perihelion"] & n106["Neptune"] & n107["Saturn Empty Focus"] & n108["Orion Nebula"] & n109["Interpolated Lunar Perigee"] & n110["Sedna"] & n111["North Lunar Node"] & n112["Mean Lunar Node"] & n113["Jupiter Perihelion"]
    n22 --> n114["Planetary Node"] & n115["Deep Sky"] & n116["Personal"] & n117["Planetary Focus"] & n118["Centaur"] & n119["Trans-Neptunian"] & n120["Lunar"] & n121["Social"] & n122["Main Belt"] & n123["Planetary Apsis"] & n124["Outer"] & n125["Earth Apsis"]
    n23 --> n126["Luminary"] & n127["Point"] & n128["Planet"] & n129["Asteroid"]
    n24 --> n198["Malefic"] & n199["Benefic"]
    class n20 root
```

## Event, Lunar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb2["Event"]
        direction LR
        n130["Event"] --> n131["Event Type"] & n132["Temporality"] & n133["Duration"]
        n131 --> n134["Aspect"] & n135["Lunar"] & n136["Sign"] & n137["Terrestrial"] & n138["Planetary"] & n139["Solar"] & n140["Eclipse"]
        n132 --> n171["Perfective"] & n172["Progressive"] & n173["Boundary"]
        n133 --> n392["Hours"] & n393["Weeks"] & n394["Days"] & n395["Months"] & n396["Years"] & n397["Decades"] & n398["Minutes"] & n399["Centuries"]
    end
    subgraph nb3["Lunar"]
        direction LR
        n200["Lunar"] --> n201["Lunar Phase"] & n202["Lunar Apsides"]
        n201 --> n203["Last Quarter"] & n204["Waning Crescent"] & n205["New"] & n206["Waxing Crescent"] & n207["First Quarter"] & n208["Waxing Gibbous"] & n209["Full"] & n210["Waning Gibbous"]
        n202 --> n327["Apogee"] & n328["Perigee"] & n329["Retreating"] & n330["Advancing"]
    end
    nb2 ~~~ nb3
    class n130,n200 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n243["Sign"] --> n244["Dignity"] & n245["Element"] & n246["Modality"] & n247["Sign"] & n248["Sign Polarity"] & n249["Sign Portion"]
    n244 --> n250["Peregrine"] & n251["Detriment"] & n252["Fall"] & n253["Exaltation"] & n254["Domicile"]
    n245 --> n255["Earth"] & n256["Water"] & n257["Fire"] & n258["Air"]
    n246 --> n259["Mutable"] & n260["Fixed"] & n261["Cardinal"]
    n247 --> n262["Virgo"] & n263["Scorpio"] & n264["Sagittarius"] & n265["Libra"] & n266["Aquarius"] & n267["Aries"] & n268["Capricorn"] & n269["Cancer"] & n270["Pisces"] & n271["Taurus"] & n272["Gemini"] & n273["Leo"]
    n248 --> n274["Negative"] & n275["Positive"]
    n249 --> n276["Second Decan"] & n277["Second Half"] & n278["Third Decan"] & n279["Whole"] & n280["First Decan"] & n281["First Half"]
    class n243 root
```

## Terrestrial

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n282["Terrestrial"] --> n283["Twilight"] & n284["Lunar Day"] & n285["Solar Day"]
    n283 --> n286["Astronomical Dawn"] & n287["Nautical Dawn"] & n288["Civil Dawn"] & n289["Civil Dusk"] & n290["Nautical Dusk"] & n291["Astronomical Dusk"] & n292["Astronomical Twilight"] & n293["Nautical Twilight"]
    n284 --> n294["Lunar Zenith"] & n295["Moonset"] & n296["Lunar Nadir"] & n297["Moonrise"] & n298["Moon Up"] & n299["Moon Down"]
    n285 --> n300["Sunrise"] & n301["Solar Zenith"] & n302["Sunset"] & n303["Solar Nadir"] & n304["Daylight"] & n305["Night"]
    class n282 root
```

## Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n306["Planetary"] --> n307["Synodic Phase"] & n308["Direction"]
    n307 --> n309["Western Brightest"] & n310["Morning Set"] & n311["Morning Visibility"] & n312["Morning Widening"] & n313["Morning Closing"] & n314["Inferior Conjunction"] & n315["Solar Conjunction"] & n316["Superior Conjunction"] & n317["Evening Rise"] & n318["Evening Set"] & n319["Morning Rise"] & n320["Evening Visibility"] & n321["Evening Widening"] & n322["Eastern Elongation"] & n323["Western Elongation"] & n324["Eastern Brightest"] & n325["Solar Opposition"] & n326["Evening Closing"]
    n308 --> n400["Prograde"] & n401["Retrograde"]
    class n306 root
```

## Solar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n331["Solar"] --> n332["Season"] & n333["Year Division"] & n334["Year Event"] & n335["Solar Apsides"]
    n332 --> n336["Winter"] & n337["Autumn"] & n338["Spring"] & n339["Summer"]
    n333 --> n340["Quarters"] & n341["Halves"] & n342["Eighths"] & n343["Sixteenths"]
    n334 --> n344["Winter Solstice"] & n345["Darkening"] & n346["Autumn Season"] & n347["Darker"] & n348["Samhain to Yule"] & n349["Pre-Winter Solstice"] & n350["Winter Season"] & n351["Post-Winter Solstice"] & n352["Yule to Imbolc"] & n353["Brightening"] & n354["Brighter"] & n355["Vernal Equinox"] & n356["Summer Solstice"] & n357["Autumnal Equinox"] & n358["Spring Season"] & n359["Summer Season"] & n360["Imbolc"] & n361["Beltane"] & n362["Lammas"] & n363["Samhain"] & n364["Ostara to Beltane"] & n365["Beltane to Litha"] & n366["Litha to Lammas"] & n367["Lammas to Mabon"] & n368["Mabon to Samhain"] & n369["Imbolc to Ostara"] & n370["First Hexadecan"] & n371["Third Hexadecan"] & n372["Fifth Hexadecan"] & n373["Seventh Hexadecan"] & n374["Ninth Hexadecan"] & n375["Eleventh Hexadecan"] & n376["Thirteenth Hexadecan"] & n377["Fifteenth Hexadecan"] & n378["Post-Vernal Equinox"] & n379["Pre-Beltane"] & n380["Post-Beltane"] & n381["Pre-Summer Solstice"] & n382["Post-Summer Solstice"] & n383["Pre-Lammas"] & n384["Post-Lammas"] & n385["Pre-Autumnal Equinox"] & n386["Post-Autumnal Equinox"] & n387["Pre-Samhain"] & n388["Post-Samhain"] & n389["Pre-Imbolc"] & n390["Post-Imbolc"] & n391["Pre-Vernal Equinox"]
    n335 --> n402["Advancing"] & n403["Perihelion"] & n404["Aphelion"] & n405["Retreating"]
    class n331 root
```

## Eclipse

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n406["Eclipse"] --> n407["Eclipse Type"] & n408["Eclipse Viewpoint"] & n409["Eclipse Stage"]
    n407 --> n410["Total Solar"] & n411["Annular Solar"] & n412["Hybrid Solar"] & n413["Partial Solar"] & n414["Total Lunar"] & n415["Partial Lunar"] & n416["Penumbral Lunar"]
    n408 --> n417["Geocentric"] & n418["Topocentric"]
    n409 --> n419["Beginning"] & n420["Maximum"] & n421["Ending"]
    class n406 root
```
