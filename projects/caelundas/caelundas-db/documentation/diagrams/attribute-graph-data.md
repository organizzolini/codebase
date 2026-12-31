[Aspect](#aspect) · [Body](#body) · [Event](#event) · [Terrestrial](#terrestrial) · [Sign](#sign) · [Lunar](#lunar-planetary) · [Planetary](#lunar-planetary) · [Solar](#solar) · [Eclipse](#eclipse)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n0["Aspect"] --> n1["Aspect Nature"] & n2["Aspect Stage"] & n3["Aspect Type"] & n4["Harmonic"] & n5["Simple Aspect"] & n6["Compound Aspect"] & n7["Compound Size"] & n8["Focal Body"]
    n1 --> n9["Soft"] & n10["Neutral"] & n11["Hard"]
    n2 --> n12["Exact"] & n13["Dissolving"] & n14["Forming"]
    n3 --> n15["Specialty"] & n16["Minor"] & n17["Major"] & n18["Compound"] & n19["Declination"]
    n4 --> n141["Harmonic 5"] & n142["Harmonic 12"] & n143["Harmonic 4"] & n144["Harmonic 10"] & n145["Harmonic 6"] & n146["Harmonic 8"] & n147["Harmonic 3"] & n148["Harmonic 9"] & n149["Harmonic 11"] & n150["Harmonic 7"] & n151["Harmonic 1"] & n152["Harmonic 2"]
    n5 --> n153["Quintile"] & n154["Quincunx"] & n155["Square"] & n156["Tredecile"] & n157["Sextile"] & n158["Sesquiquadrate"] & n159["Trine"] & n160["Novile"] & n161["Semisquare"] & n162["Undecile"] & n163["Septile"] & n164["Semisextile"] & n165["Contraparallel"] & n166["Conjunction"] & n167["Biquintile"] & n168["Decile"] & n169["Opposition"] & n170["Parallel"]
    n6 --> n174["Cradle"] & n175["T Square"] & n176["Hammer"] & n177["Butterfly"] & n178["Grand Cross"] & n179["Stellium"] & n180["Yod"] & n181["Grand Trine"] & n182["Kite"] & n183["Mystic Rectangle"] & n184["Boomerang"] & n185["Hourglass"] & n186["Pentagram"] & n187["Hexagram"]
    n7 --> n188["4 Bodies"] & n189["3 Bodies"] & n190["5 Bodies"] & n191["6 Bodies"] & n192["7 Bodies"] & n193["8 Bodies"] & n194["9 Bodies"] & n195["10 Bodies"] & n196["11 Bodies"] & n197["12 Bodies"]
    n8 --> n244["Venus Focal"] & n245["Moon Focal"] & n246["Gonggong Focal"] & n247["Hebe Focal"] & n248["Vesta Focal"] & n249["Eris Focal"] & n250["Ceres Focal"] & n251["Mars Focal"] & n252["Saturn Focal"] & n253["Pallas Focal"] & n254["Juno Focal"] & n255["Astraea Focal"] & n256["Pluto Focal"] & n257["Haumea Focal"] & n258["Orcus Focal"] & n259["Chiron Focal"] & n260["Lunar Apogee Focal"] & n261["Ixion Focal"] & n262["Jupiter Focal"] & n263["Typhon Focal"] & n264["Makemake Focal"] & n265["North Lunar Node Focal"] & n266["Sedna Focal"] & n267["Sun Focal"] & n268["Uranus Focal"] & n269["Nessus Focal"] & n270["Hygiea Focal"] & n271["Lilith Focal"] & n272["Mercury Focal"] & n273["Quaoar Focal"] & n274["Pholus Focal"] & n275["Neptune Focal"]
    class n0 root
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n20["Body"] --> n21["Body"] & n22["Body Class"] & n23["Body Type"] & n24["Body Polarity"]
    n21 --> n25["Astraea"] & n26["Moon"] & n27["Jupiter Aphelion"] & n28["Mean Lunar Node"] & n29["Interpolated Lunar Perigee"] & n30["Neptune"] & n31["Mars Aphelion"] & n32["Saturn Empty Focus"] & n33["Uranus Aphelion"] & n34["Lunar Apogee"] & n35["Typhon"] & n36["Sun"] & n37["Venus Empty Focus"] & n38["Dipole Repeller"] & n39["Pallas"] & n40["Saturn Perihelion"] & n41["Mercury"] & n42["Orion Nebula"] & n43["Mars"] & n44["Shapley Attractor"] & n45["Chiron"] & n46["Pluto North Node"] & n47["Mercury Aphelion"] & n48["Saturn"] & n49["Pluto Aphelion"] & n50["Venus"] & n51["CMB Dipole Apex"] & n52["Andromeda Galaxy"] & n53["Jupiter South Node"] & n54["Earth Aphelion"] & n55["Earth Perihelion"] & n56["Neptune South Node"] & n57["Jupiter Empty Focus"] & n58["Neptune North Node"] & n59["Eris"] & n60["Mercury Empty Focus"] & n61["Uranus Perihelion"] & n62["Supergalactic Center"] & n63["Makemake"] & n64["Pluto"] & n65["Sedna"] & n66["Saturn Aphelion"] & n67["Neptune Perihelion"] & n68["Venus North Node"] & n69["Lilith"] & n70["Gonggong"] & n71["Hebe"] & n72["Uranus South Node"] & n73["Solar Apex"] & n74["Jupiter"] & n75["Mars South Node"] & n76["Pholus"] & n77["Vesta"] & n78["Mercury South Node"] & n79["Mars Empty Focus"] & n80["Uranus"] & n81["Ceres"] & n82["Quaoar"] & n83["Juno"] & n84["Jupiter North Node"] & n85["Mercury Perihelion"] & n86["Venus Perihelion"] & n87["Jupiter Perihelion"] & n88["Galactic Center"] & n89["Orcus"] & n90["Saturn South Node"] & n91["Pleiades"] & n92["Galactic North Pole"] & n93["North Lunar Node"] & n94["Nessus"] & n95["Mars North Node"] & n96["Mercury North Node"] & n97["Saturn North Node"] & n98["Neptune Empty Focus"] & n99["Hygiea"] & n100["Ixion"] & n101["Venus South Node"] & n102["Pluto South Node"] & n103["Interpolated Lunar Apogee"] & n104["Haumea"] & n105["Uranus Empty Focus"] & n106["Venus Aphelion"] & n107["Uranus North Node"] & n108["Neptune Aphelion"] & n109["Great Attractor"] & n110["Crab Nebula"] & n111["Mars Perihelion"] & n112["Pluto Empty Focus"] & n113["Pluto Perihelion"]
    n22 --> n114["Main Belt"] & n115["Planetary Apsis"] & n116["Lunar Point"] & n117["Outer"] & n118["Planetary Focus"] & n119["Centaur"] & n120["Deep Sky"] & n121["Personal"] & n122["Planetary Node"] & n123["Social"] & n124["Earth Apsis"] & n125["Trans-Neptunian"]
    n23 --> n126["Asteroid"] & n127["Luminary"] & n128["Point"] & n129["Planet"]
    n24 --> n208["Malefic"] & n209["Benefic"]
    class n20 root
```

## Event

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n130["Event"] --> n131["Event Type"] & n132["Temporality"] & n133["Duration"]
    n131 --> n134["Aspect"] & n135["Terrestrial"] & n136["Sign"] & n137["Lunar"] & n138["Planetary"] & n139["Solar"] & n140["Eclipse"]
    n132 --> n171["Perfective"] & n172["Progressive"] & n173["Boundary"]
    n133 --> n310["Hours"] & n311["Weeks"] & n312["Months"] & n313["Days"] & n314["Years"] & n315["Decades"] & n316["Minutes"] & n317["Centuries"]
    class n130 root
```

## Terrestrial

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n198["Terrestrial"] --> n199["Solar Day"] & n200["Lunar Day"] & n201["Twilight"]
    n199 --> n202["Solar Nadir"] & n203["Sunrise"] & n204["Solar Zenith"] & n205["Sunset"] & n206["Daylight"] & n207["Night"]
    n200 --> n276["Moonset"] & n277["Lunar Nadir"] & n278["Moonrise"] & n279["Lunar Zenith"] & n280["Moon Up"] & n281["Moon Down"]
    n201 --> n287["Astronomical Dawn"] & n288["Nautical Dawn"] & n289["Civil Dawn"] & n290["Civil Dusk"] & n291["Nautical Dusk"] & n292["Astronomical Dusk"] & n293["Astronomical Twilight"] & n294["Nautical Twilight"]
    class n198 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n210["Sign"] --> n211["Element"] & n212["Modality"] & n213["Sign"] & n214["Sign Polarity"] & n215["Sign Portion"] & n216["Dignity"]
    n211 --> n217["Earth"] & n218["Water"] & n219["Air"] & n220["Fire"]
    n212 --> n221["Cardinal"] & n222["Mutable"] & n223["Fixed"]
    n213 --> n224["Capricorn"] & n225["Pisces"] & n226["Gemini"] & n227["Virgo"] & n228["Aquarius"] & n229["Cancer"] & n230["Sagittarius"] & n231["Libra"] & n232["Leo"] & n233["Taurus"] & n234["Aries"] & n235["Scorpio"]
    n214 --> n236["Negative"] & n237["Positive"]
    n215 --> n238["Second Half"] & n239["Whole Sign"] & n240["First Decan"] & n241["Second Decan"] & n242["Third Decan"] & n243["First Half"]
    n216 --> n282["Peregrine"] & n283["Detriment"] & n284["Domicile"] & n285["Exaltation"] & n286["Fall"]
    class n210 root
```

## Lunar, Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb5["Lunar"]
        direction LR
        n295["Lunar"] --> n296["Lunar Phase"] & n297["Lunar Apsides"]
        n296 --> n298["Waxing Gibbous"] & n299["Full Moon"] & n300["Waning Gibbous"] & n301["First Quarter"] & n302["New Moon"] & n303["Waxing Crescent"] & n304["Last Quarter"] & n305["Waning Crescent"]
        n297 --> n306["Perigee"] & n307["Advancing"] & n308["Retreating"] & n309["Apogee"]
    end
    subgraph nb6["Planetary"]
        direction LR
        n318["Planetary"] --> n319["Direction"] & n320["Synodic Phase"]
        n319 --> n321["Prograde"] & n322["Retrograde"]
        n320 --> n323["Morning Visibility"] & n324["Evening Visibility"] & n325["Morning Closing"] & n326["Evening Widening"] & n327["Morning Widening"] & n328["Inferior Conjunction"] & n329["Solar Conjunction"] & n330["Superior Conjunction"] & n331["Evening Rise"] & n332["Evening Set"] & n333["Morning Rise"] & n334["Morning Set"] & n335["Eastern Elongation"] & n336["Western Elongation"] & n337["Eastern Brightest"] & n338["Western Brightest"] & n339["Solar Opposition"] & n340["Evening Closing"]
    end
    nb5 ~~~ nb6
    class n295,n318 root
```

## Solar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n341["Solar"] --> n342["Solar Apsides"] & n343["Year Division"] & n344["Year Event"] & n345["Season"]
    n342 --> n346["Retreating"] & n347["Perihelion"] & n348["Aphelion"] & n349["Advancing"]
    n343 --> n350["Halves"] & n351["Quarters"] & n352["Eighths"] & n353["Sixteenths"]
    n344 --> n354["Darker"] & n355["Winter Season"] & n356["Yule to Imbolc"] & n357["Brightening"] & n358["Pre-Imbolc"] & n359["Brighter"] & n360["Darkening"] & n361["Vernal Equinox"] & n362["Summer Solstice"] & n363["Autumnal Equinox"] & n364["Winter Solstice"] & n365["Spring Season"] & n366["Summer Season"] & n367["Autumn Season"] & n368["Imbolc"] & n369["Beltane"] & n370["Lammas"] & n371["Samhain"] & n372["Ostara to Beltane"] & n373["Beltane to Litha"] & n374["Litha to Lammas"] & n375["Lammas to Mabon"] & n376["Mabon to Samhain"] & n377["Samhain to Yule"] & n378["Imbolc to Ostara"] & n379["First Hexadecan"] & n380["Third Hexadecan"] & n381["Fifth Hexadecan"] & n382["Seventh Hexadecan"] & n383["Ninth Hexadecan"] & n384["Eleventh Hexadecan"] & n385["Thirteenth Hexadecan"] & n386["Fifteenth Hexadecan"] & n387["Post-Vernal Equinox"] & n388["Pre-Beltane"] & n389["Post-Beltane"] & n390["Pre-Summer Solstice"] & n391["Post-Summer Solstice"] & n392["Pre-Lammas"] & n393["Post-Lammas"] & n394["Pre-Autumnal Equinox"] & n395["Post-Autumnal Equinox"] & n396["Pre-Samhain"] & n397["Post-Samhain"] & n398["Pre-Winter Solstice"] & n399["Post-Winter Solstice"] & n400["Post-Imbolc"] & n401["Pre-Vernal Equinox"]
    n345 --> n402["Winter"] & n403["Spring"] & n404["Summer"] & n405["Autumn"]
    class n341 root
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
