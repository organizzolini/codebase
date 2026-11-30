[Aspect](#aspect) · [Yearly](#yearly) · [Planetary](#planetary) · [Sign](#sign) · [Daily](#daily-eclipse) · [Eclipse](#daily-eclipse) · [Body](#body) · [Temporality](#temporality-lunar) · [Lunar](#temporality-lunar)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n272["Stellium<br/><i>sparkles · Bodies bunched together, counted by how many.</i>"] --> n0["3 Body<br/><i>sparkles · 3 bodies bunched together in one place.</i>"] & n1["4 Body<br/><i>sparkles · 4 bodies bunched together in one place.</i>"] & n2["5 Body<br/><i>sparkles · 5 bodies bunched together in one place.</i>"] & n3["6 Body<br/><i>sparkles · 6 bodies bunched together in one place.</i>"] & n4["7 Body<br/><i>sparkles · 7 bodies bunched together in one place.</i>"]
    n276["Focal Body<br/><i>crosshair · The body a compound pattern points at.</i>"] --> n10["Ceres Focal<br/><i>crosshair · The pattern points at Ceres.</i>"] & n11["Chiron Focal<br/><i>crosshair · The pattern points at Chiron.</i>"] & n53["Juno Focal<br/><i>crosshair · The pattern points at Juno.</i>"] & n54["Jupiter Focal<br/><i>crosshair · The pattern points at Jupiter.</i>"] & n57["Lilith Focal<br/><i>crosshair · The pattern points at Lilith.</i>"] & n58["Lunar Apogee Focal<br/><i>crosshair · The pattern points at Lunar Apogee.</i>"] & n59["Mars Focal<br/><i>crosshair · The pattern points at Mars.</i>"] & n60["Mercury Focal<br/><i>crosshair · The pattern points at Mercury.</i>"] & n61["Moon Focal<br/><i>crosshair · The pattern points at Moon.</i>"] & n73["Neptune Focal<br/><i>crosshair · The pattern points at Neptune.</i>"] & n75["North Lunar Node Focal<br/><i>crosshair · The pattern points at North Lunar Node.</i>"] & n77["Pallas Focal<br/><i>crosshair · The pattern points at Pallas.</i>"] & n78["Pluto Focal<br/><i>crosshair · The pattern points at Pluto.</i>"] & n83["Saturn Focal<br/><i>crosshair · The pattern points at Saturn.</i>"] & n86["Sun Focal<br/><i>crosshair · The pattern points at Sun.</i>"] & n90["Uranus Focal<br/><i>crosshair · The pattern points at Uranus.</i>"] & n91["Venus Focal<br/><i>crosshair · The pattern points at Venus.</i>"] & n93["Vesta Focal<br/><i>crosshair · The pattern points at Vesta.</i>"]
    n45["Harmonic 4<br/><i>audio-waveform · The aspects of the 4th harmonic: the square, a circle in quarters.</i>"] --> n37["Grand Cross<br/><i>square · Four bodies in squares and oppositions: a tense cross.</i>"] & n87["T Square<br/><i>triangle · Two bodies in opposition, both square a third.</i>"] & n227["Square<br/><i>star · Bodies 90° apart: friction that pushes toward action.</i>"]
    n119["Hard<br/><i>zap · Tense aspects, such as squares.</i>"] --> n37 & n87 & n183["Semisquare<br/><i>sparkle · Bodies 45° apart: a small irritation.</i>"] & n223["Sesquiquadrate<br/><i>sparkle · Bodies 135° apart: agitation that demands release.</i>"] & n227 & n264["Opposite<br/><i>star · Bodies 180° apart: two sides pulling against each other.</i>"]
    n180["Quadruple<br/><i>square · Patterns of four bodies.</i>"] --> n37 & n55["Kite<br/><i>square · A grand trine with a fourth body opposite one of its points.</i>"]
    n150["Triple<br/><i>triangle · Patterns of three bodies.</i>"] --> n38["Grand Trine<br/><i>triangle · Three bodies 120° apart: a closed triangle of ease.</i>"] & n87 & n104["Yod<br/><i>triangle · Two bodies in sextile, both quincunx a third.</i>"]
    n186["Soft<br/><i>waves · Easy aspects, such as trines.</i>"] --> n38 & n51["Hexagram<br/><i>hexagon · Six bodies in two interlocking grand trines, the Star of David.</i>"] & n55 & n139["Semisextile<br/><i>sparkle · Bodies 30° apart: a mild, easily missed link.</i>"] & n158["Decile<br/><i>gem · Bodies 36° apart: a faint, creative link.</i>"] & n184["Sextile<br/><i>star · Bodies 60° apart: an easy opening to cooperate.</i>"] & n220["Novile<br/><i>gem · Bodies 40° apart: a subtle link of completion.</i>"] & n250["Trine<br/><i>star · Bodies 120° apart: a harmonious flow.</i>"] & n270["Quintile<br/><i>gem · Bodies 72° apart: a creative, talent-making link.</i>"] & n282["Tredecile<br/><i>gem · Bodies 108° apart: a gentle, talented link.</i>"] & n287["Biquintile<br/><i>gem · Bodies 144° apart: a creative, gifted link.</i>"]
    n44["Harmonic 3<br/><i>audio-waveform · The aspects of the 3rd harmonic: the trine, a circle in thirds.</i>"] --> n38 & n250
    n234["Harmonic<br/><i>audio-waveform · The harmonic of an aspect: 1 for a conjunction, 2 an opposition, 3 a trine, 4 a square, and so on.</i>"] --> n39["Harmonic 1<br/><i>audio-waveform · The aspects of the 1st harmonic: the conjunction, a circle undivided.</i>"] & n40["Harmonic 10<br/><i>audio-waveform · The aspects of the 10th harmonic: the decile and tredecile, a circle in tenths.</i>"] & n41["Harmonic 11<br/><i>audio-waveform · The aspects of the 11th harmonic: the undecile, a circle in elevenths.</i>"] & n42["Harmonic 12<br/><i>audio-waveform · The aspects of the 12th harmonic: the semisextile and quincunx, a circle in twelfths.</i>"] & n43["Harmonic 2<br/><i>audio-waveform · The aspects of the 2nd harmonic: the opposition, a circle in halves.</i>"] & n44 & n45 & n46["Harmonic 5<br/><i>audio-waveform · The aspects of the 5th harmonic: the quintile family, a circle in fifths.</i>"] & n47["Harmonic 6<br/><i>audio-waveform · The aspects of the 6th harmonic: the sextile, a circle in sixths.</i>"] & n48["Harmonic 7<br/><i>audio-waveform · The aspects of the 7th harmonic: the septile family, a circle in sevenths.</i>"] & n49["Harmonic 8<br/><i>audio-waveform · The aspects of the 8th harmonic: the semisquare and sesquiquadrate, a circle in eighths.</i>"] & n50["Harmonic 9<br/><i>audio-waveform · The aspects of the 9th harmonic: the novile, a circle in ninths.</i>"]
    n47 --> n51 & n55 & n184
    n249["Sextuple<br/><i>hexagon · Patterns of six bodies.</i>"] --> n51
    n42 --> n104 & n139 & n245["Quincunx<br/><i>sparkle · Bodies 150° apart: awkward, needing adjustment.</i>"]
    n219["Neutral<br/><i>circle · Aspects that are neither.</i>"] --> n104 & n110["Conjunct<br/><i>star · Bodies at the same longitude, 0°: their energies merge.</i>"] & n151["Undecile<br/><i>gem · Bodies about 32.7° apart: a faint, unusual link.</i>"] & n245 & n248["Septile<br/><i>gem · Bodies about 51.4° apart: a fated, elusive link.</i>"] & n272
    n122["Major<br/><i>star · The five classical aspects.</i>"] --> n110 & n184 & n227 & n250 & n264
    n39 --> n110 & n272
    n266["Phase<br/><i>hourglass · Whether an aspect is the moment it is exact.</i>"] --> n114["Exact<br/><i>circle-dot · The moment the aspect is exact.</i>"]
    n218["Nature<br/><i>scale · Whether an aspect is hard, soft or neutral.</i>"] --> n119 & n186 & n219
    n141["Simple<br/><i>triangle · Aspects between two bodies.</i>"] --> n122 & n169["Minor<br/><i>sparkle · Aspects of the second rank.</i>"] & n226["Specialty<br/><i>gem · Rare aspects of higher harmonics.</i>"]
    n169 --> n139 & n183 & n223 & n245
    n201["Aspect<br/><i>shapes · Angles between bodies, and the patterns they form.</i>"] --> n141 & n157["Compound<br/><i>hexagon · Patterns of three or more bodies linked by aspects.</i>"] & n218 & n234 & n266
    n157 --> n150 & n180 & n249 & n272 & n276
    n41 --> n151
    n226 --> n151 & n158 & n220 & n248 & n270 & n282 & n287
    n40 --> n158 & n282
    n49 --> n183 & n223
    n50 --> n220
    n48 --> n248
    n43 --> n264
    n46 --> n270 & n287
    class n201 root
    class n37,n38,n51,n55,n87,n104,n110,n139,n151,n158,n183,n184,n220,n223,n227,n245,n248,n250,n264,n270,n272,n282,n287 shared
```

## Yearly

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n161["Equinox<br/><i>equal · Day and night are of equal length.</i>"] --> n5["Autumnal Equinox<br/><i>equal · Day and night are equal, as the year turns toward winter.</i>"] & n92["Vernal Equinox<br/><i>equal · Day and night are equal, as the year turns toward summer.</i>"]
    n203["Autumn<br/><i>leaf · The season from the autumn equinox to the winter solstice.</i>"] --> n5 & n21["Eleventh Hexadecan<br/><i>grid-2x2 · The point 11/16 of the way round the year.</i>"] & n74["Ninth Hexadecan<br/><i>grid-2x2 · The point 9/16 of the way round the year.</i>"] & n82["Samhain<br/><i>calendar-check · Midway from the autumn equinox to the winter solstice.</i>"]
    n160["Eighths<br/><i>calendar-check · The four days midway between a solstice and an equinox.</i>"] --> n6["Beltane<br/><i>calendar-check · Midway from the spring equinox to the summer solstice.</i>"] & n52["Imbolc<br/><i>calendar-check · Midway from the winter solstice to the spring equinox.</i>"] & n56["Lammas<br/><i>calendar-check · Midway from the summer solstice to the autumn equinox.</i>"] & n82
    n145["Spring<br/><i>sprout · The season from the spring equinox to the summer solstice.</i>"] --> n6 & n36["First Hexadecan<br/><i>grid-2x2 · The point 1/16 of the way round the year.</i>"] & n88["Third Hexadecan<br/><i>grid-2x2 · The point 3/16 of the way round the year.</i>"] & n92
    n212["Hexadecan<br/><i>grid-2x2 · The sixteen divisions of the year.</i>"] --> n21 & n34["Fifteenth Hexadecan<br/><i>grid-2x2 · The point 15/16 of the way round the year.</i>"] & n35["Fifth Hexadecan<br/><i>grid-2x2 · The point 5/16 of the way round the year.</i>"] & n36 & n74 & n84["Seventh Hexadecan<br/><i>grid-2x2 · The point 7/16 of the way round the year.</i>"] & n88 & n89["Thirteenth Hexadecan<br/><i>grid-2x2 · The point 13/16 of the way round the year.</i>"]
    n255["Winter<br/><i>snowflake · The season from the winter solstice to the spring equinox.</i>"] --> n34 & n52 & n89 & n103["Winter Solstice<br/><i>sun-medium · The shortest day of the year.</i>"]
    n187["Summer<br/><i>sun · The season from the summer solstice to the autumn equinox.</i>"] --> n35 & n56 & n84 & n85["Summer Solstice<br/><i>sun-medium · The longest day of the year.</i>"]
    n144["Solstice<br/><i>sun-medium · The longest and shortest days.</i>"] --> n85 & n103
    n259["Helios<br/><i>sun-dim · The Earth's distance from the Sun: its nearest and farthest points, and the spans between.</i>"] --> n130["Perihelion<br/><i>arrow-down-left · The Earth is nearest the Sun.</i>"] & n153["Aphelion<br/><i>arrow-up-right · The Earth is farthest from the Sun.</i>"] & n198["Advancing<br/><i>arrow-right · The Sun's days are growing longer.</i>"] & n246["Retreating<br/><i>arrow-left · The Sun's days are growing shorter.</i>"]
    n235["Interval<br/><i>ruler · The sixteen spans between the year's points, each after a named point or before the next.</i>"] --> n134["Post-Vernal Equinox<br/><i>ruler · From Vernal Equinox to the hexadecan after it.</i>"] & n177["Pre-Beltane<br/><i>ruler · From the hexadecan before Beltane to it.</i>"] & n222["Post-Beltane<br/><i>ruler · From Beltane to the hexadecan after it.</i>"] & n244["Pre-Summer Solstice<br/><i>ruler · From the hexadecan before Summer Solstice to it.</i>"] & n269["Post-Summer Solstice<br/><i>ruler · From Summer Solstice to the hexadecan after it.</i>"] & n279["Pre-Lammas<br/><i>ruler · From the hexadecan before Lammas to it.</i>"] & n291["Post-Lammas<br/><i>ruler · From Lammas to the hexadecan after it.</i>"] & n298["Pre-Autumnal Equinox<br/><i>ruler · From the hexadecan before Autumnal Equinox to it.</i>"] & n303["Post-Autumnal Equinox<br/><i>ruler · From Autumnal Equinox to the hexadecan after it.</i>"] & n308["Pre-Samhain<br/><i>ruler · From the hexadecan before Samhain to it.</i>"] & n311["Post-Samhain<br/><i>ruler · From Samhain to the hexadecan after it.</i>"] & n314["Pre-Winter Solstice<br/><i>ruler · From the hexadecan before Winter Solstice to it.</i>"] & n315["Post-Winter Solstice<br/><i>ruler · From Winter Solstice to the hexadecan after it.</i>"] & n316["Pre-Imbolc<br/><i>ruler · From the hexadecan before Imbolc to it.</i>"] & n317["Post-Imbolc<br/><i>ruler · From Imbolc to the hexadecan after it.</i>"] & n318["Pre-Vernal Equinox<br/><i>ruler · From the hexadecan before Vernal Equinox to it.</i>"]
    n292["Yearly<br/><i>sun · The Sun's year.</i>"] --> n135["Quarters<br/><i>calendar-clock · The four turning points of the year: the solstices and equinoxes.</i>"] & n160 & n212 & n235 & n259 & n281["Season<br/><i>leaf · The season of the year.</i>"]
    n135 --> n144 & n161
    n281 --> n145 & n187 & n203 & n255
    class n292 root
    class n5,n6,n21,n34,n35,n36,n52,n56,n74,n82,n84,n85,n88,n89,n92,n103 shared
```

## Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n125["Mercury<br/><i>milestone · Mercury's stages in its cycle with the Sun.</i>"] --> n7["Brightest<br/><i>milestone · The planet shines at its brightest.</i>"] & n12["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] & n16["Conjunction<br/><i>milestone · The planet lines up with the Sun.</i>"] & n22["Elongation<br/><i>milestone · The planet stands farthest from the Sun.</i>"] & n80["Rise and set<br/><i>milestone · The planet rises or sets with the Sun's light.</i>"] & n94["Visibility<br/><i>milestone · The span the planet is seen at one end of the day.</i>"] & n101["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"]
    n192["Venus<br/><i>milestone · Venus's stages in its cycle with the Sun.</i>"] --> n8["Brightest<br/><i>milestone · The planet shines at its brightest.</i>"] & n13["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] & n17["Conjunction<br/><i>milestone · The planet lines up with the Sun.</i>"] & n23["Elongation<br/><i>milestone · The planet stands farthest from the Sun.</i>"] & n81["Rise and set<br/><i>milestone · The planet rises or sets with the Sun's light.</i>"] & n95["Visibility<br/><i>milestone · The span the planet is seen at one end of the day.</i>"] & n102["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"]
    n215["Mars<br/><i>milestone · Mars's stages in its cycle with the Sun.</i>"] --> n9["Brightest<br/><i>milestone · The planet shines at its brightest.</i>"] & n14["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] & n15["Conjunction<br/><i>milestone · The planet lines up with the Sun.</i>"] & n76["Opposition<br/><i>milestone · The planet is opposite the Sun.</i>"] & n79["Rise and set<br/><i>milestone · The planet rises or sets with the Sun's light.</i>"] & n96["Visibility<br/><i>milestone · The span the planet is seen at one end of the day.</i>"] & n100["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"]
    n193["Venusian<br/><i>refresh-cw · Venus's cycle of visibility with the Sun.</i>"] --> n18["Eastern Brightest<br/><i>refresh-cw · The planet shines brightest in the evening sky.</i>"] & n20["Eastern Elongation<br/><i>refresh-cw · The planet stands farthest east of the Sun.</i>"] & n25["Evening Closing<br/><i>fold-horizontal · The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.</i>"] & n27["Evening Rise<br/><i>sunrise · The planet rises in the evening.</i>"] & n29["Evening Set<br/><i>sunset · The planet sets in the evening.</i>"] & n31["Evening Visibility<br/><i>refresh-cw · The span the planet is seen in the evening.</i>"] & n33["Evening Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, as the planet widens from the Sun.</i>"] & n63["Morning Closing<br/><i>fold-horizontal · The span from greatest elongation to set, as the planet closes on the Sun.</i>"] & n66["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n69["Morning Visibility<br/><i>refresh-cw · The span the planet is seen in the morning.</i>"] & n72["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"] & n97["Western Brightest<br/><i>refresh-cw · The planet shines brightest in the morning sky.</i>"]
    n123["Mercurian<br/><i>refresh-cw · Mercury's cycle of visibility with the Sun.</i>"] --> n19["Eastern Elongation<br/><i>refresh-cw · The planet stands farthest east of the Sun.</i>"] & n24["Evening Closing<br/><i>fold-horizontal · The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.</i>"] & n26["Evening Rise<br/><i>sunrise · The planet rises in the evening.</i>"] & n28["Evening Set<br/><i>sunset · The planet sets in the evening.</i>"] & n30["Evening Visibility<br/><i>refresh-cw · The span the planet is seen in the evening.</i>"] & n32["Evening Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, as the planet widens from the Sun.</i>"] & n62["Morning Closing<br/><i>fold-horizontal · The span from greatest elongation to set, as the planet closes on the Sun.</i>"] & n65["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n67["Morning Set<br/><i>sunset · The planet sets in the morning.</i>"] & n68["Morning Visibility<br/><i>refresh-cw · The span the planet is seen in the morning.</i>"] & n70["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"] & n98["Western Brightest<br/><i>refresh-cw · The planet shines brightest in the morning sky.</i>"] & n99["Western Elongation<br/><i>refresh-cw · The planet stands farthest west of the Sun.</i>"]
    n216["Martian<br/><i>refresh-cw · Mars's cycle of visibility with the Sun.</i>"] --> n64["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n71["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"]
    n267["Planetary<br/><i>orbit · The planets' own cycles.</i>"] --> n112["Direction<br/><i>compass · A planet's apparent direction against the stars.</i>"] & n188["Synodic<br/><i>refresh-cw · The phases of Mercury, Venus and Mars in their cycles with the Sun.</i>"] & n228["Synodic Stage<br/><i>milestone · A planet's stage in its cycle with the Sun.</i>"]
    n188 --> n123 & n193 & n216
    n228 --> n125 & n192 & n215
    n112 --> n136["Retrograde<br/><i>rotate-ccw · The span a planet moves backward.</i>"] & n178["Prograde<br/><i>rotate-cw · The span a planet moves forward.</i>"]
    class n267 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n133["Positive<br/><i>contrast · Fire and air signs: outward.</i>"] --> n105["Aries<br/><i>stars · The sign of the Ram, a cardinal fire sign.</i>"] & n211["Gemini<br/><i>stars · The sign of the Twins, a mutable air sign.</i>"] & n260["Leo<br/><i>stars · The sign of the Lion, a fixed fire sign.</i>"] & n289["Libra<br/><i>stars · The sign of the Scales, a cardinal air sign.</i>"] & n304["Sagittarius<br/><i>stars · The sign of the Archer, a mutable fire sign.</i>"] & n309["Aquarius<br/><i>stars · The sign of the Water Bearer, a fixed air sign.</i>"]
    n108["Cardinal<br/><i>repeat · Signs that start a season: Aries, Cancer, Libra, Capricorn.</i>"] --> n105 & n231["Cancer<br/><i>stars · The sign of the Crab, a cardinal water sign.</i>"] & n289 & n306["Capricorn<br/><i>stars · The sign of the Sea-Goat, a cardinal earth sign.</i>"]
    n115["Fire<br/><i>flame · Aries, Leo and Sagittarius.</i>"] --> n105 & n260 & n304
    n197["Zodiac<br/><i>stars · The twelve signs of the zodiac, in order.</i>"] --> n105 & n189["Taurus<br/><i>stars · The sign of the Bull, a fixed earth sign.</i>"] & n211 & n231 & n260 & n284["Virgo<br/><i>stars · The sign of the Maiden, a mutable earth sign.</i>"] & n289 & n299["Scorpio<br/><i>stars · The sign of the Scorpion, a fixed water sign.</i>"] & n304 & n306 & n309 & n313["Pisces<br/><i>stars · The sign of the Fish, a mutable water sign.</i>"]
    n239["Modality<br/><i>repeat · The modality of a sign: cardinal, fixed or mutable.</i>"] --> n108 & n163["Fixed<br/><i>repeat · Signs in the middle of a season: Taurus, Leo, Scorpio, Aquarius.</i>"] & n217["Mutable<br/><i>repeat · Signs that end a season: Gemini, Virgo, Sagittarius, Pisces.</i>"]
    n149["Transit<br/><i>log-in · A body moving through a sign, a decan, or a half, as an instant or a span.</i>"] --> n111["Decan<br/><i>layers · The ten-degree third of a sign a body is in.</i>"] & n164["Half<br/><i>split · Which half of a sign, before or after its peak at 15°, a body is in.</i>"]
    n275["Dignity<br/><i>crown · How strongly a planet sits in its sign.</i>"] --> n113["Domicile<br/><i>house · The planet sits in its home sign: strong.</i>"] & n162["Exaltation<br/><i>trending-up · The planet sits in the sign where it is honored.</i>"] & n206["Detriment<br/><i>trending-down · The planet sits opposite its home sign: weak.</i>"] & n233["Fall<br/><i>arrow-down · The planet sits opposite its exaltation: lowered.</i>"] & n265["Peregrine<br/><i>compass · The planet holds no dignity or debility in the sign.</i>"]
    n207["Element<br/><i>flame · The element of a sign: fire, earth, air or water.</i>"] --> n115 & n159["Earth<br/><i>mountain · Taurus, Virgo and Capricorn.</i>"] & n200["Air<br/><i>wind · Gemini, Libra and Aquarius.</i>"] & n252["Water<br/><i>droplets · Cancer, Scorpio and Pisces.</i>"]
    n111 --> n116["First Decan<br/><i>layers · The first ten degrees of a sign.</i>"] & n181["Second Decan<br/><i>layers · The middle ten degrees of a sign.</i>"] & n229["Third Decan<br/><i>layers · The last ten degrees of a sign.</i>"]
    n164 --> n117["First Half<br/><i>split · The first fifteen degrees of a sign.</i>"] & n182["Second Half<br/><i>split · The last fifteen degrees of a sign.</i>"]
    n268["Polarity<br/><i>contrast · The polarity of a sign: positive or negative.</i>"] --> n133 & n172["Negative<br/><i>contrast · Earth and water signs: receptive.</i>"]
    n140["Sign<br/><i>star · The signs and what they imply.</i>"] --> n149 & n197 & n207 & n239 & n268 & n275
    n159 --> n189 & n284 & n306
    n172 --> n189 & n231 & n284 & n299 & n306 & n313
    n163 --> n189 & n260 & n299 & n309
    n200 --> n211 & n289 & n309
    n217 --> n211 & n284 & n304 & n313
    n252 --> n231 & n299 & n313
    class n140 root
    class n105,n189,n211,n231,n260,n284,n289,n299,n304,n306,n309,n313 shared
```

## Daily, Eclipse

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb4["Daily"]
        direction LR
        n230["Twilight<br/><i>cloud-sun · The stages between day and night.</i>"] --> n106["Astronomical Dawn<br/><i>sunrise · The Sun is 18° below the horizon, rising: the sky begins to lighten.</i>"] & n171["Nautical Dawn<br/><i>sunrise · The Sun is 12° below the horizon, rising: the horizon shows at sea.</i>"] & n204["Civil Dawn<br/><i>sunrise · The Sun is 6° below the horizon, rising: light enough to see outdoors.</i>"] & n232["Civil Dusk<br/><i>sunset · The Sun is 6° below the horizon, setting: lights are needed outdoors.</i>"] & n263["Nautical Dusk<br/><i>sunset · The Sun is 12° below the horizon, setting: the sea horizon fades.</i>"] & n273["Astronomical Dusk<br/><i>sunset · The Sun is 18° below the horizon, setting: the sky is fully dark.</i>"] & n286["Astronomical Twilight<br/><i>cloud-sun · The span between 18° and 12° below the horizon.</i>"] & n296["Nautical Twilight<br/><i>cloud-sun · The span between 12° and 6° below the horizon.</i>"]
        n142["Solar<br/><i>sun · The Sun's day: rise, zenith, set and nadir.</i>"] --> n137["Rise<br/><i>sunrise · The Sun crosses the horizon upward.</i>"] & n195["Zenith<br/><i>arrow-up-to-line · The Sun's highest point.</i>"] & n225["Set<br/><i>sunset · The Sun crosses the horizon downward.</i>"] & n240["Nadir<br/><i>arrow-down-to-line · The Sun's lowest point.</i>"] & n257["Daylight<br/><i>sun · The Sun is above the horizon.</i>"] & n278["Night<br/><i>moon · The Sun is more than 18° below the horizon.</i>"]
        n166["Lunar<br/><i>moon · The Moon's day: rise, zenith, set and nadir.</i>"] --> n138["Rise<br/><i>sunrise · The Moon crosses the horizon upward.</i>"] & n196["Zenith<br/><i>arrow-up-to-line · The Moon's highest point.</i>"] & n224["Set<br/><i>sunset · The Moon crosses the horizon downward.</i>"] & n241["Nadir<br/><i>arrow-down-to-line · The Moon's lowest point.</i>"] & n262["Moon Up<br/><i>moon · The Moon is above the horizon, from moonrise to moonset.</i>"] & n277["Moon Down<br/><i>moon · The Moon is below the horizon, from moonset to moonrise.</i>"]
        n274["Daily<br/><i>clock · Events that repeat every day.</i>"] --> n142 & n166 & n230
    end
    subgraph nb5["Eclipse"]
        direction LR
        n242["Phase<br/><i>hourglass · Where an eclipse is: beginning, maximum or ending.</i>"] --> n107["Beginning<br/><i>circle-play · The eclipse begins.</i>"] & n168["Maximum<br/><i>maximize · The eclipse is at its greatest.</i>"] & n208["Ending<br/><i>circle-stop · The eclipse ends.</i>"]
        n210["Frame<br/><i>scan · What an eclipse is measured from.</i>"] --> n118["Geocentric<br/><i>globe · From the Earth's center.</i>"] & n190["Topocentric<br/><i>map-pin · From the observer's place.</i>"]
        n295["Eclipse<br/><i>eclipse · Solar and lunar eclipses.</i>"] --> n143["Solar<br/><i>sun · The Moon covers the Sun.</i>"] & n167["Lunar<br/><i>moon · The Earth's shadow falls on the Moon.</i>"] & n210 & n242
        n167 --> n147["Total<br/><i>circle · The whole Moon enters the Earth's shadow.</i>"] & n175["Partial<br/><i>contrast · Only part of the Moon enters the Earth's shadow.</i>"]
        n143 --> n148["Total<br/><i>circle · The Moon covers the whole Sun.</i>"] & n152["Annular<br/><i>sun · The Moon is too far to cover the Sun, leaving a ring.</i>"] & n221["Partial<br/><i>contrast · The Moon covers only part of the Sun.</i>"]
    end
    nb4 ~~~ nb5
    class n274,n295 root
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n202["Asteroid<br/><i>mountain · Asteroids and Chiron.</i>"] --> n109["Ceres<br/><i>mountain · The asteroid of nurture and harvest.</i>"] & n174["Pallas<br/><i>mountain · The asteroid of strategy and wisdom.</i>"] & n213["Juno<br/><i>mountain · The asteroid of partnership and commitment.</i>"] & n251["Vesta<br/><i>mountain · The asteroid of devotion and focus.</i>"] & n256["Chiron<br/><i>mountain · The wounded healer, between Saturn and Uranus.</i>"]
    n243["Point<br/><i>map-pin · Calculated points: Lilith, the lunar nodes and apsides.</i>"] --> n120["Lilith<br/><i>map-pin · The Moon's far point, the black moon.</i>"] & n173["North Lunar Node<br/><i>map-pin · Where the Moon crosses the ecliptic heading north.</i>"] & n238["Lunar Apogee<br/><i>map-pin · The point where the Moon is farthest from the Earth.</i>"]
    n156["Body<br/><i>globe · The bodies an event involves, grouped by class.</i>"] --> n121["Luminary<br/><i>sun-moon · The Sun and the Moon.</i>"] & n176["Planet<br/><i>earth · The planets, by how far they reach and by tradition's fortune.</i>"] & n202 & n243
    n131["Personal<br/><i>user · Mercury, Venus and Mars.</i>"] --> n124["Mercury<br/><i>user · The planet of mind and messages.</i>"] & n191["Venus<br/><i>user · The planet of love and value.</i>"] & n214["Mars<br/><i>user · The planet of drive and conflict.</i>"]
    n176 --> n124 & n191 & n214 & n236["Jupiter<br/><i>users · The planet of growth and good fortune.</i>"] & n271["Saturn<br/><i>users · The planet of structure and limits.</i>"] & n283["Uranus<br/><i>telescope · The planet of change and surprise.</i>"] & n290["Neptune<br/><i>telescope · The planet of dreams and dissolution.</i>"] & n297["Pluto<br/><i>telescope · The dwarf planet of transformation.</i>"] & n302["Inner<br/><i>orbit · The inner planets: the personal and social ones, Mercury to Saturn.</i>"] & n307["Outer<br/><i>telescope · Uranus, Neptune and Pluto.</i>"] & n310["Benefic<br/><i>smile · The bodies tradition counts as fortunate: Venus and Jupiter.</i>"] & n312["Malefic<br/><i>frown · The bodies tradition counts as difficult: Mars and Saturn.</i>"]
    n302 --> n131 & n185["Social<br/><i>users · Jupiter and Saturn.</i>"]
    n121 --> n146["Sun<br/><i>sun · The star at the center, ruling identity and vitality.</i>"] & n170["Moon<br/><i>moon · The Earth's satellite, ruling mood and rhythm.</i>"]
    n310 --> n191 & n236
    n312 --> n214 & n271
    n185 --> n236 & n271
    n307 --> n283 & n290 & n297
    class n156 root
    class n124,n191,n214,n236,n271,n283,n290,n297 shared
```

## Temporality, Lunar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb7["Temporality"]
        direction LR
        n179["Progressive<br/><i>hourglass · Progressing over a duration of time; its tags say how long, by the largest unit it reaches.</i>"] --> n126["Minutes<br/><i>timer · A minute to under an hour.</i>"] & n165["Hours<br/><i>clock · An hour to under a day.</i>"] & n205["Days<br/><i>sun · A day to under a week.</i>"] & n254["Weeks<br/><i>calendar-days · A week to under thirty days.</i>"] & n261["Months<br/><i>calendar-range · Thirty days to under ninety-one.</i>"] & n280["Quarters<br/><i>calendar-clock · Ninety-one days to under a year of 365.</i>"] & n293["Years<br/><i>calendar · A year of 365 days to under ten years.</i>"] & n294["Decades<br/><i>history · Ten years to under a hundred.</i>"] & n301["Centuries<br/><i>landmark · A hundred years or more.</i>"]
        n305["Temporality<br/><i>timer · Whether an event is an instant or progresses over time.</i>"] --> n128["Perfective<br/><i>zap · An instant in time.</i>"] & n179
    end
    subgraph nb8["Lunar"]
        direction LR
        n132["Phase<br/><i>moon-star · The Moon's phases through the month.</i>"] --> n127["New<br/><i>circle-dot · The Moon is between the Earth and the Sun, dark.</i>"] & n194["Waxing Crescent<br/><i>moon-star · A thin crescent, growing from new.</i>"] & n209["First Quarter<br/><i>contrast · Half the Moon is lit, waxing.</i>"] & n253["Waxing Gibbous<br/><i>moon-star · More than half lit, growing to full.</i>"] & n258["Full<br/><i>circle · The whole face of the Moon is lit.</i>"] & n285["Waning Gibbous<br/><i>moon-star · More than half lit, shrinking from full.</i>"] & n288["Last Quarter<br/><i>moon-star · Half the Moon is lit, waning.</i>"] & n300["Waning Crescent<br/><i>moon-star · A thin crescent, shrinking to new.</i>"]
        n155["Apsides<br/><i>orbit · The Moon's nearest and farthest points from the Earth.</i>"] --> n129["Perigee<br/><i>arrow-down · The Moon is nearest the Earth.</i>"] & n154["Apogee<br/><i>arrow-up · The Moon is farthest from the Earth.</i>"] & n199["Advancing<br/><i>arrow-right · The Moon is drawing nearer the Earth.</i>"] & n247["Retreating<br/><i>arrow-left · The Moon is drawing farther from the Earth.</i>"]
        n237["Lunar<br/><i>moon · The Moon's month and orbit.</i>"] --> n132 & n155
    end
    nb7 ~~~ nb8
    class n305,n237 root
```
