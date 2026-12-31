[Aspect](#aspect) · [Body](#body) · [Event](#event) · [Terrestrial](#terrestrial) · [Sign](#sign) · [Lunar](#lunar-planetary) · [Planetary](#lunar-planetary) · [Solar](#solar) · [Eclipse](#eclipse)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n0["Aspect"] --> n1["Aspect Nature"] & n2["Aspect Stage"] & n3["Aspect Type"] & n4["Harmonic"] & n5["Simple Aspect"] & n6["Compound Aspect"] & n7["Compound Size"] & n8["Focal Body"]
    n1 --> n9["Soft"] & n10["Neutral"] & n11["Hard"]
    n2 --> n12["Exact"] & n13["Dissolving"] & n14["Forming"]
    n3 --> n15["Specialty"] & n16["Minor"] & n17["Major"] & n18["Compound"] & n19["Declination"]
    n4 --> n142["Harmonic 5"] & n143["Harmonic 12"] & n144["Harmonic 4"] & n145["Harmonic 10"] & n146["Harmonic 6"] & n147["Harmonic 8"] & n148["Harmonic 3"] & n149["Harmonic 9"] & n150["Harmonic 11"] & n151["Harmonic 7"] & n152["Harmonic 1"] & n153["Harmonic 2"]
    n5 --> n154["Quintile"] & n155["Quincunx"] & n156["Square"] & n157["Tredecile"] & n158["Sextile"] & n159["Sesquiquadrate"] & n160["Trine"] & n161["Novile"] & n162["Semisquare"] & n163["Undecile"] & n164["Septile"] & n165["Semisextile"] & n166["Contraparallel"] & n167["Conjunction"] & n168["Biquintile"] & n169["Decile"] & n170["Opposition"] & n171["Parallel"]
    n6 --> n175["Cradle"] & n176["T Square"] & n177["Hammer"] & n178["Butterfly"] & n179["Grand Cross"] & n180["Stellium"] & n181["Yod"] & n182["Grand Trine"] & n183["Kite"] & n184["Mystic Rectangle"] & n185["Boomerang"] & n186["Hourglass"] & n187["Pentagram"] & n188["Hexagram"]
    n7 --> n189["4 Bodies"] & n190["3 Bodies"] & n191["5 Bodies"] & n192["6 Bodies"] & n193["7 Bodies"] & n194["8 Bodies"] & n195["9 Bodies"] & n196["10 Bodies"] & n197["11 Bodies"] & n198["12 Bodies"]
    n8 --> n245["Venus Focal"] & n246["Moon Focal"] & n247["Gonggong Focal"] & n248["Hebe Focal"] & n249["Vesta Focal"] & n250["Eris Focal"] & n251["Ceres Focal"] & n252["Mars Focal"] & n253["Saturn Focal"] & n254["Pallas Focal"] & n255["Juno Focal"] & n256["Astraea Focal"] & n257["Pluto Focal"] & n258["Haumea Focal"] & n259["Orcus Focal"] & n260["Chiron Focal"] & n261["Lunar Apogee Focal"] & n262["Ixion Focal"] & n263["Jupiter Focal"] & n264["Typhon Focal"] & n265["Makemake Focal"] & n266["North Lunar Node Focal"] & n267["Sedna Focal"] & n268["Sun Focal"] & n269["Uranus Focal"] & n270["Nessus Focal"] & n271["Hygiea Focal"] & n272["Lilith Focal"] & n273["Mercury Focal"] & n274["Quaoar Focal"] & n275["Pholus Focal"] & n276["Neptune Focal"]
    class n0 root
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n20["Body"] --> n21["Body"] & n22["Body Class"] & n23["Body Type"] & n24["Body Polarity"]
    n21 --> n25["Astraea"] & n26["Moon"] & n27["Jupiter Aphelion"] & n28["Mean Lunar Node"] & n29["Interpolated Lunar Perigee"] & n30["Neptune"] & n31["Mars Aphelion"] & n32["Saturn Empty Focus"] & n33["Uranus Aphelion"] & n34["Lunar Apogee"] & n35["Typhon"] & n36["Earth"] & n37["Sun"] & n38["Venus Empty Focus"] & n39["Dipole Repeller"] & n40["Pallas"] & n41["Saturn Perihelion"] & n42["Mercury"] & n43["Orion Nebula"] & n44["Mars"] & n45["Shapley Attractor"] & n46["Chiron"] & n47["Pluto North Node"] & n48["Mercury Aphelion"] & n49["Saturn"] & n50["Pluto Aphelion"] & n51["Venus"] & n52["CMB Dipole Apex"] & n53["Andromeda Galaxy"] & n54["Jupiter South Node"] & n55["Earth Aphelion"] & n56["Earth Perihelion"] & n57["Neptune South Node"] & n58["Jupiter Empty Focus"] & n59["Neptune North Node"] & n60["Eris"] & n61["Mercury Empty Focus"] & n62["Uranus Perihelion"] & n63["Supergalactic Center"] & n64["Makemake"] & n65["Pluto"] & n66["Sedna"] & n67["Saturn Aphelion"] & n68["Neptune Perihelion"] & n69["Venus North Node"] & n70["Lilith"] & n71["Gonggong"] & n72["Hebe"] & n73["Uranus South Node"] & n74["Solar Apex"] & n75["Jupiter"] & n76["Mars South Node"] & n77["Pholus"] & n78["Vesta"] & n79["Mercury South Node"] & n80["Mars Empty Focus"] & n81["Uranus"] & n82["Ceres"] & n83["Quaoar"] & n84["Juno"] & n85["Jupiter North Node"] & n86["Mercury Perihelion"] & n87["Venus Perihelion"] & n88["Jupiter Perihelion"] & n89["Galactic Center"] & n90["Orcus"] & n91["Saturn South Node"] & n92["Pleiades"] & n93["Galactic North Pole"] & n94["North Lunar Node"] & n95["Nessus"] & n96["Mars North Node"] & n97["Mercury North Node"] & n98["Saturn North Node"] & n99["Neptune Empty Focus"] & n100["Hygiea"] & n101["Ixion"] & n102["Venus South Node"] & n103["Pluto South Node"] & n104["Interpolated Lunar Apogee"] & n105["Haumea"] & n106["Uranus Empty Focus"] & n107["Venus Aphelion"] & n108["Uranus North Node"] & n109["Neptune Aphelion"] & n110["Great Attractor"] & n111["Crab Nebula"] & n112["Mars Perihelion"] & n113["Pluto Empty Focus"] & n114["Pluto Perihelion"]
    n22 --> n115["Main Belt"] & n116["Planetary Apsis"] & n117["Lunar Point"] & n118["Outer"] & n119["Planetary Focus"] & n120["Centaur"] & n121["Deep Sky"] & n122["Personal"] & n123["Planetary Node"] & n124["Social"] & n125["Earth Apsis"] & n126["Trans-Neptunian"]
    n23 --> n127["Asteroid"] & n128["Luminary"] & n129["Point"] & n130["Planet"]
    n24 --> n209["Malefic"] & n210["Benefic"]
    class n20 root
```

## Event

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n131["Event"] --> n132["Kind"] & n133["Temporality"] & n134["Duration"]
    n132 --> n135["Aspect"] & n136["Terrestrial"] & n137["Sign"] & n138["Lunar"] & n139["Planetary"] & n140["Solar"] & n141["Eclipse"]
    n133 --> n172["Perfective"] & n173["Progressive"] & n174["Boundary"]
    n134 --> n311["Hours"] & n312["Weeks"] & n313["Months"] & n314["Days"] & n315["Years"] & n316["Decades"] & n317["Minutes"] & n318["Centuries"]
    class n131 root
```

## Terrestrial

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n199["Terrestrial"] --> n200["Solar Day"] & n201["Lunar Day"] & n202["Twilight"]
    n200 --> n203["Solar Nadir"] & n204["Sunrise"] & n205["Solar Zenith"] & n206["Sunset"] & n207["Daylight"] & n208["Night"]
    n201 --> n277["Moonset"] & n278["Lunar Nadir"] & n279["Moonrise"] & n280["Lunar Zenith"] & n281["Moon Up"] & n282["Moon Down"]
    n202 --> n288["Astronomical Dawn"] & n289["Nautical Dawn"] & n290["Civil Dawn"] & n291["Civil Dusk"] & n292["Nautical Dusk"] & n293["Astronomical Dusk"] & n294["Astronomical Twilight"] & n295["Nautical Twilight"]
    class n199 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n211["Sign"] --> n212["Element"] & n213["Modality"] & n214["Sign"] & n215["Sign Polarity"] & n216["Sign Portion"] & n217["Dignity"]
    n212 --> n218["Earth"] & n219["Water"] & n220["Air"] & n221["Fire"]
    n213 --> n222["Cardinal"] & n223["Mutable"] & n224["Fixed"]
    n214 --> n225["Capricorn"] & n226["Pisces"] & n227["Gemini"] & n228["Virgo"] & n229["Aquarius"] & n230["Cancer"] & n231["Sagittarius"] & n232["Libra"] & n233["Leo"] & n234["Taurus"] & n235["Aries"] & n236["Scorpio"]
    n215 --> n237["Negative"] & n238["Positive"]
    n216 --> n239["Second Half"] & n240["Whole Sign"] & n241["First Decan"] & n242["Second Decan"] & n243["Third Decan"] & n244["First Half"]
    n217 --> n283["Peregrine"] & n284["Detriment"] & n285["Domicile"] & n286["Exaltation"] & n287["Fall"]
    class n211 root
```

## Lunar, Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb5["Lunar"]
        direction LR
        n296["Lunar"] --> n297["Lunar Phase"] & n298["Lunar Apsides"]
        n297 --> n299["Waxing Gibbous"] & n300["Full Moon"] & n301["Waning Gibbous"] & n302["First Quarter"] & n303["New Moon"] & n304["Waxing Crescent"] & n305["Last Quarter"] & n306["Waning Crescent"]
        n298 --> n307["Perigee"] & n308["Advancing"] & n309["Retreating"] & n310["Apogee"]
    end
    subgraph nb6["Planetary"]
        direction LR
        n319["Planetary"] --> n320["Direction"] & n321["Synodic Phase"]
        n320 --> n322["Prograde"] & n323["Retrograde"]
        n321 --> n324["Morning Visibility"] & n325["Evening Visibility"] & n326["Morning Closing"] & n327["Evening Widening"] & n328["Morning Widening"] & n329["Inferior Conjunction"] & n330["Solar Conjunction"] & n331["Superior Conjunction"] & n332["Evening Rise"] & n333["Evening Set"] & n334["Morning Rise"] & n335["Morning Set"] & n336["Eastern Elongation"] & n337["Western Elongation"] & n338["Eastern Brightest"] & n339["Western Brightest"] & n340["Solar Opposition"] & n341["Evening Closing"]
    end
    nb5 ~~~ nb6
    class n296,n319 root
```

## Solar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n342["Solar"] --> n343["Solar Apsides"] & n344["Year Division"] & n345["Year Event"] & n346["Season"]
    n343 --> n347["Retreating"] & n348["Perihelion"] & n349["Aphelion"] & n350["Advancing"]
    n344 --> n351["Halves"] & n352["Quarters"] & n353["Eighths"] & n354["Sixteenths"]
    n345 --> n355["Darker"] & n356["Winter Season"] & n357["Yule to Imbolc"] & n358["Brightening"] & n359["Pre-Imbolc"] & n360["Brighter"] & n361["Darkening"] & n362["Vernal Equinox"] & n363["Summer Solstice"] & n364["Autumnal Equinox"] & n365["Winter Solstice"] & n366["Spring Season"] & n367["Summer Season"] & n368["Autumn Season"] & n369["Imbolc"] & n370["Beltane"] & n371["Lammas"] & n372["Samhain"] & n373["Ostara to Beltane"] & n374["Beltane to Litha"] & n375["Litha to Lammas"] & n376["Lammas to Mabon"] & n377["Mabon to Samhain"] & n378["Samhain to Yule"] & n379["Imbolc to Ostara"] & n380["First Hexadecan"] & n381["Third Hexadecan"] & n382["Fifth Hexadecan"] & n383["Seventh Hexadecan"] & n384["Ninth Hexadecan"] & n385["Eleventh Hexadecan"] & n386["Thirteenth Hexadecan"] & n387["Fifteenth Hexadecan"] & n388["Post-Vernal Equinox"] & n389["Pre-Beltane"] & n390["Post-Beltane"] & n391["Pre-Summer Solstice"] & n392["Post-Summer Solstice"] & n393["Pre-Lammas"] & n394["Post-Lammas"] & n395["Pre-Autumnal Equinox"] & n396["Post-Autumnal Equinox"] & n397["Pre-Samhain"] & n398["Post-Samhain"] & n399["Pre-Winter Solstice"] & n400["Post-Winter Solstice"] & n401["Post-Imbolc"] & n402["Pre-Vernal Equinox"]
    n346 --> n403["Winter"] & n404["Spring"] & n405["Summer"] & n406["Autumn"]
    class n342 root
```

## Eclipse

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n407["Eclipse"] --> n408["Eclipse Type"] & n409["Eclipse Viewpoint"] & n410["Eclipse Stage"]
    n408 --> n411["Total Solar"] & n412["Annular Solar"] & n413["Hybrid Solar"] & n414["Partial Solar"] & n415["Total Lunar"] & n416["Partial Lunar"] & n417["Penumbral Lunar"]
    n409 --> n418["Geocentric"] & n419["Topocentric"]
    n410 --> n420["Beginning"] & n421["Maximum"] & n422["Ending"]
    class n407 root
```
