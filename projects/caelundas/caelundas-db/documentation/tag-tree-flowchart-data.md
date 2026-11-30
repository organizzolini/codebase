[Aspect](#aspect) · [Yearly](#yearly) · [Planetary](#planetary) · [Sign](#sign) · [Daily](#daily-eclipse) · [Eclipse](#daily-eclipse) · [Body](#body) · [Temporality](#temporality-lunar) · [Lunar](#temporality-lunar)

## Aspect

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n275["Stellium<br/><i>sparkles · Bodies bunched together, counted by how many.</i>"] --> n0["3 Body<br/><i>sparkles · 3 bodies bunched together in one place.</i>"] & n1["4 Body<br/><i>sparkles · 4 bodies bunched together in one place.</i>"] & n2["5 Body<br/><i>sparkles · 5 bodies bunched together in one place.</i>"] & n3["6 Body<br/><i>sparkles · 6 bodies bunched together in one place.</i>"] & n4["7 Body<br/><i>sparkles · 7 bodies bunched together in one place.</i>"]
    n279["Focal Body<br/><i>crosshair · The body a compound pattern points at.</i>"] --> n10["Ceres Focal<br/><i>crosshair · The pattern points at Ceres.</i>"] & n11["Chiron Focal<br/><i>crosshair · The pattern points at Chiron.</i>"] & n53["Juno Focal<br/><i>crosshair · The pattern points at Juno.</i>"] & n54["Jupiter Focal<br/><i>crosshair · The pattern points at Jupiter.</i>"] & n57["Lilith Focal<br/><i>crosshair · The pattern points at Lilith.</i>"] & n58["Lunar Apogee Focal<br/><i>crosshair · The pattern points at Lunar Apogee.</i>"] & n59["Mars Focal<br/><i>crosshair · The pattern points at Mars.</i>"] & n60["Mercury Focal<br/><i>crosshair · The pattern points at Mercury.</i>"] & n61["Moon Focal<br/><i>crosshair · The pattern points at Moon.</i>"] & n73["Neptune Focal<br/><i>crosshair · The pattern points at Neptune.</i>"] & n75["North Lunar Node Focal<br/><i>crosshair · The pattern points at North Lunar Node.</i>"] & n77["Pallas Focal<br/><i>crosshair · The pattern points at Pallas.</i>"] & n78["Pluto Focal<br/><i>crosshair · The pattern points at Pluto.</i>"] & n83["Saturn Focal<br/><i>crosshair · The pattern points at Saturn.</i>"] & n86["Sun Focal<br/><i>crosshair · The pattern points at Sun.</i>"] & n90["Uranus Focal<br/><i>crosshair · The pattern points at Uranus.</i>"] & n91["Venus Focal<br/><i>crosshair · The pattern points at Venus.</i>"] & n93["Vesta Focal<br/><i>crosshair · The pattern points at Vesta.</i>"]
    n45["Harmonic 4<br/><i>audio-waveform · The aspects of the 4th harmonic: the square, a circle in quarters.</i>"] --> n37["Grand Cross<br/><i>square · Four bodies in squares and oppositions: a tense cross.</i>"] & n87["T Square<br/><i>triangle · Two bodies in opposition, both square a third.</i>"] & n230["Square<br/><i>star · Bodies 90° apart: friction that pushes toward action.</i>"]
    n120["Hard<br/><i>zap · Tense aspects, such as squares.</i>"] --> n37 & n87 & n185["Semisquare<br/><i>sparkle · Bodies 45° apart: a small irritation.</i>"] & n226["Sesquiquadrate<br/><i>sparkle · Bodies 135° apart: agitation that demands release.</i>"] & n230 & n267["Opposite<br/><i>star · Bodies 180° apart: two sides pulling against each other.</i>"]
    n182["Quadruple<br/><i>square · Patterns of four bodies.</i>"] --> n37 & n55["Kite<br/><i>square · A grand trine with a fourth body opposite one of its points.</i>"]
    n151["Triple<br/><i>triangle · Patterns of three bodies.</i>"] --> n38["Grand Trine<br/><i>triangle · Three bodies 120° apart: a closed triangle of ease.</i>"] & n87 & n104["Yod<br/><i>triangle · Two bodies in sextile, both quincunx a third.</i>"]
    n188["Soft<br/><i>waves · Easy aspects, such as trines.</i>"] --> n38 & n51["Hexagram<br/><i>hexagon · Six bodies in two interlocking grand trines, the Star of David.</i>"] & n55 & n140["Semisextile<br/><i>sparkle · Bodies 30° apart: a mild, easily missed link.</i>"] & n160["Decile<br/><i>gem · Bodies 36° apart: a faint, creative link.</i>"] & n186["Sextile<br/><i>star · Bodies 60° apart: an easy opening to cooperate.</i>"] & n223["Novile<br/><i>gem · Bodies 40° apart: a subtle link of completion.</i>"] & n253["Trine<br/><i>star · Bodies 120° apart: a harmonious flow.</i>"] & n273["Quintile<br/><i>gem · Bodies 72° apart: a creative, talent-making link.</i>"] & n285["Tredecile<br/><i>gem · Bodies 108° apart: a gentle, talented link.</i>"] & n290["Biquintile<br/><i>gem · Bodies 144° apart: a creative, gifted link.</i>"]
    n44["Harmonic 3<br/><i>audio-waveform · The aspects of the 3rd harmonic: the trine, a circle in thirds.</i>"] --> n38 & n253
    n237["Harmonic<br/><i>audio-waveform · The harmonic of an aspect: 1 for a conjunction, 2 an opposition, 3 a trine, 4 a square, and so on.</i>"] --> n39["Harmonic 1<br/><i>audio-waveform · The aspects of the 1st harmonic: the conjunction, a circle undivided.</i>"] & n40["Harmonic 10<br/><i>audio-waveform · The aspects of the 10th harmonic: the decile and tredecile, a circle in tenths.</i>"] & n41["Harmonic 11<br/><i>audio-waveform · The aspects of the 11th harmonic: the undecile, a circle in elevenths.</i>"] & n42["Harmonic 12<br/><i>audio-waveform · The aspects of the 12th harmonic: the semisextile and quincunx, a circle in twelfths.</i>"] & n43["Harmonic 2<br/><i>audio-waveform · The aspects of the 2nd harmonic: the opposition, a circle in halves.</i>"] & n44 & n45 & n46["Harmonic 5<br/><i>audio-waveform · The aspects of the 5th harmonic: the quintile family, a circle in fifths.</i>"] & n47["Harmonic 6<br/><i>audio-waveform · The aspects of the 6th harmonic: the sextile, a circle in sixths.</i>"] & n48["Harmonic 7<br/><i>audio-waveform · The aspects of the 7th harmonic: the septile family, a circle in sevenths.</i>"] & n49["Harmonic 8<br/><i>audio-waveform · The aspects of the 8th harmonic: the semisquare and sesquiquadrate, a circle in eighths.</i>"] & n50["Harmonic 9<br/><i>audio-waveform · The aspects of the 9th harmonic: the novile, a circle in ninths.</i>"]
    n47 --> n51 & n55 & n186
    n252["Sextuple<br/><i>hexagon · Patterns of six bodies.</i>"] --> n51
    n42 --> n104 & n140 & n248["Quincunx<br/><i>sparkle · Bodies 150° apart: awkward, needing adjustment.</i>"]
    n222["Neutral<br/><i>circle · Aspects that are neither.</i>"] --> n104 & n111["Conjunct<br/><i>star · Bodies at the same longitude, 0°: their energies merge.</i>"] & n152["Undecile<br/><i>gem · Bodies about 32.7° apart: a faint, unusual link.</i>"] & n248 & n251["Septile<br/><i>gem · Bodies about 51.4° apart: a fated, elusive link.</i>"] & n275
    n123["Major<br/><i>star · The five classical aspects.</i>"] --> n111 & n186 & n230 & n253 & n267
    n39 --> n111 & n275
    n269["Phase<br/><i>hourglass · Whether an aspect is the moment it is exact.</i>"] --> n114["Exact<br/><i>circle-dot · The moment the aspect is exact.</i>"]
    n221["Nature<br/><i>scale · Whether an aspect is hard, soft or neutral.</i>"] --> n120 & n188 & n222
    n142["Simple<br/><i>triangle · Aspects between two bodies.</i>"] --> n123 & n171["Minor<br/><i>sparkle · Aspects of the second rank.</i>"] & n229["Specialty<br/><i>gem · Rare aspects of higher harmonics.</i>"]
    n171 --> n140 & n185 & n226 & n248
    n203["Aspect<br/><i>shapes · Angles between bodies, and the patterns they form.</i>"] --> n142 & n158["Compound<br/><i>hexagon · Patterns of three or more bodies linked by aspects.</i>"] & n221 & n237 & n269
    n158 --> n151 & n182 & n252 & n275 & n279
    n41 --> n152
    n229 --> n152 & n160 & n223 & n251 & n273 & n285 & n290
    n40 --> n160 & n285
    n49 --> n185 & n226
    n50 --> n223
    n48 --> n251
    n43 --> n267
    n46 --> n273 & n290
    class n203 root
    class n37,n38,n51,n55,n87,n104,n111,n140,n152,n160,n185,n186,n223,n226,n230,n248,n251,n253,n267,n273,n275,n285,n290 shared
```

## Yearly

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n163["Equinox<br/><i>equal · Day and night are of equal length.</i>"] --> n5["Autumnal Equinox<br/><i>equal · Day and night are equal, as the year turns toward winter.</i>"] & n92["Vernal Equinox<br/><i>equal · Day and night are equal, as the year turns toward summer.</i>"]
    n205["Autumn<br/><i>leaf · The season from the autumn equinox to the winter solstice.</i>"] --> n5 & n21["Eleventh Hexadecan<br/><i>grid-2x2 · The point 11/16 of the way round the year.</i>"] & n74["Ninth Hexadecan<br/><i>grid-2x2 · The point 9/16 of the way round the year.</i>"] & n82["Samhain<br/><i>calendar-check · Midway from the autumn equinox to the winter solstice.</i>"]
    n162["Eighths<br/><i>calendar-check · The four days midway between a solstice and an equinox.</i>"] --> n6["Beltane<br/><i>calendar-check · Midway from the spring equinox to the summer solstice.</i>"] & n52["Imbolc<br/><i>calendar-check · Midway from the winter solstice to the spring equinox.</i>"] & n56["Lammas<br/><i>calendar-check · Midway from the summer solstice to the autumn equinox.</i>"] & n82
    n146["Spring<br/><i>sprout · The season from the spring equinox to the summer solstice.</i>"] --> n6 & n36["First Hexadecan<br/><i>grid-2x2 · The point 1/16 of the way round the year.</i>"] & n88["Third Hexadecan<br/><i>grid-2x2 · The point 3/16 of the way round the year.</i>"] & n92
    n215["Hexadecan<br/><i>grid-2x2 · The sixteen divisions of the year.</i>"] --> n21 & n34["Fifteenth Hexadecan<br/><i>grid-2x2 · The point 15/16 of the way round the year.</i>"] & n35["Fifth Hexadecan<br/><i>grid-2x2 · The point 5/16 of the way round the year.</i>"] & n36 & n74 & n84["Seventh Hexadecan<br/><i>grid-2x2 · The point 7/16 of the way round the year.</i>"] & n88 & n89["Thirteenth Hexadecan<br/><i>grid-2x2 · The point 13/16 of the way round the year.</i>"]
    n258["Winter<br/><i>snowflake · The season from the winter solstice to the spring equinox.</i>"] --> n34 & n52 & n89 & n103["Winter Solstice<br/><i>sun-medium · The shortest day of the year.</i>"]
    n189["Summer<br/><i>sun · The season from the summer solstice to the autumn equinox.</i>"] --> n35 & n56 & n84 & n85["Summer Solstice<br/><i>sun-medium · The longest day of the year.</i>"]
    n145["Solstice<br/><i>sun-medium · The longest and shortest days.</i>"] --> n85 & n103
    n262["Helios<br/><i>sun-dim · The Earth's distance from the Sun: its nearest and farthest points, and the spans between.</i>"] --> n131["Perihelion<br/><i>arrow-down-left · The Earth is nearest the Sun.</i>"] & n154["Aphelion<br/><i>arrow-up-right · The Earth is farthest from the Sun.</i>"] & n200["Advancing<br/><i>arrow-right · The Sun's days are growing longer.</i>"] & n249["Retreating<br/><i>arrow-left · The Sun's days are growing shorter.</i>"]
    n238["Interval<br/><i>ruler · The sixteen spans between the year's points, each after a named point or before the next.</i>"] --> n135["Post-Vernal Equinox<br/><i>ruler · From Vernal Equinox to the hexadecan after it.</i>"] & n179["Pre-Beltane<br/><i>ruler · From the hexadecan before Beltane to it.</i>"] & n225["Post-Beltane<br/><i>ruler · From Beltane to the hexadecan after it.</i>"] & n247["Pre-Summer Solstice<br/><i>ruler · From the hexadecan before Summer Solstice to it.</i>"] & n272["Post-Summer Solstice<br/><i>ruler · From Summer Solstice to the hexadecan after it.</i>"] & n282["Pre-Lammas<br/><i>ruler · From the hexadecan before Lammas to it.</i>"] & n294["Post-Lammas<br/><i>ruler · From Lammas to the hexadecan after it.</i>"] & n301["Pre-Autumnal Equinox<br/><i>ruler · From the hexadecan before Autumnal Equinox to it.</i>"] & n306["Post-Autumnal Equinox<br/><i>ruler · From Autumnal Equinox to the hexadecan after it.</i>"] & n311["Pre-Samhain<br/><i>ruler · From the hexadecan before Samhain to it.</i>"] & n314["Post-Samhain<br/><i>ruler · From Samhain to the hexadecan after it.</i>"] & n316["Pre-Winter Solstice<br/><i>ruler · From the hexadecan before Winter Solstice to it.</i>"] & n317["Post-Winter Solstice<br/><i>ruler · From Winter Solstice to the hexadecan after it.</i>"] & n318["Pre-Imbolc<br/><i>ruler · From the hexadecan before Imbolc to it.</i>"] & n319["Post-Imbolc<br/><i>ruler · From Imbolc to the hexadecan after it.</i>"] & n320["Pre-Vernal Equinox<br/><i>ruler · From the hexadecan before Vernal Equinox to it.</i>"]
    n295["Yearly<br/><i>sun · The Sun's year.</i>"] --> n136["Quarters<br/><i>calendar-clock · The four turning points of the year: the solstices and equinoxes.</i>"] & n162 & n215 & n238 & n262 & n284["Season<br/><i>leaf · The season of the year.</i>"]
    n136 --> n145 & n163
    n284 --> n146 & n189 & n205 & n258
    class n295 root
    class n5,n6,n21,n34,n35,n36,n52,n56,n74,n82,n84,n85,n88,n89,n92,n103 shared
```

## Planetary

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    n126["Mercury<br/><i>milestone · Mercury's stages in its cycle with the Sun.</i>"] --> n7["Brightest<br/><i>milestone · The planet shines at its brightest.</i>"] & n12["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] & n16["Conjunction<br/><i>milestone · The planet lines up with the Sun.</i>"] & n22["Elongation<br/><i>milestone · The planet stands farthest from the Sun.</i>"] & n80["Rise and set<br/><i>milestone · The planet rises or sets with the Sun's light.</i>"] & n94["Visibility<br/><i>milestone · The span the planet is seen at one end of the day.</i>"] & n101["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"]
    n194["Venus<br/><i>milestone · Venus's stages in its cycle with the Sun.</i>"] --> n8["Brightest<br/><i>milestone · The planet shines at its brightest.</i>"] & n13["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] & n17["Conjunction<br/><i>milestone · The planet lines up with the Sun.</i>"] & n23["Elongation<br/><i>milestone · The planet stands farthest from the Sun.</i>"] & n81["Rise and set<br/><i>milestone · The planet rises or sets with the Sun's light.</i>"] & n95["Visibility<br/><i>milestone · The span the planet is seen at one end of the day.</i>"] & n102["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"]
    n218["Mars<br/><i>milestone · Mars's stages in its cycle with the Sun.</i>"] --> n9["Brightest<br/><i>milestone · The planet shines at its brightest.</i>"] & n14["Closing<br/><i>fold-horizontal · The span the planet closes on the Sun, from greatest elongation or opposition to set.</i>"] & n15["Conjunction<br/><i>milestone · The planet lines up with the Sun.</i>"] & n76["Opposition<br/><i>milestone · The planet is opposite the Sun.</i>"] & n79["Rise and set<br/><i>milestone · The planet rises or sets with the Sun's light.</i>"] & n96["Visibility<br/><i>milestone · The span the planet is seen at one end of the day.</i>"] & n100["Widening<br/><i>unfold-horizontal · The span the planet widens from the Sun, from rise to greatest elongation or opposition.</i>"]
    n195["Venusian<br/><i>refresh-cw · Venus's cycle of visibility with the Sun.</i>"] --> n18["Eastern Brightest<br/><i>refresh-cw · The planet shines brightest in the evening sky.</i>"] & n20["Eastern Elongation<br/><i>refresh-cw · The planet stands farthest east of the Sun.</i>"] & n25["Evening Closing<br/><i>fold-horizontal · The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.</i>"] & n27["Evening Rise<br/><i>sunrise · The planet rises in the evening.</i>"] & n29["Evening Set<br/><i>sunset · The planet sets in the evening.</i>"] & n31["Evening Visibility<br/><i>refresh-cw · The span the planet is seen in the evening.</i>"] & n33["Evening Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, as the planet widens from the Sun.</i>"] & n63["Morning Closing<br/><i>fold-horizontal · The span from greatest elongation to set, as the planet closes on the Sun.</i>"] & n66["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n69["Morning Visibility<br/><i>refresh-cw · The span the planet is seen in the morning.</i>"] & n72["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"] & n97["Western Brightest<br/><i>refresh-cw · The planet shines brightest in the morning sky.</i>"]
    n124["Mercurian<br/><i>refresh-cw · Mercury's cycle of visibility with the Sun.</i>"] --> n19["Eastern Elongation<br/><i>refresh-cw · The planet stands farthest east of the Sun.</i>"] & n24["Evening Closing<br/><i>fold-horizontal · The span from greatest elongation, or Mars's opposition, to set, as the planet closes on the Sun.</i>"] & n26["Evening Rise<br/><i>sunrise · The planet rises in the evening.</i>"] & n28["Evening Set<br/><i>sunset · The planet sets in the evening.</i>"] & n30["Evening Visibility<br/><i>refresh-cw · The span the planet is seen in the evening.</i>"] & n32["Evening Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, as the planet widens from the Sun.</i>"] & n62["Morning Closing<br/><i>fold-horizontal · The span from greatest elongation to set, as the planet closes on the Sun.</i>"] & n65["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n67["Morning Set<br/><i>sunset · The planet sets in the morning.</i>"] & n68["Morning Visibility<br/><i>refresh-cw · The span the planet is seen in the morning.</i>"] & n70["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"] & n98["Western Brightest<br/><i>refresh-cw · The planet shines brightest in the morning sky.</i>"] & n99["Western Elongation<br/><i>refresh-cw · The planet stands farthest west of the Sun.</i>"]
    n219["Martian<br/><i>refresh-cw · Mars's cycle of visibility with the Sun.</i>"] --> n64["Morning Rise<br/><i>sunrise · The planet rises in the morning.</i>"] & n71["Morning Widening<br/><i>unfold-horizontal · The span from rise to greatest elongation, or Mars's opposition, as the planet widens from the Sun.</i>"]
    n270["Planetary<br/><i>orbit · The planets' own cycles.</i>"] --> n112["Direction<br/><i>compass · A planet's apparent direction against the stars.</i>"] & n190["Synodic<br/><i>refresh-cw · The phases of Mercury, Venus and Mars in their cycles with the Sun.</i>"] & n231["Synodic Stage<br/><i>milestone · A planet's stage in its cycle with the Sun.</i>"]
    n190 --> n124 & n195 & n219
    n231 --> n126 & n194 & n218
    n112 --> n137["Retrograde<br/><i>rotate-ccw · The span a planet moves backward.</i>"] & n180["Prograde<br/><i>rotate-cw · The span a planet moves forward.</i>"]
    class n270 root
```

## Sign

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n134["Positive<br/><i>contrast · Fire and air signs: outward.</i>"] --> n105["Aries<br/><i>stars · The sign of the Ram, a cardinal fire sign.</i>"] & n213["Gemini<br/><i>stars · The sign of the Twins, a mutable air sign.</i>"] & n263["Leo<br/><i>stars · The sign of the Lion, a fixed fire sign.</i>"] & n292["Libra<br/><i>stars · The sign of the Scales, a cardinal air sign.</i>"] & n307["Sagittarius<br/><i>stars · The sign of the Archer, a mutable fire sign.</i>"] & n312["Aquarius<br/><i>stars · The sign of the Water Bearer, a fixed air sign.</i>"]
    n109["Cardinal<br/><i>repeat · Signs that start a season: Aries, Cancer, Libra, Capricorn.</i>"] --> n105 & n234["Cancer<br/><i>stars · The sign of the Crab, a cardinal water sign.</i>"] & n292 & n309["Capricorn<br/><i>stars · The sign of the Sea-Goat, a cardinal earth sign.</i>"]
    n115["Fire<br/><i>flame · Aries, Leo and Sagittarius.</i>"] --> n105 & n263 & n307
    n199["Zodiac<br/><i>stars · The twelve signs of the zodiac, in order.</i>"] --> n105 & n191["Taurus<br/><i>stars · The sign of the Bull, a fixed earth sign.</i>"] & n213 & n234 & n263 & n287["Virgo<br/><i>stars · The sign of the Maiden, a mutable earth sign.</i>"] & n292 & n302["Scorpio<br/><i>stars · The sign of the Scorpion, a fixed water sign.</i>"] & n307 & n309 & n312 & n315["Pisces<br/><i>stars · The sign of the Fish, a mutable water sign.</i>"]
    n242["Modality<br/><i>repeat · The modality of a sign: cardinal, fixed or mutable.</i>"] --> n109 & n165["Fixed<br/><i>repeat · Signs in the middle of a season: Taurus, Leo, Scorpio, Aquarius.</i>"] & n220["Mutable<br/><i>repeat · Signs that end a season: Gemini, Virgo, Sagittarius, Pisces.</i>"]
    n278["Dignity<br/><i>crown · How strongly a planet sits in its sign.</i>"] --> n113["Domicile<br/><i>house · The planet sits in its home sign: strong.</i>"] & n164["Exaltation<br/><i>trending-up · The planet sits in the sign where it is honored.</i>"] & n208["Detriment<br/><i>trending-down · The planet sits opposite its home sign: weak.</i>"] & n236["Fall<br/><i>arrow-down · The planet sits opposite its exaltation: lowered.</i>"] & n268["Peregrine<br/><i>compass · The planet holds no dignity or debility in the sign.</i>"]
    n209["Element<br/><i>flame · The element of a sign: fire, earth, air or water.</i>"] --> n115 & n161["Earth<br/><i>mountain · Taurus, Virgo and Capricorn.</i>"] & n202["Air<br/><i>wind · Gemini, Libra and Aquarius.</i>"] & n255["Water<br/><i>droplets · Cancer, Scorpio and Pisces.</i>"]
    n159["Decan<br/><i>layers · The ten-degree third of a sign a body is in.</i>"] --> n116["First Decan<br/><i>layers · The first ten degrees of a sign.</i>"] & n183["Second Decan<br/><i>layers · The middle ten degrees of a sign.</i>"] & n232["Third Decan<br/><i>layers · The last ten degrees of a sign.</i>"]
    n214["Half<br/><i>split · Which half of a sign, before or after its peak at 15°, a body is in.</i>"] --> n117["First Half<br/><i>split · The first fifteen degrees of a sign.</i>"] & n184["Second Half<br/><i>split · The last fifteen degrees of a sign.</i>"]
    n150["Transit<br/><i>route · A body moving through a sign, a decan, or a half, as an instant or a span.</i>"] --> n118["Full<br/><i>log-in · A body entering a whole sign or staying in it.</i>"] & n159 & n214
    n271["Polarity<br/><i>contrast · The polarity of a sign: positive or negative.</i>"] --> n134 & n174["Negative<br/><i>contrast · Earth and water signs: receptive.</i>"]
    n141["Sign<br/><i>star · The signs and what they imply.</i>"] --> n150 & n199 & n209 & n242 & n271 & n278
    n161 --> n191 & n287 & n309
    n174 --> n191 & n234 & n287 & n302 & n309 & n315
    n165 --> n191 & n263 & n302 & n312
    n202 --> n213 & n292 & n312
    n220 --> n213 & n287 & n307 & n315
    n255 --> n234 & n302 & n315
    class n141 root
    class n105,n191,n213,n234,n263,n287,n292,n302,n307,n309,n312,n315 shared
```

## Daily, Eclipse

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb4["Daily"]
        direction LR
        n233["Twilight<br/><i>cloud-sun · The stages between day and night.</i>"] --> n106["Astronomical Dawn<br/><i>sunrise · The Sun is 18° below the horizon, rising: the sky begins to lighten.</i>"] & n173["Nautical Dawn<br/><i>sunrise · The Sun is 12° below the horizon, rising: the horizon shows at sea.</i>"] & n206["Civil Dawn<br/><i>sunrise · The Sun is 6° below the horizon, rising: light enough to see outdoors.</i>"] & n235["Civil Dusk<br/><i>sunset · The Sun is 6° below the horizon, setting: lights are needed outdoors.</i>"] & n266["Nautical Dusk<br/><i>sunset · The Sun is 12° below the horizon, setting: the sea horizon fades.</i>"] & n276["Astronomical Dusk<br/><i>sunset · The Sun is 18° below the horizon, setting: the sky is fully dark.</i>"] & n289["Astronomical Twilight<br/><i>cloud-sun · The span between 18° and 12° below the horizon.</i>"] & n299["Nautical Twilight<br/><i>cloud-sun · The span between 12° and 6° below the horizon.</i>"]
        n143["Solar<br/><i>sun · The Sun's day: rise, zenith, set and nadir.</i>"] --> n138["Rise<br/><i>sunrise · The Sun crosses the horizon upward.</i>"] & n197["Zenith<br/><i>arrow-up-to-line · The Sun's highest point.</i>"] & n228["Set<br/><i>sunset · The Sun crosses the horizon downward.</i>"] & n243["Nadir<br/><i>arrow-down-to-line · The Sun's lowest point.</i>"] & n260["Daylight<br/><i>sun · The Sun is above the horizon.</i>"] & n281["Night<br/><i>moon · The Sun is more than 18° below the horizon.</i>"]
        n167["Lunar<br/><i>moon · The Moon's day: rise, zenith, set and nadir.</i>"] --> n139["Rise<br/><i>sunrise · The Moon crosses the horizon upward.</i>"] & n198["Zenith<br/><i>arrow-up-to-line · The Moon's highest point.</i>"] & n227["Set<br/><i>sunset · The Moon crosses the horizon downward.</i>"] & n244["Nadir<br/><i>arrow-down-to-line · The Moon's lowest point.</i>"] & n265["Moon Up<br/><i>moon · The Moon is above the horizon, from moonrise to moonset.</i>"] & n280["Moon Down<br/><i>moon · The Moon is below the horizon, from moonset to moonrise.</i>"]
        n277["Daily<br/><i>clock · Events that repeat every day.</i>"] --> n143 & n167 & n233
    end
    subgraph nb5["Eclipse"]
        direction LR
        n245["Phase<br/><i>hourglass · Where an eclipse is: beginning, maximum or ending.</i>"] --> n107["Beginning<br/><i>circle-play · The eclipse begins.</i>"] & n170["Maximum<br/><i>maximize · The eclipse is at its greatest.</i>"] & n210["Ending<br/><i>circle-stop · The eclipse ends.</i>"]
        n212["Frame<br/><i>scan · What an eclipse is measured from.</i>"] --> n119["Geocentric<br/><i>globe · From the Earth's center.</i>"] & n192["Topocentric<br/><i>map-pin · From the observer's place.</i>"]
        n298["Eclipse<br/><i>eclipse · Solar and lunar eclipses.</i>"] --> n144["Solar<br/><i>sun · The Moon covers the Sun.</i>"] & n168["Lunar<br/><i>moon · The Earth's shadow falls on the Moon.</i>"] & n212 & n245
        n168 --> n148["Total<br/><i>circle · The whole Moon enters the Earth's shadow.</i>"] & n177["Partial<br/><i>contrast · Only part of the Moon enters the Earth's shadow.</i>"]
        n144 --> n149["Total<br/><i>circle · The Moon covers the whole Sun.</i>"] & n153["Annular<br/><i>sun · The Moon is too far to cover the Sun, leaving a ring.</i>"] & n224["Partial<br/><i>contrast · The Moon covers only part of the Sun.</i>"]
    end
    nb4 ~~~ nb5
    class n277,n298 root
```

## Body

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    classDef shared fill:#fff4e5,stroke:#e8710a,stroke-width:2px
    n313["Polarity<br/><i>scale · Whether tradition counts a planet as fortunate or difficult.</i>"] --> n108["Benefic<br/><i>smile · The bodies tradition counts as fortunate: Venus and Jupiter.</i>"] & n169["Malefic<br/><i>frown · The bodies tradition counts as difficult: Mars and Saturn.</i>"]
    n204["Asteroid<br/><i>mountain · Asteroids and Chiron.</i>"] --> n110["Ceres<br/><i>mountain · The asteroid of nurture and harvest.</i>"] & n176["Pallas<br/><i>mountain · The asteroid of strategy and wisdom.</i>"] & n216["Juno<br/><i>mountain · The asteroid of partnership and commitment.</i>"] & n254["Vesta<br/><i>mountain · The asteroid of devotion and focus.</i>"] & n259["Chiron<br/><i>mountain · The wounded healer, between Saturn and Uranus.</i>"]
    n246["Point<br/><i>map-pin · Calculated points: Lilith, the lunar nodes and apsides.</i>"] --> n121["Lilith<br/><i>map-pin · The Moon's far point, the black moon.</i>"] & n175["North Lunar Node<br/><i>map-pin · Where the Moon crosses the ecliptic heading north.</i>"] & n241["Lunar Apogee<br/><i>map-pin · The point where the Moon is farthest from the Earth.</i>"]
    n157["Body<br/><i>globe · The bodies an event involves, grouped by class.</i>"] --> n122["Luminary<br/><i>sun-moon · The Sun and the Moon.</i>"] & n178["Planet<br/><i>earth · The planets, by how far they reach and by tradition's fortune.</i>"] & n204 & n246
    n132["Personal<br/><i>user · Mercury, Venus and Mars.</i>"] --> n125["Mercury<br/><i>user · The planet of mind and messages.</i>"] & n193["Venus<br/><i>user · The planet of love and value.</i>"] & n217["Mars<br/><i>user · The planet of drive and conflict.</i>"]
    n178 --> n125 & n193 & n217 & n239["Jupiter<br/><i>users · The planet of growth and good fortune.</i>"] & n274["Saturn<br/><i>users · The planet of structure and limits.</i>"] & n286["Uranus<br/><i>telescope · The planet of change and surprise.</i>"] & n293["Neptune<br/><i>telescope · The planet of dreams and dissolution.</i>"] & n300["Pluto<br/><i>telescope · The dwarf planet of transformation.</i>"] & n305["Inner<br/><i>orbit · The inner planets: the personal and social ones, Mercury to Saturn.</i>"] & n310["Outer<br/><i>telescope · Uranus, Neptune and Pluto.</i>"] & n313
    n305 --> n132 & n187["Social<br/><i>users · Jupiter and Saturn.</i>"]
    n122 --> n147["Sun<br/><i>sun · The star at the center, ruling identity and vitality.</i>"] & n172["Moon<br/><i>moon · The Earth's satellite, ruling mood and rhythm.</i>"]
    n108 --> n193 & n239
    n169 --> n217 & n274
    n187 --> n239 & n274
    n310 --> n286 & n293 & n300
    class n157 root
    class n125,n193,n217,n239,n274,n286,n293,n300 shared
```

## Temporality, Lunar

```mermaid
flowchart LR
    classDef root fill:#e8f0fe,stroke:#1a73e8,stroke-width:3px
    subgraph nb7["Temporality"]
        direction LR
        n181["Progressive<br/><i>hourglass · Progressing over a duration of time; its tags say how long, by the largest unit it reaches.</i>"] --> n127["Minutes<br/><i>timer · A minute to under an hour.</i>"] & n166["Hours<br/><i>clock · An hour to under a day.</i>"] & n207["Days<br/><i>sun · A day to under a week.</i>"] & n257["Weeks<br/><i>calendar-days · A week to under thirty days.</i>"] & n264["Months<br/><i>calendar-range · Thirty days to under ninety-one.</i>"] & n283["Quarters<br/><i>calendar-clock · Ninety-one days to under a year of 365.</i>"] & n296["Years<br/><i>calendar · A year of 365 days to under ten years.</i>"] & n297["Decades<br/><i>history · Ten years to under a hundred.</i>"] & n304["Centuries<br/><i>landmark · A hundred years or more.</i>"]
        n308["Temporality<br/><i>timer · Whether an event is an instant or progresses over time.</i>"] --> n129["Perfective<br/><i>zap · An instant in time.</i>"] & n181
    end
    subgraph nb8["Lunar"]
        direction LR
        n133["Phase<br/><i>moon-star · The Moon's phases through the month.</i>"] --> n128["New<br/><i>circle-dot · The Moon is between the Earth and the Sun, dark.</i>"] & n196["Waxing Crescent<br/><i>moon-star · A thin crescent, growing from new.</i>"] & n211["First Quarter<br/><i>contrast · Half the Moon is lit, waxing.</i>"] & n256["Waxing Gibbous<br/><i>moon-star · More than half lit, growing to full.</i>"] & n261["Full<br/><i>circle · The whole face of the Moon is lit.</i>"] & n288["Waning Gibbous<br/><i>moon-star · More than half lit, shrinking from full.</i>"] & n291["Last Quarter<br/><i>moon-star · Half the Moon is lit, waning.</i>"] & n303["Waning Crescent<br/><i>moon-star · A thin crescent, shrinking to new.</i>"]
        n156["Apsides<br/><i>orbit · The Moon's nearest and farthest points from the Earth.</i>"] --> n130["Perigee<br/><i>arrow-down · The Moon is nearest the Earth.</i>"] & n155["Apogee<br/><i>arrow-up · The Moon is farthest from the Earth.</i>"] & n201["Advancing<br/><i>arrow-right · The Moon is drawing nearer the Earth.</i>"] & n250["Retreating<br/><i>arrow-left · The Moon is drawing farther from the Earth.</i>"]
        n240["Lunar<br/><i>moon · The Moon's month and orbit.</i>"] --> n133 & n156
    end
    nb7 ~~~ nb8
    class n308,n240 root
```
