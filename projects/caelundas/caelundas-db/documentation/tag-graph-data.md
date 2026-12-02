[Aspect](#aspect) · [Body](#body) · [Temporality](#temporality-daily) · [Daily](#temporality-daily) · [Sign](#sign) · [Lunar](#lunar) · [Planetary](#planetary) · [Yearly](#yearly) · [Eclipse](#eclipse)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n0["Aspect"] --> n1["Harmonic"] & n2["Nature"] & n3["Phase"] & n4["Compound"] & n5["Simple"]
    n1 --> n44["Harmonic 4"] & n45["Harmonic 12"] & n46["Harmonic 11"] & n47["Harmonic 5"] & n48["Harmonic 9"] & n49["Harmonic 10"] & n50["Harmonic 6"] & n51["Harmonic 8"] & n52["Harmonic 1"] & n53["Harmonic 7"] & n54["Harmonic 2"] & n55["Harmonic 3"]
    n2 --> n56["Hard"] & n57["Neutral"] & n58["Soft"]
    n59["Focal Body"] --> n60["Chiron Focal"] & n61["Venus Focal"] & n62["Moon Focal"] & n63["Ceres Focal"] & n64["Juno Focal"] & n65["Jupiter Focal"] & n66["Saturn Focal"] & n67["Neptune Focal"] & n68["Uranus Focal"] & n69["Pluto Focal"] & n70["Lunar Apogee Focal"] & n71["Lilith Focal"] & n72["Pallas Focal"] & n73["Mercury Focal"] & n74["Mars Focal"] & n75["Sun Focal"] & n76["North Lunar Node Focal"] & n77["Vesta Focal"]
    n3 --> n78["Exact"]
    n4 --> n59 & n90["Triple"] & n91["Quadruple"] & n92["Stellium"] & n93["Sextuple"]
    n5 --> n113["Minor"] & n114["Specialty"] & n115["Major"]
    n44 --> n188["T Square"] & n189["Grand Cross"] & n190["Square"]
    n56 --> n188 & n189 & n190 & n191["Sesquiquadrate"] & n192["Semisquare"] & n193["Opposite"]
    n90 --> n188 & n194["Yod"] & n195["Grand Trine"]
    n91 --> n189 & n196["Kite"]
    n45 --> n194 & n197["Quincunx"] & n198["Semisextile"]
    n57 --> n92 & n194 & n197 & n199["Undecile"] & n200["Conjunct"] & n201["Septile"]
    n113 --> n197 & n191 & n192 & n198
    n46 --> n199
    n114 --> n199 & n210["Quintile"] & n211["Novile"] & n212["Tredecile"] & n201 & n213["Decile"] & n214["Biquintile"]
    n47 --> n210 & n214
    n58 --> n210 & n211 & n212 & n215["Sextile"] & n198 & n213 & n214 & n216["Trine"] & n195 & n196 & n217["Hexagram"]
    n48 --> n211
    n49 --> n212 & n213
    n115 --> n190 & n215 & n200 & n193 & n216
    n50 --> n215 & n196 & n217
    n51 --> n191 & n192
    n52 --> n92 & n200
    n53 --> n201
    n54 --> n193
    n55 --> n216 & n195
    n92 --> n222["4 Body"] & n223["5 Body"] & n224["6 Body"] & n225["7 Body"] & n226["3 Body"]
    n93 --> n217
    class n0 root
    class n92,n188,n189,n190,n191,n192,n193,n194,n195,n196,n197,n198,n199,n200,n201,n210,n211,n212,n213,n214,n215,n216,n217 shared
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n6["Body"] --> n7["Asteroid"] & n8["Luminary"] & n9["Point"] & n10["Planet"]
    n7 --> n79["Chiron"] & n80["Juno"] & n81["Ceres"] & n82["Vesta"] & n83["Pallas"]
    n8 --> n84["Moon"] & n85["Sun"]
    n86["Outer"] --> n87["Pluto"] & n88["Uranus"] & n89["Neptune"]
    n94["Personal"] --> n95["Venus"] & n96["Mars"] & n97["Mercury"]
    n107["Social"] --> n108["Jupiter"] & n109["Saturn"]
    n9 --> n110["Lunar Apogee"] & n111["North Lunar Node"] & n112["Lilith"]
    n10 --> n86 & n87 & n95 & n108 & n96 & n88 & n97 & n109 & n89 & n272["Inner"] & n273["Polarity"]
    n293["Malefic"] --> n96 & n109
    n294["Benefic"] --> n95 & n108
    n272 --> n94 & n107
    n273 --> n293 & n294
    class n6 root
    class n87,n88,n89,n95,n96,n97,n108,n109 shared
```

## Temporality, Daily

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb2["Temporality"]
        direction LR
        n11["Temporality"] --> n12["Perfective"] & n13["Progressive"]
        n13 --> n98["Minutes"] & n99["Hours"] & n100["Days"] & n101["Weeks"] & n102["Months"] & n103["Quarters"] & n104["Years"] & n105["Decades"] & n106["Centuries"]
    end
    subgraph nb3["Daily"]
        direction LR
        n14["Daily"] --> n15["Solar"] & n16["Lunar"] & n17["Twilight"]
        n15 --> n116["Nadir"] & n117["Daylight"] & n118["Rise"] & n119["Zenith"] & n120["Set"] & n121["Night"]
        n16 --> n140["Set"] & n141["Nadir"] & n142["Rise"] & n143["Zenith"] & n144["Moon Up"] & n145["Moon Down"]
        n17 --> n146["Astronomical Dawn"] & n147["Astronomical Twilight"] & n148["Nautical Dawn"] & n149["Nautical Twilight"] & n150["Civil Dawn"] & n151["Civil Dusk"] & n152["Nautical Dusk"] & n153["Astronomical Dusk"]
    end
    nb2 ~~~ nb3
    class n11,n14 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n18["Sign"] --> n19["Dignity"] & n20["Element"] & n21["Modality"] & n22["Polarity"] & n23["Zodiac"] & n24["Transit"]
    n122["Decan"] --> n123["Second Decan"] & n124["Third Decan"] & n125["First Decan"]
    n19 --> n126["Peregrine"] & n127["Domicile"] & n128["Exaltation"] & n129["Fall"] & n130["Detriment"]
    n20 --> n131["Air"] & n132["Earth"] & n133["Fire"] & n134["Water"]
    n21 --> n135["Mutable"] & n136["Cardinal"] & n137["Fixed"]
    n22 --> n138["Positive"] & n139["Negative"]
    n131 --> n202["Gemini"] & n203["Libra"] & n204["Aquarius"]
    n135 --> n202 & n205["Sagittarius"] & n206["Virgo"] & n207["Pisces"]
    n138 --> n202 & n205 & n208["Leo"] & n203 & n204 & n209["Aries"]
    n132 --> n218["Capricorn"] & n206 & n219["Taurus"]
    n136 --> n218 & n220["Cancer"] & n203 & n209
    n139 --> n218 & n220 & n206 & n221["Scorpio"] & n207 & n219
    n133 --> n205 & n208 & n209
    n134 --> n220 & n221 & n207
    n137 --> n208 & n221 & n204 & n219
    n274["Half"] --> n275["Second Half"] & n276["First Half"]
    n23 --> n202 & n218 & n205 & n220 & n208 & n206 & n203 & n221 & n204 & n209 & n207 & n219
    n24 --> n122 & n274 & n316["Full"]
    class n18 root
    class n202,n203,n204,n205,n206,n207,n208,n209,n218,n219,n220,n221 shared
```

## Lunar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n25["Lunar"] --> n26["Apsides"] & n27["Phase"]
    n26 --> n154["Perigee"] & n155["Apogee"] & n156["Advancing"] & n157["Retreating"]
    n27 --> n160["Full"] & n161["Waning Gibbous"] & n162["Last Quarter"] & n163["Waning Crescent"] & n164["New"] & n165["Waxing Crescent"] & n166["First Quarter"] & n167["Waxing Gibbous"]
    class n25 root
```

## Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n28["Planetary"] --> n29["Direction"] & n30["Synodic Stage"] & n31["Synodic"]
    n29 --> n158["Retrograde"] & n159["Prograde"]
    n30 --> n168["Mars"] & n169["Mercury"] & n170["Venus"]
    n31 --> n171["Mercurian"] & n172["Venusian"] & n173["Martian"]
    n171 --> n227["Morning Set"] & n228["Evening Rise"] & n229["Evening Visibility"] & n230["Eastern Elongation"] & n231["Evening Set"] & n232["Morning Rise"] & n233["Morning Visibility"] & n234["Western Elongation"] & n235["Western Brightest"] & n236["Morning Widening"] & n237["Morning Closing"] & n238["Evening Widening"] & n239["Evening Closing"]
    n172 --> n250["Evening Rise"] & n251["Evening Visibility"] & n252["Eastern Elongation"] & n253["Eastern Brightest"] & n254["Evening Set"] & n255["Morning Rise"] & n256["Western Brightest"] & n257["Evening Widening"] & n258["Evening Closing"] & n259["Morning Visibility"] & n260["Morning Widening"] & n261["Morning Closing"]
    n173 --> n262["Morning Rise"] & n263["Morning Widening"]
    n168 --> n295["Rise and set"] & n296["Widening"] & n297["Conjunction"] & n298["Visibility"] & n299["Opposition"] & n300["Brightest"] & n301["Closing"]
    n169 --> n302["Visibility"] & n303["Elongation"] & n304["Brightest"] & n305["Closing"] & n306["Widening"] & n307["Conjunction"] & n308["Rise and set"]
    n170 --> n309["Brightest"] & n310["Closing"] & n311["Visibility"] & n312["Widening"] & n313["Conjunction"] & n314["Rise and set"] & n315["Elongation"]
    class n28 root
```

## Yearly

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n32["Yearly"] --> n33["Season"] & n34["Hexadecan"] & n35["Eighths"] & n36["Interval"] & n37["Quarters"] & n38["Helios"]
    n33 --> n174["Winter"] & n175["Spring"] & n176["Summer"] & n177["Autumn"]
    n174 --> n240["Thirteenth Hexadecan"] & n241["Imbolc"] & n242["Fifteenth Hexadecan"] & n243["Winter Solstice"]
    n34 --> n240 & n242 & n244["First Hexadecan"] & n245["Third Hexadecan"] & n246["Fifth Hexadecan"] & n247["Seventh Hexadecan"] & n248["Ninth Hexadecan"] & n249["Eleventh Hexadecan"]
    n35 --> n241 & n264["Beltane"] & n265["Lammas"] & n266["Samhain"]
    n175 --> n267["Vernal Equinox"] & n244 & n264 & n245
    n268["Equinox"] --> n267 & n269["Autumnal Equinox"]
    n176 --> n270["Summer Solstice"] & n246 & n265 & n247
    n271["Solstice"] --> n270 & n243
    n177 --> n269 & n248 & n266 & n249
    n36 --> n277["Post-Winter Solstice"] & n278["Pre-Imbolc"] & n279["Post-Imbolc"] & n280["Pre-Vernal Equinox"] & n281["Post-Vernal Equinox"] & n282["Pre-Beltane"] & n283["Post-Beltane"] & n284["Pre-Summer Solstice"] & n285["Post-Summer Solstice"] & n286["Pre-Lammas"] & n287["Post-Lammas"] & n288["Pre-Autumnal Equinox"] & n289["Post-Autumnal Equinox"] & n290["Pre-Samhain"] & n291["Post-Samhain"] & n292["Pre-Winter Solstice"]
    n37 --> n268 & n271
    n38 --> n317["Perihelion"] & n318["Retreating"] & n319["Aphelion"] & n320["Advancing"]
    class n32 root
    class n240,n241,n242,n243,n244,n245,n246,n247,n248,n249,n264,n265,n266,n267,n269,n270 shared
```

## Eclipse

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n39["Eclipse"] --> n40["Frame"] & n41["Phase"] & n42["Solar"] & n43["Lunar"]
    n40 --> n178["Geocentric"] & n179["Topocentric"]
    n41 --> n180["Beginning"] & n181["Maximum"] & n182["Ending"]
    n42 --> n183["Annular"] & n184["Total"] & n185["Partial"]
    n43 --> n186["Total"] & n187["Partial"]
    class n39 root
```
