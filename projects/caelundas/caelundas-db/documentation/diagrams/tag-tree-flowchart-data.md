[Aspect](#aspect) · [Yearly](#yearly) · [Planetary](#planetary) · [Eclipse](#eclipse) · [Sign](#sign) · [Daily](#daily) · [Body](#body) · [Temporality](#temporality-lunar) · [Lunar](#temporality-lunar)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n275["Stellium<br/><i>sparkles · Bodies bunched together, counted by how many.</i>"] --> n0["3 Body<br/><i>sparkles · 3 bodies bunched together in one place.</i>"] & n1["4 Body<br/><i>sparkles · 4 bodies bunched together in one place.</i>"] & n2["5 Body<br/><i>sparkles · 5 bodies bunched together in one place.</i>"] & n3["6 Body<br/><i>sparkles · 6 bodies bunched together in one place.</i>"] & n4["7 Body<br/><i>sparkles · 7 bodies bunched together in one place.</i>"]
    n281["Focal Body<br/><i>crosshair · The body a compound pattern points at.</i>"] --> n7["Ceres Focal<br/><i>crosshair · The pattern points at Ceres.</i>"] & n8["Chiron Focal<br/><i>crosshair · The pattern points at Chiron.</i>"] & n46["Juno Focal<br/><i>crosshair · The pattern points at Juno.</i>"] & n47["Jupiter Focal<br/><i>crosshair · The pattern points at Jupiter.</i>"] & n50["Lilith Focal<br/><i>crosshair · The pattern points at Lilith.</i>"] & n51["Lunar Apogee Focal<br/><i>crosshair · The pattern points at Lunar Apogee.</i>"] & n52["Mars Focal<br/><i>crosshair · The pattern points at Mars.</i>"] & n53["Mercury Focal<br/><i>crosshair · The pattern points at Mercury.</i>"] & n54["Moon Focal<br/><i>crosshair · The pattern points at Moon.</i>"] & n67["Neptune Focal<br/><i>crosshair · The pattern points at Neptune.</i>"] & n69["North Lunar Node Focal<br/><i>crosshair · The pattern points at North Lunar Node.</i>"] & n70["Pallas Focal<br/><i>crosshair · The pattern points at Pallas.</i>"] & n73["Pluto Focal<br/><i>crosshair · The pattern points at Pluto.</i>"] & n75["Saturn Focal<br/><i>crosshair · The pattern points at Saturn.</i>"] & n78["Sun Focal<br/><i>crosshair · The pattern points at Sun.</i>"] & n82["Uranus Focal<br/><i>crosshair · The pattern points at Uranus.</i>"] & n83["Venus Focal<br/><i>crosshair · The pattern points at Venus.</i>"] & n85["Vesta Focal<br/><i>crosshair · The pattern points at Vesta.</i>"]
    n37["Harmonic 4<br/><i>audio-waveform · The aspects of the 4th harmonic: the square, a circle in quarters.</i>"] --> n29["Grand Cross<br/><i>square · Four bodies in squares and oppositions: a tense cross.</i>"] & n81["T Square<br/><i>triangle · Two bodies in opposition, both square a third.</i>"] & n223["Square<br/><i>star · Bodies 90° apart: friction that pushes toward action.</i>"]
    n109["Hard<br/><i>zap · Tense aspects, such as squares.</i>"] --> n29 & n81 & n178["Semisquare<br/><i>sparkle · Bodies 45° apart: a small irritation.</i>"] & n219["Sesquiquadrate<br/><i>sparkle · Bodies 135° apart: agitation that demands release.</i>"] & n223 & n267["Opposite<br/><i>star · Bodies 180° apart: two sides pulling against each other.</i>"]
    n172["Quadruple<br/><i>square · Patterns of four bodies.</i>"] --> n29 & n48["Kite<br/><i>square · A grand trine with a fourth body opposite one of its points.</i>"]
    n140["Triple<br/><i>triangle · Patterns of three bodies.</i>"] --> n30["Grand Trine<br/><i>triangle · Three bodies 120° apart: a closed triangle of ease.</i>"] & n81 & n91["Yod<br/><i>triangle · Two bodies in sextile, both quincunx a third.</i>"]
    n181["Soft<br/><i>waves · Easy aspects, such as trines.</i>"] --> n30 & n43["Hexagram<br/><i>hexagon · Six bodies in two interlocking grand trines, the Star of David.</i>"] & n48 & n71["Pentagram<br/><i>pentagon · Five bodies in a star of quintile and biquintile aspects.</i>"] & n129["Semisextile<br/><i>sparkle · Bodies 30° apart: a mild, easily missed link.</i>"] & n149["Decile<br/><i>gem · Bodies 36° apart: a faint, creative link.</i>"] & n179["Sextile<br/><i>star · Bodies 60° apart: an easy opening to cooperate.</i>"] & n215["Novile<br/><i>gem · Bodies 40° apart: a subtle link of completion.</i>"] & n248["Trine<br/><i>star · Bodies 120° apart: a harmonious flow.</i>"] & n273["Quintile<br/><i>gem · Bodies 72° apart: a creative, talent-making link.</i>"] & n286["Tredecile<br/><i>gem · Bodies 108° apart: a gentle, talented link.</i>"] & n291["Biquintile<br/><i>gem · Bodies 144° apart: a creative, gifted link.</i>"]
    n36["Harmonic 3<br/><i>audio-waveform · The aspects of the 3rd harmonic: the trine, a circle in thirds.</i>"] --> n30 & n248
    n232["Harmonic<br/><i>audio-waveform · The harmonic of an aspect: 1 for a conjunction, 2 an opposition, 3 a trine, 4 a square, and so on.</i>"] --> n31["Harmonic 1<br/><i>audio-waveform · The aspects of the 1st harmonic: the conjunction, a circle undivided.</i>"] & n32["Harmonic 10<br/><i>audio-waveform · The aspects of the 10th harmonic: the decile and tredecile, a circle in tenths.</i>"] & n33["Harmonic 11<br/><i>audio-waveform · The aspects of the 11th harmonic: the undecile, a circle in elevenths.</i>"] & n34["Harmonic 12<br/><i>audio-waveform · The aspects of the 12th harmonic: the semisextile and quincunx, a circle in twelfths.</i>"] & n35["Harmonic 2<br/><i>audio-waveform · The aspects of the 2nd harmonic: the opposition, a circle in halves.</i>"] & n36 & n37 & n38["Harmonic 5<br/><i>audio-waveform · The aspects of the 5th harmonic: the quintile family, a circle in fifths.</i>"] & n39["Harmonic 6<br/><i>audio-waveform · The aspects of the 6th harmonic: the sextile, a circle in sixths.</i>"] & n40["Harmonic 7<br/><i>audio-waveform · The aspects of the 7th harmonic: the septile family, a circle in sevenths.</i>"] & n41["Harmonic 8<br/><i>audio-waveform · The aspects of the 8th harmonic: the semisquare and sesquiquadrate, a circle in eighths.</i>"] & n42["Harmonic 9<br/><i>audio-waveform · The aspects of the 9th harmonic: the novile, a circle in ninths.</i>"]
    n39 --> n43 & n48 & n179
    n247["Sextuple<br/><i>hexagon · Patterns of six bodies.</i>"] --> n43
    n38 --> n71 & n273 & n291
    n218["Quintuple<br/><i>pentagon · Patterns of five bodies.</i>"] --> n71
    n34 --> n91 & n129 & n243["Quincunx<br/><i>sparkle · Bodies 150° apart: awkward, needing adjustment.</i>"]
    n214["Neutral<br/><i>circle · Aspects that are neither.</i>"] --> n91 & n99["Conjunct<br/><i>star · Bodies at the same longitude, 0°: their energies merge.</i>"] & n141["Undecile<br/><i>gem · Bodies about 32.7° apart: a faint, unusual link.</i>"] & n243 & n246["Septile<br/><i>gem · Bodies about 51.4° apart: a fated, elusive link.</i>"] & n275
    n112["Major<br/><i>star · The five classical aspects.</i>"] --> n99 & n179 & n223 & n248 & n267
    n31 --> n99 & n275
    n269["Phase<br/><i>hourglass · Whether an aspect is the moment it is exact.</i>"] --> n102["Exact<br/><i>circle-dot · The moment the aspect is exact.</i>"] & n106["Forming<br/><i>arrow-down-left · The moment the aspect enters orb.</i>"] & n201["Dissolving<br/><i>arrow-up-right · The moment the aspect leaves orb.</i>"]
    n213["Nature<br/><i>scale · Whether an aspect is hard, soft or neutral.</i>"] --> n109 & n181 & n214
    n131["Simple<br/><i>triangle · Aspects between two bodies.</i>"] --> n112 & n160["Minor<br/><i>sparkle · Aspects of the second rank.</i>"] & n222["Specialty<br/><i>gem · Rare aspects of higher harmonics.</i>"]
    n160 --> n129 & n178 & n219 & n243
    n195["Aspect<br/><i>shapes · Angles between bodies, and the patterns they form.</i>"] --> n131 & n147["Compound<br/><i>hexagon · Patterns of three or more bodies linked by aspects.</i>"] & n213 & n232 & n269
    n147 --> n140 & n172 & n218 & n247 & n275 & n281
    n33 --> n141
    n222 --> n141 & n149 & n215 & n246 & n273 & n286 & n291
    n32 --> n149 & n286
    n41 --> n178 & n219
    n42 --> n215
    n40 --> n246
    n35 --> n267
    class n195 root
    class n29,n30,n43,n48,n71,n81,n91,n99,n129,n141,n149,n178,n179,n215,n219,n223,n243,n246,n248,n267,n273,n275,n286,n291 shared
```

## Yearly

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n152["Equinox<br/><i>equal · Day and night are of equal length.</i>"] --> n5["Autumnal Equinox<br/><i>equal · Day and night are equal, as the year turns toward winter.</i>"] & n84["Vernal Equinox<br/><i>equal · Day and night are equal, as the year turns toward summer.</i>"]
    n197["Autumn<br/><i>leaf · The season from the autumn equinox to the winter solstice.</i>"] --> n5 & n13["Eleventh Hexadecan<br/><i>grid-2x2 · The point 11/16 of the way round the year.</i>"] & n68["Ninth Hexadecan<br/><i>grid-2x2 · The point 9/16 of the way round the year.</i>"] & n74["Samhain<br/><i>calendar-check · Midway from the autumn equinox to the winter solstice.</i>"]
    n151["Eighths<br/><i>calendar-check · The four days midway between a solstice and an equinox.</i>"] --> n6["Beltane<br/><i>calendar-check · Midway from the spring equinox to the summer solstice.</i>"] & n45["Imbolc<br/><i>calendar-check · Midway from the winter solstice to the spring equinox.</i>"] & n49["Lammas<br/><i>calendar-check · Midway from the summer solstice to the autumn equinox.</i>"] & n74
    n135["Spring<br/><i>sprout · The season from the spring equinox to the summer solstice.</i>"] --> n6 & n28["First Hexadecan<br/><i>grid-2x2 · The point 1/16 of the way round the year.</i>"] & n79["Third Hexadecan<br/><i>grid-2x2 · The point 3/16 of the way round the year.</i>"] & n84
    n208["Hexadecan<br/><i>grid-2x2 · The sixteen divisions of the year.</i>"] --> n13 & n26["Fifteenth Hexadecan<br/><i>grid-2x2 · The point 15/16 of the way round the year.</i>"] & n27["Fifth Hexadecan<br/><i>grid-2x2 · The point 5/16 of the way round the year.</i>"] & n28 & n68 & n76["Seventh Hexadecan<br/><i>grid-2x2 · The point 7/16 of the way round the year.</i>"] & n79 & n80["Thirteenth Hexadecan<br/><i>grid-2x2 · The point 13/16 of the way round the year.</i>"]
    n256["Winter<br/><i>snowflake · The season from the winter solstice to the spring equinox.</i>"] --> n26 & n45 & n80 & n90["Winter Solstice<br/><i>sun-medium · The shortest day of the year.</i>"]
    n182["Summer<br/><i>sun · The season from the summer solstice to the autumn equinox.</i>"] --> n27 & n49 & n76 & n77["Summer Solstice<br/><i>sun-medium · The longest day of the year.</i>"]
    n134["Solstice<br/><i>sun-medium · The longest and shortest days.</i>"] --> n77 & n90
    n262["Helios<br/><i>sun-dim · The Earth's distance from the Sun: its nearest and farthest points, and the spans between.</i>"] --> n119["Perihelion<br/><i>arrow-down-left · The Earth is nearest the Sun.</i>"] & n143["Aphelion<br/><i>arrow-up-right · The Earth is farthest from the Sun.</i>"] & n192["Advancing<br/><i>arrow-right · The Sun's days are growing longer.</i>"] & n244["Retreating<br/><i>arrow-left · The Sun's days are growing shorter.</i>"]
    n233["Interval<br/><i>ruler · The sixteen spans between the year's points, each after a named point or before the next.</i>"] --> n123["Post-Vernal Equinox<br/><i>ruler · From Vernal Equinox to the hexadecan after it.</i>"] & n168["Pre-Beltane<br/><i>ruler · From the hexadecan before Beltane to it.</i>"] & n217["Post-Beltane<br/><i>ruler · From Beltane to the hexadecan after it.</i>"] & n242["Pre-Summer Solstice<br/><i>ruler · From the hexadecan before Summer Solstice to it.</i>"] & n272["Post-Summer Solstice<br/><i>ruler · From Summer Solstice to the hexadecan after it.</i>"] & n284["Pre-Lammas<br/><i>ruler · From the hexadecan before Lammas to it.</i>"] & n296["Post-Lammas<br/><i>ruler · From Lammas to the hexadecan after it.</i>"] & n306["Pre-Autumnal Equinox<br/><i>ruler · From the hexadecan before Autumnal Equinox to it.</i>"] & n311["Post-Autumnal Equinox<br/><i>ruler · From Autumnal Equinox to the hexadecan after it.</i>"] & n316["Pre-Samhain<br/><i>ruler · From the hexadecan before Samhain to it.</i>"] & n319["Post-Samhain<br/><i>ruler · From Samhain to the hexadecan after it.</i>"] & n321["Pre-Winter Solstice<br/><i>ruler · From the hexadecan before Winter Solstice to it.</i>"] & n322["Post-Winter Solstice<br/><i>ruler · From Winter Solstice to the hexadecan after it.</i>"] & n323["Pre-Imbolc<br/><i>ruler · From the hexadecan before Imbolc to it.</i>"] & n324["Post-Imbolc<br/><i>ruler · From Imbolc to the hexadecan after it.</i>"] & n325["Pre-Vernal Equinox<br/><i>ruler · From the hexadecan before Vernal Equinox to it.</i>"]
    n297["Yearly<br/><i>sun · The Sun's year.</i>"] --> n124["Quarters<br/><i>calendar-clock · The four turning points of the year: the solstices and equinoxes.</i>"] & n151 & n208 & n233 & n262 & n285["Season<br/><i>leaf · The season of the year.</i>"]
    n124 --> n134 & n152
    n285 --> n135 & n182 & n197 & n256
    class n297 root
    class n5,n6,n13,n26,n27,n28,n45,n49,n68,n74,n76,n77,n79,n80,n84,n90 shared
```

## Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n278["Brightest<br/><i>sparkles · The planet shines at its brightest.</i>"] --> n9["Eastern Brightest<br/><i>sparkles · The planet shines brightest in the evening sky.</i>"] & n87["Western Brightest<br/><i>sparkles · The planet shines brightest in the morning sky.</i>"]
    n277["Brightest<br/><i>sparkles · The planet shines at its brightest.</i>"] --> n10["Eastern Brightest<br/><i>sparkles · The planet shines brightest in the evening sky.</i>"] & n86["Western Brightest<br/><i>sparkles · The planet shines brightest in the morning sky.</i>"]
    n259["Elongation<br/><i>move-horizontal · The planet stands farthest from the Sun.</i>"] --> n11["Eastern Elongation<br/><i>move-horizontal · The planet stands farthest east of the Sun.</i>"] & n88["Western Elongation<br/><i>move-horizontal · The planet stands farthest west of the Sun.</i>"]
    n260["Elongation<br/><i>move-horizontal · The planet stands farthest from the Sun.</i>"] --> n12["Eastern Elongation<br/><i>move-horizontal · The planet stands farthest east of the Sun.</i>"] & n89["Western Elongation<br/><i>move-horizontal · The planet stands farthest west of the Sun.</i>"]
    n299["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] --> n14["Evening Closing<br/><i>fold-horizontal · The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.</i>"] & n55["Morning Closing<br/><i>fold-horizontal · The span from greatest elongation to set, as the planet closes on the Sun.</i>"]
    n300["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] --> n15["Evening Closing<br/><i>fold-horizontal · The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.</i>"] & n56["Morning Closing<br/><i>fold-horizontal · The span from greatest elongation to set, as the planet closes on the Sun.</i>"]
    n301["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] --> n16["Evening Closing<br/><i>fold-horizontal · The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.</i>"]
    n175["Rise and set<br/><i>sun-moon · The planet rises or sets with the Sun's light.</i>"] --> n17["Evening Rise<br/><i>sunrise · The planet rises in the evening.</i>"] & n19["Evening Set<br/><i>sunset · The planet sets in the evening.</i>"] & n58["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n61["Morning Set<br/><i>sunset · The planet sets in the morning.</i>"]
    n173["Rise and set<br/><i>sun-moon · The planet rises or sets with the Sun's light.</i>"] --> n18["Evening Rise<br/><i>sunrise · The planet rises in the evening.</i>"] & n20["Evening Set<br/><i>sunset · The planet sets in the evening.</i>"] & n59["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n60["Morning Set<br/><i>sunset · The planet sets in the morning.</i>"]
    n174["Rise and set<br/><i>sun-moon · The planet rises or sets with the Sun's light.</i>"] --> n21["Evening Set<br/><i>sunset · The planet sets in the evening.</i>"] & n57["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"]
    n227["Visibility<br/><i>eye · The span the planet is seen at one end of the day.</i>"] --> n22["Evening Visibility<br/><i>eye · The span the planet is seen in the evening.</i>"] & n62["Morning Visibility<br/><i>eye · The span the planet is seen in the morning.</i>"]
    n228["Visibility<br/><i>eye · The span the planet is seen at one end of the day.</i>"] --> n23["Evening Visibility<br/><i>eye · The span the planet is seen in the evening.</i>"] & n63["Morning Visibility<br/><i>eye · The span the planet is seen in the morning.</i>"]
    n253["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"] --> n24["Evening Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, as the planet widens from the Sun.</i>"] & n64["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"]
    n254["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"] --> n25["Evening Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, as the planet widens from the Sun.</i>"] & n66["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"]
    n255["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"] --> n65["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"]
    n270["Planetary<br/><i>orbit · The planets' own cycles.</i>"] --> n100["Direction<br/><i>compass · A planet's apparent direction against the stars.</i>"] & n183["Synodic<br/><i>refresh-cw · The phases of Mercury, Venus and Mars in their cycles with the Sun.</i>"]
    n183 --> n113["Mercurian<br/><i>refresh-cw · Mercury's cycle of visibility with the Sun.</i>"] & n187["Venusian<br/><i>refresh-cw · Venus's cycle of visibility with the Sun.</i>"] & n211["Martian<br/><i>refresh-cw · Mars's cycle of visibility with the Sun.</i>"]
    n100 --> n125["Retrograde<br/><i>rotate-ccw · The span a planet moves backward.</i>"] & n169["Prograde<br/><i>rotate-cw · The span a planet moves forward.</i>"] & n224["Station<br/><i>circle-dot · The instant a planet turns from one direction to the other.</i>"]
    n224 --> n126["Retrograde<br/><i>rotate-ccw · The planet turns to move backward.</i>"] & n170["Prograde<br/><i>rotate-cw · The planet turns to move forward.</i>"]
    n187 --> n173 & n228 & n254 & n259 & n278 & n300
    n211 --> n174 & n255 & n295["Opposition<br/><i>refresh-cw · The planet is opposite the Sun and at its nearest.</i>"] & n301
    n113 --> n175 & n227 & n253 & n260 & n277 & n299
    class n270 root
```

## Eclipse

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n133["Solar<br/><i>sun · The Moon covers the Sun.</i>"] --> n44["Hybrid<br/><i>sun</i>"] & n138["Total<br/><i>circle · The Moon covers the whole Sun.</i>"] & n142["Annular<br/><i>sun · The Moon is too far to cover the Sun, leaving a ring.</i>"] & n216["Partial<br/><i>contrast · The Moon covers only part of the Sun.</i>"]
    n157["Lunar<br/><i>moon · The Earth's shadow falls on the Moon.</i>"] --> n72["Penumbral<br/><i>moon</i>"] & n137["Total<br/><i>circle · The whole Moon enters the Earth's shadow.</i>"] & n166["Partial<br/><i>contrast · Only part of the Moon enters the Earth's shadow.</i>"]
    n240["Phase<br/><i>hourglass · Where an eclipse is: beginning, maximum or ending.</i>"] --> n94["Beginning<br/><i>circle-play · The eclipse begins.</i>"] & n159["Maximum<br/><i>maximize · The eclipse is at its greatest.</i>"] & n203["Ending<br/><i>circle-stop · The eclipse ends.</i>"]
    n205["Frame<br/><i>scan · What an eclipse is measured from.</i>"] --> n108["Geocentric<br/><i>globe · From the Earth's center.</i>"] & n185["Topocentric<br/><i>map-pin · From the observer's place.</i>"]
    n303["Eclipse<br/><i>eclipse · Solar and lunar eclipses.</i>"] --> n133 & n157 & n205 & n240
    class n303 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n122["Positive<br/><i>contrast · Fire and air signs: outward.</i>"] --> n92["Aries<br/><i>stars · The sign of the Ram, a cardinal fire sign.</i>"] & n206["Gemini<br/><i>stars · The sign of the Twins, a mutable air sign.</i>"] & n263["Leo<br/><i>stars · The sign of the Lion, a fixed fire sign.</i>"] & n293["Libra<br/><i>stars · The sign of the Scales, a cardinal air sign.</i>"] & n312["Sagittarius<br/><i>stars · The sign of the Archer, a mutable fire sign.</i>"] & n317["Aquarius<br/><i>stars · The sign of the Water Bearer, a fixed air sign.</i>"]
    n97["Cardinal<br/><i>repeat · Signs that start a season: Aries, Cancer, Libra, Capricorn.</i>"] --> n92 & n229["Cancer<br/><i>stars · The sign of the Crab, a cardinal water sign.</i>"] & n293 & n314["Capricorn<br/><i>stars · The sign of the Sea-Goat, a cardinal earth sign.</i>"]
    n103["Fire<br/><i>flame · Aries, Leo and Sagittarius.</i>"] --> n92 & n263 & n312
    n191["Zodiac<br/><i>stars · The twelve signs of the zodiac, in order.</i>"] --> n92 & n184["Taurus<br/><i>stars · The sign of the Bull, a fixed earth sign.</i>"] & n206 & n229 & n263 & n288["Virgo<br/><i>stars · The sign of the Maiden, a mutable earth sign.</i>"] & n293 & n307["Scorpio<br/><i>stars · The sign of the Scorpion, a fixed water sign.</i>"] & n312 & n314 & n317 & n320["Pisces<br/><i>stars · The sign of the Fish, a mutable water sign.</i>"]
    n237["Modality<br/><i>repeat · The modality of a sign: cardinal, fixed or mutable.</i>"] --> n97 & n154["Fixed<br/><i>repeat · Signs in the middle of a season: Taurus, Leo, Scorpio, Aquarius.</i>"] & n212["Mutable<br/><i>repeat · Signs that end a season: Gemini, Virgo, Sagittarius, Pisces.</i>"]
    n280["Dignity<br/><i>crown · How strongly a planet sits in its sign.</i>"] --> n101["Domicile<br/><i>house · The planet sits in its home sign: strong.</i>"] & n153["Exaltation<br/><i>trending-up · The planet sits in the sign where it is honored.</i>"] & n200["Detriment<br/><i>trending-down · The planet sits opposite its home sign: weak.</i>"] & n231["Fall<br/><i>arrow-down · The planet sits opposite its exaltation: lowered.</i>"] & n268["Peregrine<br/><i>compass · The planet holds no dignity or debility in the sign.</i>"]
    n202["Element<br/><i>flame · The element of a sign: fire, earth, air or water.</i>"] --> n103 & n150["Earth<br/><i>mountain · Taurus, Virgo and Capricorn.</i>"] & n194["Air<br/><i>wind · Gemini, Libra and Aquarius.</i>"] & n250["Water<br/><i>droplets · Cancer, Scorpio and Pisces.</i>"]
    n148["Decan<br/><i>layers · The ten-degree third of a sign a body is in.</i>"] --> n104["First Decan<br/><i>layers · The first ten degrees of a sign.</i>"] & n176["Second Decan<br/><i>layers · The middle ten degrees of a sign.</i>"] & n225["Third Decan<br/><i>layers · The last ten degrees of a sign.</i>"]
    n207["Half<br/><i>split · Which half of a sign, before or after its peak at 15°, a body is in.</i>"] --> n105["First Half<br/><i>split · The first fifteen degrees of a sign.</i>"] & n177["Second Half<br/><i>split · The last fifteen degrees of a sign.</i>"]
    n139["Transit<br/><i>route · A body moving through a sign, a decan, or a half, as an instant or a span.</i>"] --> n107["Full<br/><i>log-in · A body entering a whole sign or staying in it.</i>"] & n148 & n207
    n271["Polarity<br/><i>contrast · The polarity of a sign: positive or negative.</i>"] --> n122 & n163["Negative<br/><i>contrast · Earth and water signs: receptive.</i>"]
    n130["Sign<br/><i>star · The signs and what they imply.</i>"] --> n139 & n191 & n202 & n237 & n271 & n280
    n150 --> n184 & n288 & n314
    n163 --> n184 & n229 & n288 & n307 & n314 & n320
    n154 --> n184 & n263 & n307 & n317
    n194 --> n206 & n293 & n317
    n212 --> n206 & n288 & n312 & n320
    n250 --> n229 & n307 & n320
    class n130 root
    class n92,n184,n206,n229,n263,n288,n293,n307,n312,n314,n317,n320 shared
```

## Daily

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n226["Twilight<br/><i>cloud-sun · The stages between day and night.</i>"] --> n93["Astronomical Dawn<br/><i>sunrise · The Sun is 18° below the horizon, rising: the sky begins to lighten.</i>"] & n162["Nautical Dawn<br/><i>sunrise · The Sun is 12° below the horizon, rising: the horizon shows at sea.</i>"] & n198["Civil Dawn<br/><i>sunrise · The Sun is 6° below the horizon, rising: light enough to see outdoors.</i>"] & n230["Civil Dusk<br/><i>sunset · The Sun is 6° below the horizon, setting: lights are needed outdoors.</i>"] & n266["Nautical Dusk<br/><i>sunset · The Sun is 12° below the horizon, setting: the sea horizon fades.</i>"] & n276["Astronomical Dusk<br/><i>sunset · The Sun is 18° below the horizon, setting: the sky is fully dark.</i>"] & n290["Astronomical Twilight<br/><i>cloud-sun · The span between 18° and 12° below the horizon.</i>"] & n304["Nautical Twilight<br/><i>cloud-sun · The span between 12° and 6° below the horizon.</i>"]
    n132["Solar<br/><i>sun · The Sun's day: rise, zenith, set and nadir.</i>"] --> n127["Rise<br/><i>sunrise · The Sun crosses the horizon upward.</i>"] & n189["Zenith<br/><i>arrow-up-to-line · The Sun's highest point.</i>"] & n221["Set<br/><i>sunset · The Sun crosses the horizon downward.</i>"] & n238["Nadir<br/><i>arrow-down-to-line · The Sun's lowest point.</i>"] & n258["Daylight<br/><i>sun · The Sun is above the horizon.</i>"] & n283["Night<br/><i>moon · The Sun is more than 18° below the horizon.</i>"]
    n156["Lunar<br/><i>moon · The Moon's day: rise, zenith, set and nadir.</i>"] --> n128["Rise<br/><i>sunrise · The Moon crosses the horizon upward.</i>"] & n190["Zenith<br/><i>arrow-up-to-line · The Moon's highest point.</i>"] & n220["Set<br/><i>sunset · The Moon crosses the horizon downward.</i>"] & n239["Nadir<br/><i>arrow-down-to-line · The Moon's lowest point.</i>"] & n265["Moon Up<br/><i>moon · The Moon is above the horizon, from moonrise to moonset.</i>"] & n282["Moon Down<br/><i>moon · The Moon is below the horizon, from moonset to moonrise.</i>"]
    n279["Daily<br/><i>clock · Events that repeat every day.</i>"] --> n132 & n156 & n226
    class n279 root
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n318["Polarity<br/><i>scale · Whether tradition counts a planet as fortunate or difficult.</i>"] --> n95["Benefic<br/><i>smile · The bodies tradition counts as fortunate: Venus and Jupiter.</i>"] & n158["Malefic<br/><i>frown · The bodies tradition counts as difficult: Mars and Saturn.</i>"]
    n196["Asteroid<br/><i>mountain · Asteroids and Chiron.</i>"] --> n98["Ceres<br/><i>mountain · The asteroid of nurture and harvest.</i>"] & n165["Pallas<br/><i>mountain · The asteroid of strategy and wisdom.</i>"] & n209["Juno<br/><i>mountain · The asteroid of partnership and commitment.</i>"] & n249["Vesta<br/><i>mountain · The asteroid of devotion and focus.</i>"] & n257["Chiron<br/><i>mountain · The wounded healer, between Saturn and Uranus.</i>"]
    n241["Point<br/><i>map-pin · Calculated points: Lilith, the lunar nodes and apsides.</i>"] --> n110["Lilith<br/><i>map-pin · The Moon's far point, the black moon.</i>"] & n164["North Lunar Node<br/><i>map-pin · Where the Moon crosses the ecliptic heading north.</i>"] & n236["Lunar Apogee<br/><i>map-pin · The point where the Moon is farthest from the Earth.</i>"]
    n146["Body<br/><i>globe · The bodies an event involves, grouped by class.</i>"] --> n111["Luminary<br/><i>sun-moon · The Sun and the Moon.</i>"] & n167["Planet<br/><i>earth · The planets, by how far they reach and by tradition's fortune.</i>"] & n196 & n241
    n120["Personal<br/><i>user · Mercury, Venus and Mars.</i>"] --> n114["Mercury<br/><i>user · The planet of mind and messages.</i>"] & n186["Venus<br/><i>user · The planet of love and value.</i>"] & n210["Mars<br/><i>user · The planet of drive and conflict.</i>"]
    n167 --> n114 & n186 & n210 & n234["Jupiter<br/><i>users · The planet of growth and good fortune.</i>"] & n274["Saturn<br/><i>users · The planet of structure and limits.</i>"] & n287["Uranus<br/><i>telescope · The planet of change and surprise.</i>"] & n294["Neptune<br/><i>telescope · The planet of dreams and dissolution.</i>"] & n305["Pluto<br/><i>telescope · The dwarf planet of transformation.</i>"] & n310["Inner<br/><i>orbit · The inner planets: the personal and social ones, Mercury to Saturn.</i>"] & n315["Outer<br/><i>telescope · Uranus, Neptune and Pluto.</i>"] & n318
    n310 --> n120 & n180["Social<br/><i>users · Jupiter and Saturn.</i>"]
    n111 --> n136["Sun<br/><i>sun · The star at the center, ruling identity and vitality.</i>"] & n161["Moon<br/><i>moon · The Earth's satellite, ruling mood and rhythm.</i>"]
    n95 --> n186 & n234
    n158 --> n210 & n274
    n180 --> n234 & n274
    n315 --> n287 & n294 & n305
    class n146 root
    class n114,n186,n210,n234,n274,n287,n294,n305 shared
```

## Temporality, Lunar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb7["Temporality"]
        direction LR
        n117["Perfective<br/><i>zap · An instant in time.</i>"] --> n96["Boundary<br/><i>ban · A moment a span starts or ends on, or a station. Stored, but left out of the built-in views.</i>"]
        n171["Progressive<br/><i>hourglass · Progressing over a duration of time; its tags say how long, by the largest unit it reaches.</i>"] --> n115["Minutes<br/><i>timer · A minute to under an hour.</i>"] & n155["Hours<br/><i>clock · An hour to under a day.</i>"] & n199["Days<br/><i>sun · A day to under a week.</i>"] & n252["Weeks<br/><i>calendar-days · A week to under thirty days.</i>"] & n264["Months<br/><i>calendar-range · Thirty days to under ninety-one.</i>"] & n298["Years<br/><i>calendar · A year of 365 days to under ten years.</i>"] & n302["Decades<br/><i>history · Ten years to under a hundred.</i>"] & n309["Centuries<br/><i>landmark · A hundred years or more.</i>"]
        n313["Temporality<br/><i>timer · Whether an event is an instant or progresses over time.</i>"] --> n117 & n171
    end
    subgraph nb8["Lunar"]
        direction LR
        n121["Phase<br/><i>moon-star · The Moon's phases through the month.</i>"] --> n116["New<br/><i>circle-dot · The Moon is between the Earth and the Sun, dark.</i>"] & n188["Waxing Crescent<br/><i>moon-star · A thin crescent, growing from new.</i>"] & n204["First Quarter<br/><i>contrast · Half the Moon is lit, waxing.</i>"] & n251["Waxing Gibbous<br/><i>moon-star · More than half lit, growing to full.</i>"] & n261["Full<br/><i>circle · The whole face of the Moon is lit.</i>"] & n289["Waning Gibbous<br/><i>moon-star · More than half lit, shrinking from full.</i>"] & n292["Last Quarter<br/><i>moon-star · Half the Moon is lit, waning.</i>"] & n308["Waning Crescent<br/><i>moon-star · A thin crescent, shrinking to new.</i>"]
        n145["Apsides<br/><i>orbit · The Moon's nearest and farthest points from the Earth.</i>"] --> n118["Perigee<br/><i>arrow-down · The Moon is nearest the Earth.</i>"] & n144["Apogee<br/><i>arrow-up · The Moon is farthest from the Earth.</i>"] & n193["Advancing<br/><i>arrow-right · The Moon is drawing nearer the Earth.</i>"] & n245["Retreating<br/><i>arrow-left · The Moon is drawing farther from the Earth.</i>"]
        n235["Lunar<br/><i>moon · The Moon's month and orbit.</i>"] --> n121 & n145
    end
    nb7 ~~~ nb8
    class n313,n235 root
```
