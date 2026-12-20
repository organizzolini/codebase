[Aspect](#aspect) · [Body](#body) · [Temporality](#temporality-daily) · [Daily](#temporality-daily) · [Sign](#sign) · [Lunar](#lunar) · [Planetary](#planetary) · [Yearly](#yearly) · [Eclipse](#eclipse)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n0["Aspect"] --> n1["Harmonic"] & n2["Nature"] & n3["Phase"] & n4["Compound"] & n5["Simple"]
    n1 --> n43["Harmonic 4"] & n44["Harmonic 12"] & n45["Harmonic 11"] & n46["Harmonic 5"] & n47["Harmonic 9"] & n48["Harmonic 10"] & n49["Harmonic 6"] & n50["Harmonic 8"] & n51["Harmonic 1"] & n52["Harmonic 7"] & n53["Harmonic 2"] & n54["Harmonic 3"]
    n2 --> n55["Hard"] & n56["Neutral"] & n57["Soft"]
    n58["Focal Body"] --> n59["Chiron Focal"] & n60["Venus Focal"] & n61["Moon Focal"] & n62["Ceres Focal"] & n63["Juno Focal"] & n64["Jupiter Focal"] & n65["Saturn Focal"] & n66["Neptune Focal"] & n67["Uranus Focal"] & n68["Pluto Focal"] & n69["Lunar Apogee Focal"] & n70["Lilith Focal"] & n71["Pallas Focal"] & n72["Mercury Focal"] & n73["Mars Focal"] & n74["Sun Focal"] & n75["North Lunar Node Focal"] & n76["Vesta Focal"]
    n3 --> n77["Exact"] & n78["Forming"] & n79["Dissolving"]
    n4 --> n58 & n92["Triple"] & n93["Quadruple"] & n94["Stellium"] & n95["Sextuple"] & n96["Quintuple"]
    n5 --> n115["Minor"] & n116["Specialty"] & n117["Major"]
    n43 --> n190["T Square"] & n191["Grand Cross"] & n192["Square"]
    n55 --> n190 & n191 & n192 & n193["Sesquiquadrate"] & n194["Semisquare"] & n195["Opposite"]
    n92 --> n190 & n196["Yod"] & n197["Grand Trine"]
    n93 --> n191 & n198["Kite"]
    n44 --> n196 & n199["Quincunx"] & n200["Semisextile"]
    n56 --> n94 & n196 & n199 & n201["Undecile"] & n202["Conjunct"] & n203["Septile"]
    n115 --> n199 & n193 & n194 & n200
    n45 --> n201
    n116 --> n201 & n212["Quintile"] & n213["Novile"] & n214["Tredecile"] & n203 & n215["Decile"] & n216["Biquintile"]
    n46 --> n212 & n216 & n217["Pentagram"]
    n57 --> n212 & n213 & n214 & n218["Sextile"] & n200 & n215 & n216 & n219["Trine"] & n197 & n198 & n220["Hexagram"] & n217
    n47 --> n213
    n48 --> n214 & n215
    n117 --> n192 & n218 & n202 & n195 & n219
    n49 --> n218 & n198 & n220
    n50 --> n193 & n194
    n51 --> n94 & n202
    n52 --> n203
    n53 --> n195
    n54 --> n219 & n197
    n94 --> n225["4 Body"] & n226["5 Body"] & n227["6 Body"] & n228["7 Body"] & n229["3 Body"]
    n95 --> n220
    n96 --> n217
    class n0 root
    class n94,n190,n191,n192,n193,n194,n195,n196,n197,n198,n199,n200,n201,n202,n203,n212,n213,n214,n215,n216,n217,n218,n219,n220 shared
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n6["Body"] --> n7["Asteroid"] & n8["Luminary"] & n9["Point"] & n10["Planet"]
    n7 --> n80["Chiron"] & n81["Juno"] & n82["Ceres"] & n83["Vesta"] & n84["Pallas"]
    n8 --> n85["Moon"] & n86["Sun"]
    n87["Outer"] --> n88["Pluto"] & n89["Uranus"] & n90["Neptune"]
    n97["Personal"] --> n98["Venus"] & n99["Mars"] & n100["Mercury"]
    n109["Social"] --> n110["Jupiter"] & n111["Saturn"]
    n9 --> n112["Lunar Apogee"] & n113["North Lunar Node"] & n114["Lilith"]
    n10 --> n87 & n88 & n98 & n110 & n99 & n89 & n100 & n111 & n90 & n264["Inner"] & n265["Polarity"]
    n285["Malefic"] --> n99 & n111
    n286["Benefic"] --> n98 & n110
    n264 --> n97 & n109
    n265 --> n285 & n286
    class n6 root
    class n88,n89,n90,n98,n99,n100,n110,n111 shared
```

## Temporality, Daily

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb2["Temporality"]
        direction LR
        n11["Temporality"] --> n12["Perfective"] & n13["Progressive"]
        n12 --> n91["Boundary"]
        n13 --> n101["Minutes"] & n102["Hours"] & n103["Days"] & n104["Weeks"] & n105["Months"] & n106["Years"] & n107["Decades"] & n108["Centuries"]
    end
    subgraph nb3["Daily"]
        direction LR
        n14["Daily"] --> n15["Solar"] & n16["Lunar"] & n17["Twilight"]
        n15 --> n118["Nadir"] & n119["Daylight"] & n120["Rise"] & n121["Zenith"] & n122["Set"] & n123["Night"]
        n16 --> n142["Set"] & n143["Nadir"] & n144["Rise"] & n145["Zenith"] & n146["Moon Up"] & n147["Moon Down"]
        n17 --> n148["Astronomical Dawn"] & n149["Astronomical Twilight"] & n150["Nautical Dawn"] & n151["Nautical Twilight"] & n152["Civil Dawn"] & n153["Civil Dusk"] & n154["Nautical Dusk"] & n155["Astronomical Dusk"]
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
    n124["Decan"] --> n125["Second Decan"] & n126["Third Decan"] & n127["First Decan"]
    n19 --> n128["Peregrine"] & n129["Domicile"] & n130["Exaltation"] & n131["Fall"] & n132["Detriment"]
    n20 --> n133["Air"] & n134["Earth"] & n135["Fire"] & n136["Water"]
    n21 --> n137["Mutable"] & n138["Cardinal"] & n139["Fixed"]
    n22 --> n140["Positive"] & n141["Negative"]
    n133 --> n204["Gemini"] & n205["Libra"] & n206["Aquarius"]
    n137 --> n204 & n207["Sagittarius"] & n208["Virgo"] & n209["Pisces"]
    n140 --> n204 & n207 & n210["Leo"] & n205 & n206 & n211["Aries"]
    n134 --> n221["Capricorn"] & n208 & n222["Taurus"]
    n138 --> n221 & n223["Cancer"] & n205 & n211
    n141 --> n221 & n223 & n208 & n224["Scorpio"] & n209 & n222
    n135 --> n207 & n210 & n211
    n136 --> n223 & n224 & n209
    n139 --> n210 & n224 & n206 & n222
    n266["Half"] --> n267["Second Half"] & n268["First Half"]
    n23 --> n204 & n221 & n207 & n223 & n210 & n208 & n205 & n224 & n206 & n211 & n209 & n222
    n24 --> n124 & n266 & n287["Full"]
    class n18 root
    class n204,n205,n206,n207,n208,n209,n210,n211,n221,n222,n223,n224 shared
```

## Lunar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n25["Lunar"] --> n26["Apsides"] & n27["Phase"]
    n26 --> n156["Perigee"] & n157["Apogee"] & n158["Advancing"] & n159["Retreating"]
    n27 --> n163["Full"] & n164["Waning Gibbous"] & n165["Last Quarter"] & n166["Waning Crescent"] & n167["New"] & n168["Waxing Crescent"] & n169["First Quarter"] & n170["Waxing Gibbous"]
    class n25 root
```

## Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n28["Planetary"] --> n29["Direction"] & n30["Synodic"]
    n29 --> n160["Retrograde"] & n161["Prograde"] & n162["Station"]
    n30 --> n171["Mercurian"] & n172["Venusian"] & n173["Martian"]
    n171 --> n230["Elongation"] & n231["Rise and set"] & n232["Brightest"] & n233["Visibility"] & n234["Widening"] & n235["Closing"]
    n172 --> n246["Elongation"] & n247["Rise and set"] & n248["Brightest"] & n249["Widening"] & n250["Closing"] & n251["Visibility"]
    n173 --> n252["Rise and set"] & n253["Widening"] & n254["Opposition"] & n255["Closing"]
    n162 --> n292["Prograde"] & n293["Retrograde"]
    n246 --> n294["Western Elongation"] & n295["Eastern Elongation"]
    n247 --> n296["Morning Set"] & n297["Evening Set"] & n298["Evening Rise"] & n299["Morning Rise"]
    n252 --> n300["Morning Rise"] & n301["Evening Set"]
    n230 --> n302["Eastern Elongation"] & n303["Western Elongation"]
    n231 --> n304["Morning Set"] & n305["Evening Set"] & n306["Morning Rise"] & n307["Evening Rise"]
    n232 --> n308["Western Brightest"] & n309["Eastern Brightest"]
    n233 --> n310["Morning Visibility"] & n311["Evening Visibility"]
    n248 --> n312["Eastern Brightest"] & n313["Western Brightest"]
    n234 --> n314["Morning Widening"] & n315["Evening Widening"]
    n235 --> n316["Morning Closing"] & n317["Evening Closing"]
    n249 --> n318["Evening Widening"] & n319["Morning Widening"]
    n253 --> n320["Morning Widening"]
    n250 --> n321["Evening Closing"] & n322["Morning Closing"]
    n251 --> n323["Morning Visibility"] & n324["Evening Visibility"]
    n255 --> n325["Evening Closing"]
    class n28 root
```

## Yearly

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n31["Yearly"] --> n32["Season"] & n33["Hexadecan"] & n34["Eighths"] & n35["Interval"] & n36["Quarters"] & n37["Helios"]
    n32 --> n174["Winter"] & n175["Spring"] & n176["Summer"] & n177["Autumn"]
    n174 --> n236["Thirteenth Hexadecan"] & n237["Imbolc"] & n238["Fifteenth Hexadecan"] & n239["Winter Solstice"]
    n33 --> n236 & n238 & n240["First Hexadecan"] & n241["Third Hexadecan"] & n242["Fifth Hexadecan"] & n243["Seventh Hexadecan"] & n244["Ninth Hexadecan"] & n245["Eleventh Hexadecan"]
    n34 --> n237 & n256["Beltane"] & n257["Lammas"] & n258["Samhain"]
    n175 --> n259["Vernal Equinox"] & n240 & n256 & n241
    n260["Equinox"] --> n259 & n261["Autumnal Equinox"]
    n176 --> n262["Summer Solstice"] & n242 & n257 & n243
    n263["Solstice"] --> n262 & n239
    n177 --> n261 & n244 & n258 & n245
    n35 --> n269["Post-Winter Solstice"] & n270["Pre-Imbolc"] & n271["Post-Imbolc"] & n272["Pre-Vernal Equinox"] & n273["Post-Vernal Equinox"] & n274["Pre-Beltane"] & n275["Post-Beltane"] & n276["Pre-Summer Solstice"] & n277["Post-Summer Solstice"] & n278["Pre-Lammas"] & n279["Post-Lammas"] & n280["Pre-Autumnal Equinox"] & n281["Post-Autumnal Equinox"] & n282["Pre-Samhain"] & n283["Post-Samhain"] & n284["Pre-Winter Solstice"]
    n36 --> n260 & n263
    n37 --> n288["Perihelion"] & n289["Retreating"] & n290["Aphelion"] & n291["Advancing"]
    class n31 root
    class n236,n237,n238,n239,n240,n241,n242,n243,n244,n245,n256,n257,n258,n259,n261,n262 shared
```

## Eclipse

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n38["Eclipse"] --> n39["Frame"] & n40["Phase"] & n41["Solar"] & n42["Lunar"]
    n39 --> n178["Geocentric"] & n179["Topocentric"]
    n40 --> n180["Beginning"] & n181["Maximum"] & n182["Ending"]
    n41 --> n183["Annular"] & n184["Total"] & n185["Partial"] & n186["Hybrid"]
    n42 --> n187["Total"] & n188["Partial"] & n189["Penumbral"]
    class n38 root
```
