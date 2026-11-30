[Aspect](#aspect) · [Body](#body) · [Temporality](#temporality-daily) · [Daily](#temporality-daily) · [Sign](#sign) · [Lunary](#lunary) · [Planetary](#planetary) · [Yearly](#yearly) · [Eclipse](#eclipse-ingress) · [Ingress](#eclipse-ingress)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n0["Aspect"] --> n1["Harmonic"] & n2["Nature"] & n3["Phase"] & n4["Compound"] & n5["Simple"]
    n1 --> n43["Harmonic 4"] & n44["Harmonic 12"] & n45["Harmonic 11"] & n46["Harmonic 5"] & n47["Harmonic 9"] & n48["Harmonic 10"] & n49["Harmonic 6"] & n50["Harmonic 8"] & n51["Harmonic 1"] & n52["Harmonic 7"] & n53["Harmonic 2"] & n54["Harmonic 3"]
    n2 --> n55["Hard"] & n56["Neutral"] & n57["Soft"]
    n58["Focal Body"] --> n59["Chiron Focal"] & n60["Venus Focal"] & n61["Moon Focal"] & n62["Ceres Focal"] & n63["Juno Focal"] & n64["Jupiter Focal"] & n65["Saturn Focal"] & n66["Neptune Focal"] & n67["Uranus Focal"] & n68["Pluto Focal"] & n69["Lunar Apogee Focal"] & n70["Lilith Focal"] & n71["Pallas Focal"] & n72["Mercury Focal"] & n73["Mars Focal"] & n74["Sun Focal"] & n75["North Lunar Node Focal"] & n76["Vesta Focal"]
    n3 --> n77["Exact"]
    n4 --> n58 & n89["Triple"] & n90["Quadruple"] & n91["Stellium"] & n92["Sextuple"]
    n5 --> n112["Minor"] & n113["Specialty"] & n114["Major"]
    n43 --> n187["T Square"] & n188["Grand Cross"] & n189["Square"]
    n55 --> n187 & n188 & n189 & n190["Sesquiquadrate"] & n191["Semisquare"] & n192["Opposite"]
    n89 --> n187 & n193["Yod"] & n194["Grand Trine"]
    n90 --> n188 & n195["Kite"]
    n44 --> n193 & n196["Quincunx"] & n197["Semisextile"]
    n56 --> n91 & n193 & n196 & n198["Undecile"] & n199["Conjunct"] & n200["Septile"]
    n112 --> n196 & n190 & n191 & n197
    n45 --> n198
    n113 --> n198 & n209["Quintile"] & n210["Novile"] & n211["Tredecile"] & n200 & n212["Decile"] & n213["Biquintile"]
    n46 --> n209 & n213
    n57 --> n209 & n210 & n211 & n214["Sextile"] & n197 & n212 & n213 & n215["Trine"] & n194 & n195 & n216["Hexagram"]
    n47 --> n210
    n48 --> n211 & n212
    n114 --> n189 & n214 & n199 & n192 & n215
    n49 --> n214 & n195 & n216
    n50 --> n190 & n191
    n51 --> n91 & n199
    n52 --> n200
    n53 --> n192
    n54 --> n215 & n194
    n91 --> n221["4 Body"] & n222["5 Body"] & n223["6 Body"] & n224["7 Body"] & n225["3 Body"]
    n92 --> n216
    class n0 root
    class n91,n187,n188,n189,n190,n191,n192,n193,n194,n195,n196,n197,n198,n199,n200,n209,n210,n211,n212,n213,n214,n215,n216 shared
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n6["Body"] --> n7["Asteroid"] & n8["Luminary"] & n9["Point"] & n10["Planet"]
    n7 --> n78["Chiron"] & n79["Juno"] & n80["Ceres"] & n81["Vesta"] & n82["Pallas"]
    n8 --> n83["Moon"] & n84["Sun"]
    n85["Outer"] --> n86["Pluto"] & n87["Uranus"] & n88["Neptune"]
    n93["Personal"] --> n94["Venus"] & n95["Mars"] & n96["Mercury"]
    n106["Social"] --> n107["Jupiter"] & n108["Saturn"]
    n9 --> n109["Lunar Apogee"] & n110["North Lunar Node"] & n111["Lilith"]
    n10 --> n85 & n86 & n94 & n107 & n95 & n87 & n96 & n108 & n88 & n271["Malefic"] & n272["Benefic"] & n273["Inner"]
    n271 --> n95 & n108
    n272 --> n94 & n107
    n273 --> n93 & n106
    class n6 root
    class n86,n87,n88,n94,n95,n96,n107,n108 shared
```

## Temporality, Daily

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb2["Temporality"]
        direction LR
        n11["Temporality"] --> n12["Perfective"] & n13["Progressive"]
        n13 --> n97["Minutes"] & n98["Hours"] & n99["Days"] & n100["Weeks"] & n101["Months"] & n102["Quarters"] & n103["Years"] & n104["Decades"] & n105["Centuries"]
    end
    subgraph nb3["Daily"]
        direction LR
        n14["Daily"] --> n15["Solar"] & n16["Lunar"] & n17["Twilight"]
        n15 --> n115["Nadir"] & n116["Daylight"] & n117["Rise"] & n118["Zenith"] & n119["Set"] & n120["Night"]
        n16 --> n139["Set"] & n140["Nadir"] & n141["Rise"] & n142["Zenith"] & n143["Moon Up"] & n144["Moon Down"]
        n17 --> n145["Astronomical Dawn"] & n146["Astronomical Twilight"] & n147["Nautical Dawn"] & n148["Nautical Twilight"] & n149["Civil Dawn"] & n150["Civil Dusk"] & n151["Nautical Dusk"] & n152["Astronomical Dusk"]
    end
    nb2 ~~~ nb3
    class n11,n14 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n18["Sign"] --> n19["Dignity"] & n20["Element"] & n21["Modality"] & n22["Polarity"] & n23["Zodiac"]
    n19 --> n125["Peregrine"] & n126["Domicile"] & n127["Exaltation"] & n128["Fall"] & n129["Detriment"]
    n20 --> n130["Air"] & n131["Earth"] & n132["Fire"] & n133["Water"]
    n21 --> n134["Mutable"] & n135["Cardinal"] & n136["Fixed"]
    n22 --> n137["Positive"] & n138["Negative"]
    n130 --> n201["Gemini"] & n202["Libra"] & n203["Aquarius"]
    n134 --> n201 & n204["Sagittarius"] & n205["Virgo"] & n206["Pisces"]
    n137 --> n201 & n204 & n207["Leo"] & n202 & n203 & n208["Aries"]
    n131 --> n217["Capricorn"] & n205 & n218["Taurus"]
    n135 --> n217 & n219["Cancer"] & n202 & n208
    n138 --> n217 & n219 & n205 & n220["Scorpio"] & n206 & n218
    n132 --> n204 & n207 & n208
    n133 --> n219 & n220 & n206
    n136 --> n207 & n220 & n203 & n218
    n23 --> n201 & n217 & n204 & n219 & n207 & n205 & n202 & n220 & n203 & n208 & n206 & n218
    class n18 root
    class n201,n202,n203,n204,n205,n206,n207,n208,n217,n218,n219,n220 shared
```

## Lunary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n24["Lunary"] --> n25["Apsides"] & n26["Phase"]
    n25 --> n153["Perigee"] & n154["Apogee"] & n155["Advancing"] & n156["Retreating"]
    n26 --> n159["Full"] & n160["Waning Gibbous"] & n161["Last Quarter"] & n162["Waning Crescent"] & n163["New"] & n164["Waxing Crescent"] & n165["First Quarter"] & n166["Waxing Gibbous"]
    class n24 root
```

## Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n27["Planetary"] --> n28["Direction"] & n29["Synodic Stage"] & n30["Synodic"]
    n28 --> n157["Retrograde"] & n158["Prograde"]
    n29 --> n167["Mars"] & n168["Mercury"] & n169["Venus"]
    n30 --> n170["Mercurian"] & n171["Venusian"] & n172["Martian"]
    n170 --> n226["Morning Set"] & n227["Evening Rise"] & n228["Evening Visibility"] & n229["Eastern Elongation"] & n230["Evening Set"] & n231["Morning Rise"] & n232["Morning Visibility"] & n233["Western Elongation"] & n234["Western Brightest"] & n235["Morning Widening"] & n236["Morning Closing"] & n237["Evening Widening"] & n238["Evening Closing"]
    n171 --> n249["Evening Rise"] & n250["Evening Visibility"] & n251["Eastern Elongation"] & n252["Eastern Brightest"] & n253["Evening Set"] & n254["Morning Rise"] & n255["Western Brightest"] & n256["Evening Widening"] & n257["Evening Closing"] & n258["Morning Visibility"] & n259["Morning Widening"] & n260["Morning Closing"]
    n172 --> n261["Morning Rise"] & n262["Morning Widening"]
    n167 --> n293["Rise and set"] & n294["Widening"] & n295["Conjunction"] & n296["Visibility"] & n297["Opposition"] & n298["Brightest"] & n299["Closing"]
    n168 --> n300["Visibility"] & n301["Elongation"] & n302["Brightest"] & n303["Closing"] & n304["Widening"] & n305["Conjunction"] & n306["Rise and set"]
    n169 --> n307["Brightest"] & n308["Closing"] & n309["Visibility"] & n310["Widening"] & n311["Conjunction"] & n312["Rise and set"] & n313["Elongation"]
    class n27 root
```

## Yearly

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n31["Yearly"] --> n32["Season"] & n33["Hexadecan"] & n34["Eighths"] & n35["Interval"] & n36["Quarters"] & n37["Helios"]
    n32 --> n173["Winter"] & n174["Spring"] & n175["Summer"] & n176["Autumn"]
    n173 --> n239["Thirteenth Hexadecan"] & n240["Imbolc"] & n241["Fifteenth Hexadecan"] & n242["Winter Solstice"]
    n33 --> n239 & n241 & n243["First Hexadecan"] & n244["Third Hexadecan"] & n245["Fifth Hexadecan"] & n246["Seventh Hexadecan"] & n247["Ninth Hexadecan"] & n248["Eleventh Hexadecan"]
    n34 --> n240 & n263["Beltane"] & n264["Lammas"] & n265["Samhain"]
    n174 --> n266["Vernal Equinox"] & n243 & n263 & n244
    n267["Equinox"] --> n266 & n268["Autumnal Equinox"]
    n175 --> n269["Summer Solstice"] & n245 & n264 & n246
    n270["Solstice"] --> n269 & n242
    n176 --> n268 & n247 & n265 & n248
    n35 --> n277["Post-Winter Solstice"] & n278["Pre-Imbolc"] & n279["Post-Imbolc"] & n280["Pre-Vernal Equinox"] & n281["Post-Vernal Equinox"] & n282["Pre-Beltane"] & n283["Post-Beltane"] & n284["Pre-Summer Solstice"] & n285["Post-Summer Solstice"] & n286["Pre-Lammas"] & n287["Post-Lammas"] & n288["Pre-Autumnal Equinox"] & n289["Post-Autumnal Equinox"] & n290["Pre-Samhain"] & n291["Post-Samhain"] & n292["Pre-Winter Solstice"]
    n36 --> n267 & n270
    n37 --> n316["Perihelion"] & n317["Retreating"] & n318["Aphelion"] & n319["Advancing"]
    class n31 root
    class n239,n240,n241,n242,n243,n244,n245,n246,n247,n248,n263,n264,n265,n266,n268,n269 shared
```

## Eclipse, Ingress

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb8["Eclipse"]
        direction LR
        n38["Eclipse"] --> n39["Frame"] & n40["Phase"] & n41["Solar"] & n42["Lunar"]
        n39 --> n177["Geocentric"] & n178["Topocentric"]
        n40 --> n179["Beginning"] & n180["Maximum"] & n181["Ending"]
        n41 --> n182["Annular"] & n183["Total"] & n184["Partial"]
        n42 --> n185["Total"] & n186["Partial"]
    end
    subgraph nb9["Ingress"]
        direction LR
        n121["Decan"] --> n122["Second Decan"] & n123["Third Decan"] & n124["First Decan"]
        n274["Peak"] --> n275["Second Half"] & n276["First Half"]
        n314["Ingress"] --> n121 & n315["Sign"] & n274
    end
    nb8 ~~~ nb9
    class n38,n314 root
```
