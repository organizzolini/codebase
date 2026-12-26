set local lock_timeout = '10s';

set local statement_timeout = '5min';

create temporary table letter_forms on commit drop as
select
    form.rank,
    form.letter,
    form.script,
    form."name",
    form.note,
    form.letter || '-' || lower(form.script) as slug
from (
    values
        (1, 'a', 'Latin', 'A Latin', 'A: a closed end, a crossbar, and two legs, legs pointing south.'),
        (
            2,
            'ain-final',
            'Arabic',
            'Ain Final Arabic',
            'ع (final Arabic ain): a unit loop whose east corner joins east, dropping west into a unit stroke and a two-unit base stroke running east.'
        ),
        (
            3,
            'ain-initial',
            'Arabic',
            'Ain Initial Arabic',
            'ع (initial Arabic ain): a unit head open to the east whose west corner joins west.'
        ),
        (
            4,
            'ain-isolated',
            'Arabic',
            'Ain Isolated Arabic',
            'ع (isolated Arabic ain): a unit hook open to the east sitting on the middle of a two-unit bar, whose west end drops a unit stroke into a two-unit base stroke, two bowls open to the east stacked.'
        ),
        (
            5,
            'ain-medial',
            'Arabic',
            'Ain Medial Arabic',
            'ع (medial Arabic ain): a unit loop on a three-unit baseline that joins east and west, its top running a unit east as the head''s ear.'
        ),
        (
            6,
            'alef-final',
            'Arabic',
            'Alef Final Arabic',
            'ا (final Arabic alef): a two-unit stem whose foot runs two units east to join.'
        ),
        (
            7,
            'ao',
            'Hanzi',
            'Ao Hanzi',
            '凹 (hanzi ao): the outline of a three-unit bar with a unit notch cut into the middle of its top.'
        ),
        (8, 'b', 'Latin', 'B Latin', 'B: two unit squares sharing an edge, squares stacked north to south.'),
        (
            9,
            'beh-final',
            'Arabic',
            'Beh Final Arabic',
            'ٮ (final Arabic dotless beh): a unit tip rising from the west end of a two-unit baseline that joins east, a shallow bowl open to the north.'
        ),
        (
            10,
            'beh-initial',
            'Arabic',
            'Beh Initial Arabic',
            'ٮ (initial Arabic dotless beh): a unit tooth rising from the east end of a unit joining stroke that runs west.'
        ),
        (
            11,
            'beh-isolated',
            'Arabic',
            'Beh Isolated Arabic',
            'ٮ (isolated Arabic dotless beh): a two-unit baseline with a unit tip rising from each end, a shallow bowl open to the north.'
        ),
        (
            12,
            'beh-medial',
            'Arabic',
            'Beh Medial Arabic',
            'ٮ (medial Arabic dotless beh): a unit tooth rising from the middle of a two-unit baseline that joins both east and west.'
        ),
        (13, 'c', 'Latin', 'C Latin', 'C: a unit square missing one side, open to the east.'),
        (
            14,
            'dal-final',
            'Arabic',
            'Dal Final Arabic',
            'د (final Arabic dal): a unit head stroke above a three-unit baseline, joined to it by a unit stroke one unit short of its east end, where it joins east.'
        ),
        (
            15,
            'dal-isolated',
            'Arabic',
            'Dal Isolated Arabic',
            'د (isolated Arabic dal): a unit head stroke above a two-unit base stroke, their east ends joined by a unit stroke.'
        ),
        (
            16,
            'dalet',
            'Hebrew',
            'Dalet Hebrew',
            'ד (Hebrew dalet): a three-unit roof with a unit leg dropping a unit short of its east end.'
        ),
        (
            17,
            'delta',
            'Greek',
            'Delta Greek',
            'Δ (Greek delta): a closed triangle: a two-point peak with a two-step staircase descending from each side to a five-unit base, its diagonals drawn as orthogonal zig-zags.'
        ),
        (18, 'e', 'Latin', 'E Latin', 'E: a spine with three equal prongs, prongs pointing east.'),
        (19, 'f', 'Latin', 'F Latin', 'F: a spine with prongs at one end and the middle, prongs pointing east.'),
        (
            20,
            'feh-final',
            'Arabic',
            'Feh Final Arabic',
            'ڡ (final Arabic dotless feh): a unit loop on a four-unit baseline that joins east, with a unit tip rising at its west end.'
        ),
        (
            21,
            'feh-initial',
            'Arabic',
            'Feh Initial Arabic',
            'ڡ (initial Arabic dotless feh): a unit loop raised on a unit neck at its east side, whose foot runs two units west to join.'
        ),
        (
            22,
            'feh-isolated',
            'Arabic',
            'Feh Isolated Arabic',
            'ڡ (isolated Arabic dotless feh): a unit loop at the east end of a three-unit baseline with a unit tip rising at its west end.'
        ),
        (
            23,
            'feh-medial',
            'Arabic',
            'Feh Medial Arabic',
            'ڡ (medial Arabic dotless feh): a unit loop raised on a unit neck at its east side, standing on a three-unit baseline that joins east and west.'
        ),
        (
            24,
            'gan',
            'Hanzi',
            'Gan Hanzi',
            '干 (hanzi gan): two two-unit bars threaded on a vertical stroke that starts at the upper bar and runs a unit below the lower.'
        ),
        (25, 'h', 'Latin', 'H Latin', 'H: two parallel posts joined at their middles, posts vertical.'),
        (
            26,
            'hah-final',
            'Arabic',
            'Hah Final Arabic',
            'ح (final Arabic hah): a two-unit joining stroke running east from a one-step staircase that drops west into a two-unit base stroke running east, its curve drawn as an orthogonal zig-zag.'
        ),
        (
            27,
            'hah-initial',
            'Arabic',
            'Hah Initial Arabic',
            'ح (initial Arabic hah): a unit head stroke running east from a one-step staircase that drops west onto a unit joining stroke, its curve drawn as an orthogonal zig-zag.'
        ),
        (
            28,
            'hah-isolated',
            'Arabic',
            'Hah Isolated Arabic',
            'ح (isolated Arabic hah): a unit head stroke running east from a one-step staircase that drops west into a two-unit base stroke running east, its curve drawn as an orthogonal zig-zag.'
        ),
        (
            29,
            'hah-medial',
            'Arabic',
            'Hah Medial Arabic',
            'ح (medial Arabic hah): a unit head stroke running east from a one-step staircase that drops west onto a two-unit baseline joining east and west, its curve drawn as an orthogonal zig-zag.'
        ),
        (
            30,
            'heh-final',
            'Arabic',
            'Heh Final Arabic',
            'ه (final Arabic heh): a two-unit-tall loop joined east from the middle of its east side.'
        ),
        (
            31,
            'heh-initial',
            'Arabic',
            'Heh Initial Arabic',
            'ه (initial Arabic heh): two stacked unit loops whose southwest corner joins west.'
        ),
        (
            32,
            'heh-medial',
            'Arabic',
            'Heh Medial Arabic',
            'ه (medial Arabic heh): a unit loop above and a unit loop below a three-unit baseline that joins east and west.'
        ),
        (33, 'i', 'Latin', 'I Latin', 'I: a single straight edge, drawn vertically.'),
        (
            34,
            'jia',
            'Hanzi',
            'Jia Hanzi',
            '甲 (hanzi jia): a two-by-two grid of unit squares whose middle vertical stroke runs a unit below its bottom.'
        ),
        (
            35,
            'jing',
            'Hanzi',
            'Jing Hanzi',
            '井 (hanzi jing): a unit square whose four sides each run a unit past both ends.'
        ),
        (
            36,
            'kaf-final',
            'Arabic',
            'Kaf Final Arabic',
            'ك (final Arabic kaf): a two-unit stem at the west end of a three-unit baseline that joins east, with a unit tip rising one unit short of its east end.'
        ),
        (
            37,
            'kaf-initial',
            'Arabic',
            'Kaf Initial Arabic',
            'ك (initial Arabic kaf): a three-unit top stroke running west from a unit stem whose foot joins west.'
        ),
        (
            38,
            'kaf-isolated',
            'Arabic',
            'Kaf Isolated Arabic',
            'ك (isolated Arabic kaf): a two-unit baseline with a two-unit stem rising from its west end and a unit tip rising from its east end.'
        ),
        (
            39,
            'kaf-medial',
            'Arabic',
            'Kaf Medial Arabic',
            'ك (medial Arabic kaf): a three-unit top stroke running west from a unit stem standing on a two-unit baseline that joins east and west.'
        ),
        (
            40,
            'kappa',
            'Greek',
            'Kappa Greek',
            'Κ (Greek kappa): a four-unit stem with a unit branch from its middle forking into a one-step staircase rising east and another falling east, its diagonals drawn as orthogonal zig-zags.'
        ),
        (
            41,
            'kieuk',
            'Hangul',
            'Kieuk Hangul',
            'ㅋ (hangul kieuk): two unit strokes reaching west from a two-unit stem, one from its top and one from its middle.'
        ),
        (42, 'l', 'Latin', 'L Latin', 'L: two unit strokes meeting at a corner, foot pointing east.'),
        (
            43,
            'lam-final',
            'Arabic',
            'Lam Final Arabic',
            'ل (final Arabic lam): a three-unit stem standing one unit short of the east end of a three-unit baseline that joins east, with a unit tip rising at its west end.'
        ),
        (
            44,
            'lam-initial',
            'Arabic',
            'Lam Initial Arabic',
            'ل (initial Arabic lam): a three-unit stem whose foot joins west.'
        ),
        (
            45,
            'lam-isolated',
            'Arabic',
            'Lam Isolated Arabic',
            'ل (isolated Arabic lam): a three-unit stem dropping into a two-unit bowl with a unit tip rising at its west end.'
        ),
        (
            46,
            'lam-medial',
            'Arabic',
            'Lam Medial Arabic',
            'ل (medial Arabic lam): a three-unit stem standing on a two-unit baseline that joins east and west.'
        ),
        (
            47,
            'lambda',
            'Greek',
            'Lambda Greek',
            'Λ (Greek lambda): a two-point peak with a one-step staircase descending from each side to a unit foot, its diagonals drawn as orthogonal zig-zags.'
        ),
        (
            48,
            'lamed',
            'Hebrew',
            'Lamed Hebrew',
            'ל (Hebrew lamed): a unit step, a unit stroke rising from the west end of a unit stroke and another dropping from its east end.'
        ),
        (
            49,
            'm',
            'Latin',
            'M Latin',
            'M: three legs hanging from a bar, the middle one half as long, legs pointing south.'
        ),
        (
            50,
            'meem-final',
            'Arabic',
            'Meem Final Arabic',
            'م (final Arabic meem): a unit loop whose northeast corner joins east, with a two-unit tail hanging from its southwest corner.'
        ),
        (
            51,
            'meem-initial',
            'Arabic',
            'Meem Initial Arabic',
            'م (initial Arabic meem): a unit loop hanging below a joining stroke that runs west from its northwest corner.'
        ),
        (
            52,
            'meem-medial',
            'Arabic',
            'Meem Medial Arabic',
            'م (medial Arabic meem): a unit loop hanging below a three-unit baseline that joins east and west.'
        ),
        (
            53,
            'mu',
            'Hanzi',
            'Mu Hanzi',
            '目 (hanzi mu): three unit squares stacked north to south, each sharing an edge with the next.'
        ),
        (54, 'n', 'Latin', 'N Latin', 'N: two posts joined by a stepped diagonal, posts vertical.'),
        (
            55,
            'noon-final',
            'Arabic',
            'Noon Final Arabic',
            'ں (final Arabic dotless noon): a two-unit deep bowl with a two-unit tip rising at its west end, whose east side rises to a unit joining stroke.'
        ),
        (
            56,
            'noon-isolated',
            'Arabic',
            'Noon Isolated Arabic',
            'ں (isolated Arabic dotless noon): a bowl two units wide and two units deep, open to the north.'
        ),
        (57, 'o', 'Latin', 'O Latin', 'O: a closed unit square.'),
        (
            58,
            'omega',
            'Greek',
            'Omega Greek',
            'Ω (Greek omega): a unit-wide arch on two-unit legs, each leg turning outward into a unit foot.'
        ),
        (
            59,
            'phi',
            'Greek',
            'Phi Greek',
            'Φ (Greek phi): a two-unit-wide, unit-tall box threaded through its middle by a vertical stroke that runs a unit past its top and bottom.'
        ),
        (
            60,
            'pieup',
            'Hangul',
            'Pieup Hangul',
            'ㅍ (hangul pieup): a unit square whose top and bottom strokes run a unit past both sides.'
        ),
        (
            61,
            'psi',
            'Greek',
            'Psi Greek',
            'Ψ (Greek psi): a two-unit bar with a unit prong rising from each end and from its middle, the middle prong running on a unit below the bar as a stem.'
        ),
        (
            62,
            'qaf-final',
            'Arabic',
            'Qaf Final Arabic',
            'ٯ (final Arabic dotless qaf): a unit loop whose east corner joins east, set on a two-unit bowl below it with a unit tip rising at its west end.'
        ),
        (
            63,
            'qaf-isolated',
            'Arabic',
            'Qaf Isolated Arabic',
            'ٯ (isolated Arabic dotless qaf): a unit loop whose southwest corner drops into a two-unit bowl with a unit tip rising at its west end.'
        ),
        (
            64,
            'reh-final',
            'Arabic',
            'Reh Final Arabic',
            'ر (final Arabic reh): a unit joining stroke running east from a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag.'
        ),
        (
            65,
            'reh-isolated',
            'Arabic',
            'Reh Isolated Arabic',
            'ر (isolated Arabic reh): a unit stroke dropping into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag.'
        ),
        (
            66,
            'rho',
            'Greek',
            'Rho Greek',
            'Ρ (Greek rho): a closed unit square whose west side runs on a unit below it as a stem.'
        ),
        (67, 's', 'Latin', 'S Latin', 'S: three bars joined into a serpentine, bars horizontal.'),
        (
            68,
            'sad-final',
            'Arabic',
            'Sad Final Arabic',
            'ص (final Arabic sad): a unit loop east of a unit tooth on a four-unit baseline that joins east and whose west end drops into a two-unit bowl with a unit tip rising at its west end.'
        ),
        (
            69,
            'sad-initial',
            'Arabic',
            'Sad Initial Arabic',
            'ص (initial Arabic sad): a unit loop east of a unit tooth on a three-unit baseline whose west end joins west.'
        ),
        (
            70,
            'sad-isolated',
            'Arabic',
            'Sad Isolated Arabic',
            'ص (isolated Arabic sad): a unit loop with a unit tooth west of it on a three-unit baseline whose west end drops into a two-unit bowl with a unit tip rising at its west end.'
        ),
        (
            71,
            'sad-medial',
            'Arabic',
            'Sad Medial Arabic',
            'ص (medial Arabic sad): a unit loop east of a unit tooth on a four-unit baseline that joins east and west.'
        ),
        (
            72,
            'seen-final',
            'Arabic',
            'Seen Final Arabic',
            'س (final Arabic seen): three unit teeth on a four-unit baseline that joins east and whose west end drops into a two-unit bowl with a unit tip rising at its west end.'
        ),
        (
            73,
            'seen-initial',
            'Arabic',
            'Seen Initial Arabic',
            'س (initial Arabic seen): three unit teeth on a three-unit baseline whose west end joins west.'
        ),
        (
            74,
            'seen-isolated',
            'Arabic',
            'Seen Isolated Arabic',
            'س (isolated Arabic seen): three unit teeth on a three-unit baseline whose west end drops into a two-unit bowl with a unit tip rising at its west end.'
        ),
        (
            75,
            'seen-medial',
            'Arabic',
            'Seen Medial Arabic',
            'س (medial Arabic seen): three unit teeth on a four-unit baseline that joins east and west.'
        ),
        (
            76,
            'shang',
            'Hanzi',
            'Shang Hanzi',
            '上 (hanzi shang): a two-unit base with a two-unit stem rising from its middle and a unit stroke reaching east from the stem''s middle.'
        ),
        (
            77,
            'shen',
            'Hanzi',
            'Shen Hanzi',
            '申 (hanzi shen): a two-by-two grid of unit squares whose middle vertical stroke runs a unit past its top and bottom.'
        ),
        (
            78,
            'sigma',
            'Greek',
            'Sigma Greek',
            'Σ (Greek sigma): a two-unit bar above and below, joined by a one-step staircase from each bar''s west end out to an east vertex between them, its diagonals drawn as orthogonal zig-zags.'
        ),
        (79, 't', 'Latin', 'T Latin', 'T: a bar with a unit stem from its middle, stem pointing south.'),
        (
            80,
            'tah-final',
            'Arabic',
            'Tah Final Arabic',
            'ط (final Arabic tah): a unit stem rising from the west side of a unit loop whose east corner joins east.'
        ),
        (
            81,
            'tah-initial',
            'Arabic',
            'Tah Initial Arabic',
            'ط (initial Arabic tah): a unit stem rising from the west side of a unit loop whose west corner joins west.'
        ),
        (
            82,
            'tah-isolated',
            'Arabic',
            'Tah Isolated Arabic',
            'ط (isolated Arabic tah): a unit loop with a unit stem rising from its northwest corner.'
        ),
        (
            83,
            'tah-medial',
            'Arabic',
            'Tah Medial Arabic',
            'ط (medial Arabic tah): a unit stem rising from the west side of a unit loop on a three-unit baseline that joins east and west.'
        ),
        (
            84,
            'tav',
            'Hebrew',
            'Tav Hebrew',
            'ת (Hebrew tav): a unit roof on two unit legs, the west leg kicking a unit foot out to the west.'
        ),
        (85, 'tian', 'Hanzi', 'Tian Hanzi', '田 (hanzi tian): a two-by-two grid of unit squares.'),
        (
            86,
            'tu',
            'Hanzi',
            'Tu Hanzi',
            '凸 (hanzi tu): the outline of a unit square standing on the middle of a three-unit bar.'
        ),
        (
            87,
            'tu-soil',
            'Hanzi',
            'Tu Soil Hanzi',
            '土 (hanzi tu, soil or earth): two two-unit bars threaded on a vertical stroke that runs a unit above the upper bar and stops at the lower.'
        ),
        (88, 'u', 'Latin', 'U Latin', 'U: a unit square missing one side, open to the north.'),
        (
            89,
            'w',
            'Latin',
            'W Latin',
            'W: three legs rising from a bar, the middle one half as long, legs pointing north.'
        ),
        (90, 'wang', 'Hanzi', 'Wang Hanzi', '王 (hanzi wang): three two-unit bars threaded on one vertical stroke.'),
        (
            91,
            'waw-final',
            'Arabic',
            'Waw Final Arabic',
            'و (final Arabic waw): a unit loop whose southeast corner joins east, dropping into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag.'
        ),
        (
            92,
            'waw-isolated',
            'Arabic',
            'Waw Isolated Arabic',
            'و (isolated Arabic waw): a unit loop whose southeast corner drops into a one-step staircase that falls west to a unit tail, its curve drawn as an orthogonal zig-zag.'
        ),
        (93, 'x', 'Latin', 'X Latin', 'X: four unit arms from one crossing.'),
        (94, 'y', 'Latin', 'Y Latin', 'Y: two arms joining into a unit stem, stem pointing south.'),
        (
            95,
            'ya',
            'Hangul',
            'Ya Hangul',
            'ㅑ (hangul ya): two unit strokes reaching east from the middle two points of a three-unit stem.'
        ),
        (
            96,
            'yeh-final',
            'Arabic',
            'Yeh Final Arabic',
            'ى (final Arabic alef maksura, the dotless yeh): a two-unit joining stroke running east from a reversed hook over a three-unit bowl with a unit tip rising at its west end.'
        ),
        (
            97,
            'yeh-isolated',
            'Arabic',
            'Yeh Isolated Arabic',
            'ى (isolated Arabic alef maksura, the dotless yeh): a unit head stroke running east from a stroke that doubles back from the east, dropping into a three-unit bowl with a unit tip rising at its west end.'
        ),
        (
            98,
            'yeo',
            'Hangul',
            'Yeo Hangul',
            'ㅕ (hangul yeo): two unit strokes reaching west from the middle two points of a three-unit stem.'
        ),
        (
            99,
            'yo',
            'Hangul',
            'Yo Hangul',
            'ㅛ (hangul yo): two unit strokes rising from the middle two points of a three-unit base.'
        ),
        (
            100,
            'you',
            'Hanzi',
            'You Hanzi',
            '由 (hanzi you): a two-by-two grid of unit squares whose middle vertical stroke runs a unit above its top.'
        ),
        (
            101,
            'yu',
            'Hangul',
            'Yu Hangul',
            'ㅠ (hangul yu): two unit strokes dropping from the middle two points of a three-unit bar.'
        ),
        (
            102,
            'yu',
            'Katakana',
            'Yu Katakana',
            'ユ (katakana yu): a unit stroke turning down into a base stroke that runs a unit past the turn.'
        ),
        (103, 'z', 'Latin', 'Z Latin', 'Z: three bars joined into a serpentine, mirroring S, bars horizontal.')
) as form (rank, letter, script, "name", note);

create temporary table letter_turnings on commit drop as
select
    form.slug as form_slug,
    turning.rank,
    turning."name",
    concat_ws('-', form.letter, turning.slug, lower(form.script)) as slug,
    concat_ws('-', form.letter, turning.slug, lower(form.script), 'count') as old_slug,
    concat_ws(
        ' ',
        case when form.script in ('Arabic', 'Hebrew') then turning.southwest else turning.southeast end,
        reading.sentence
    ) as note
from letter_forms as form
cross join (
    values
        (1, 'southeast', 'Southeast', 'Drawn upright.', 'Mirrored east to west.'),
        (
            2,
            'southeast-quarter',
            'Southeast Quarter',
            'Turned a quarter clockwise.',
            'Mirrored east to west, then turned a quarter clockwise.'
        ),
        (
            3,
            'southeast-half',
            'Southeast Half',
            'Turned a half turn.',
            'Mirrored east to west, then turned a half turn.'
        ),
        (
            4,
            'southeast-three-quarter',
            'Southeast Three Quarter',
            'Turned three quarters clockwise.',
            'Mirrored east to west, then turned three quarters clockwise.'
        ),
        (5, 'southwest', 'Southwest', 'Mirrored east to west.', 'Drawn upright.'),
        (
            6,
            'southwest-quarter',
            'Southwest Quarter',
            'Mirrored east to west, then turned a quarter clockwise.',
            'Turned a quarter clockwise.'
        ),
        (
            7,
            'southwest-half',
            'Southwest Half',
            'Mirrored east to west, then turned a half turn.',
            'Turned a half turn.'
        ),
        (
            8,
            'southwest-three-quarter',
            'Southwest Three Quarter',
            'Mirrored east to west, then turned three quarters clockwise.',
            'Turned three quarters clockwise.'
        ),
        (9, 'northeast', 'Northeast', 'Mirrored north to south.', 'Mirrored east to west and north to south.'),
        (
            10,
            'northeast-quarter',
            'Northeast Quarter',
            'Mirrored north to south, then turned a quarter clockwise.',
            'Mirrored east to west and north to south, then turned a quarter clockwise.'
        ),
        (
            11,
            'northeast-half',
            'Northeast Half',
            'Mirrored north to south, then turned a half turn.',
            'Mirrored east to west and north to south, then turned a half turn.'
        ),
        (
            12,
            'northeast-three-quarter',
            'Northeast Three Quarter',
            'Mirrored north to south, then turned three quarters clockwise.',
            'Mirrored east to west and north to south, then turned three quarters clockwise.'
        ),
        (13, 'northwest', 'Northwest', 'Mirrored east to west and north to south.', 'Mirrored north to south.'),
        (
            14,
            'northwest-quarter',
            'Northwest Quarter',
            'Mirrored east to west and north to south, then turned a quarter clockwise.',
            'Mirrored north to south, then turned a quarter clockwise.'
        ),
        (
            15,
            'northwest-half',
            'Northwest Half',
            'Mirrored east to west and north to south, then turned a half turn.',
            'Mirrored north to south, then turned a half turn.'
        ),
        (
            16,
            'northwest-three-quarter',
            'Northwest Three Quarter',
            'Mirrored east to west and north to south, then turned three quarters clockwise.',
            'Mirrored north to south, then turned three quarters clockwise.'
        )
) as turning (rank, slug, "name", southeast, southwest)
left join (
    values
        ('a-latin', 'Also reads as the Greek Α (alpha).', 'northeast-half northwest-half southeast southwest'),
        ('a-latin', 'Also reads as the hangul ㅂ (bieup).', 'northeast northwest southeast-half southwest-half'),
        ('ain-final-arabic', 'Also reads as the final Arabic غ (ghain).', 'northeast-half southwest'),
        ('ain-initial-arabic', 'Also reads as the initial Arabic غ (ghain).', 'northeast-half southwest'),
        ('ain-isolated-arabic', 'Also reads as the isolated Arabic غ (ghain).', 'northeast-half southwest'),
        ('ain-medial-arabic', 'Also reads as the medial Arabic غ (ghain).', 'northeast-half southwest'),
        (
            'alef-final-arabic',
            'Also reads as the final Arabic أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above).',
            'northeast-half northwest-three-quarter southeast-quarter southwest'
        ),
        (
            'b-latin',
            'Also reads as the Greek Β (beta), the Greek Θ (theta), and the hanzi 日 (ri).',
            'northeast-half northeast northwest-half northwest southeast-half southeast southwest-half southwest'
        ),
        (
            'beh-final-arabic',
            'Also reads as the final Arabic ب (beh), ت (teh), and ث (theh).',
            'northeast-half southwest'
        ),
        (
            'beh-initial-arabic',
            'Also reads as the initial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above).',
            'northeast-half northwest-quarter southeast-three-quarter southwest'
        ),
        (
            'beh-isolated-arabic',
            'Also reads as the isolated Arabic ب (beh), ت (teh), and ث (theh).',
            'northeast-half northwest-half southeast southwest'
        ),
        (
            'beh-medial-arabic',
            'Also reads as the medial Arabic ب (beh), ت (teh), ث (theh), ن (noon), ي (yeh), and ئ (yeh with hamza above).',
            'northeast-half northwest-half southeast southwest'
        ),
        (
            'c-latin',
            'Also reads as the katakana コ (ko) and the Hebrew כ (kaf).',
            'northeast-half northwest southeast-half southwest'
        ),
        (
            'c-latin',
            'Also reads as the hanzi 匚 (fang) and the hangul ㄷ (digeut).',
            'northeast northwest-half southeast southwest-half'
        ),
        ('dal-final-arabic', 'Also reads as the final Arabic ذ (thal).', 'northeast-half southwest'),
        ('dal-isolated-arabic', 'Also reads as the isolated Arabic ذ (thal).', 'northeast-half southwest'),
        ('e-latin', 'Also reads as the katakana ヨ (yo).', 'northeast-half northwest southeast-half southwest'),
        (
            'e-latin',
            'Also reads as the Greek Ε (epsilon) and the hangul ㅌ (tieut).',
            'northeast northwest-half southeast southwest-half'
        ),
        (
            'e-latin',
            'Also reads as the hanzi 山 (shan).',
            'northeast-three-quarter northwest-quarter southeast-three-quarter southwest-quarter'
        ),
        ('feh-final-arabic', 'Also reads as the final Arabic ف (feh).', 'northeast-half southwest'),
        (
            'feh-initial-arabic',
            'Also reads as the initial Arabic ف (feh), ٯ (dotless qaf), and ق (qaf).',
            'northeast-half southwest'
        ),
        ('feh-isolated-arabic', 'Also reads as the isolated Arabic ف (feh).', 'northeast-half southwest'),
        (
            'feh-medial-arabic',
            'Also reads as the medial Arabic ف (feh), ٯ (dotless qaf), and ق (qaf).',
            'northeast-half southwest'
        ),
        (
            'h-latin',
            'Also reads as the Greek Η (eta) and the hangul ㅐ (ae).',
            'northeast-half northeast northwest-half northwest southeast-half southeast southwest-half southwest'
        ),
        (
            'h-latin',
            'Also reads as the hanzi 工 (gong) and the katakana エ (e).',
            'northeast-quarter northeast-three-quarter northwest-quarter northwest-three-quarter southeast-quarter southeast-three-quarter southwest-quarter southwest-three-quarter'
        ),
        ('hah-final-arabic', 'Also reads as the final Arabic ج (jeem) and خ (khah).', 'northeast-half southwest'),
        (
            'hah-initial-arabic',
            'Also reads as the initial Arabic ج (jeem) and خ (khah).',
            'northeast northeast-half southwest southwest-half'
        ),
        ('hah-isolated-arabic', 'Also reads as the isolated Arabic ج (jeem) and خ (khah).', 'northeast-half southwest'),
        ('hah-medial-arabic', 'Also reads as the medial Arabic ج (jeem) and خ (khah).', 'northeast-half southwest'),
        (
            'heh-final-arabic',
            'Also reads as the final Arabic ة (teh marbuta).',
            'northeast-half northwest southeast-half southwest'
        ),
        (
            'i-latin',
            'Also reads as the Greek Ι (iota), the hangul ㅣ (i), the Hebrew ו (vav), the Hebrew ן (final nun), and the isolated Arabic ا (alef), أ (alef with hamza above), إ (alef with hamza below), and آ (alef with madda above).',
            'northeast-half northeast northwest-half northwest southeast-half southeast southwest-half southwest'
        ),
        (
            'i-latin',
            'Also reads as the hangul ㅡ (eu) and the hanzi 一 (yi).',
            'northeast-quarter northeast-three-quarter northwest-quarter northwest-three-quarter southeast-quarter southeast-three-quarter southwest-quarter southwest-three-quarter'
        ),
        ('kieuk-hangul', 'Also reads as the katakana ヒ (hi).', 'northwest southeast-half'),
        (
            'l-latin',
            'Also reads as the Greek Γ (gamma).',
            'northeast northwest-three-quarter southeast-quarter southwest-half'
        ),
        (
            'l-latin',
            'Also reads as the hangul ㄱ (giyeok) and the Hebrew ר (resh).',
            'northeast-quarter northwest southeast-half southwest-three-quarter'
        ),
        (
            'l-latin',
            'Also reads as the hangul ㄴ (nieun).',
            'northeast-three-quarter northwest-half southeast southwest-quarter'
        ),
        ('m-latin', 'Also reads as the Greek Μ (mu).', 'northeast-half northwest-half southeast southwest'),
        ('n-latin', 'Also reads as the Greek Ν (nu).', 'northwest-half northwest southeast-half southeast'),
        ('noon-final-arabic', 'Also reads as the final Arabic ن (noon).', 'northeast-half southwest'),
        (
            'noon-isolated-arabic',
            'Also reads as the isolated Arabic ن (noon).',
            'northeast-half northwest-half southeast southwest'
        ),
        (
            'o-latin',
            'Also reads as the Greek Ο (omicron), the katakana ロ (ro), the hanzi 口 (kou), the hangul ㅁ (mieum), the Hebrew ם (final mem), and the isolated Arabic ه (heh) and ة (teh marbuta).',
            'northeast-half northeast northeast-quarter northeast-three-quarter northwest-half northwest northwest-quarter northwest-three-quarter southeast-half southeast southeast-quarter southeast-three-quarter southwest-half southwest southwest-quarter southwest-three-quarter'
        ),
        (
            'phi-greek',
            'Also reads as the hanzi 中 (zhong).',
            'northeast northeast-half northwest northwest-half southeast southeast-half southwest southwest-half'
        ),
        (
            'pieup-hangul',
            'Also reads as the hangul ㅒ (yae).',
            'northeast-quarter northeast-three-quarter northwest-quarter northwest-three-quarter southeast-quarter southeast-three-quarter southwest-quarter southwest-three-quarter'
        ),
        ('qaf-final-arabic', 'Also reads as the final Arabic ق (qaf).', 'northeast-half southwest'),
        ('qaf-isolated-arabic', 'Also reads as the isolated Arabic ق (qaf).', 'northeast-half southwest'),
        (
            'reh-final-arabic',
            'Also reads as the final Arabic ز (zain).',
            'northeast-half northwest-quarter southeast-three-quarter southwest'
        ),
        (
            'reh-isolated-arabic',
            'Also reads as the isolated Arabic ز (zain).',
            'northeast northeast-half southwest southwest-half'
        ),
        ('rho-greek', 'Also reads as the Latin d.', 'northwest southeast-half'),
        ('rho-greek', 'Also reads as the Latin P and the isolated Arabic م (meem).', 'northwest-half southeast'),
        ('sad-final-arabic', 'Also reads as the final Arabic ض (dad).', 'northeast-half southwest'),
        ('sad-initial-arabic', 'Also reads as the initial Arabic ض (dad).', 'northeast-half southwest'),
        ('sad-isolated-arabic', 'Also reads as the isolated Arabic ض (dad).', 'northeast-half southwest'),
        ('sad-medial-arabic', 'Also reads as the medial Arabic ض (dad).', 'northeast-half southwest'),
        ('seen-final-arabic', 'Also reads as the final Arabic ش (sheen).', 'northeast-half southwest'),
        ('seen-initial-arabic', 'Also reads as the initial Arabic ش (sheen).', 'northeast-half southwest'),
        ('seen-isolated-arabic', 'Also reads as the isolated Arabic ش (sheen).', 'northeast-half southwest'),
        (
            'seen-medial-arabic',
            'Also reads as the medial Arabic ش (sheen).',
            'northeast-half northwest-half southeast southwest'
        ),
        (
            't-latin',
            'Also reads as the Greek Τ (tau), the hanzi 丁 (ding), and the hangul ㅜ (u).',
            'northeast-half northwest-half southeast southwest'
        ),
        ('t-latin', 'Also reads as the hangul ㅗ (o).', 'northeast northwest southeast-half southwest-half'),
        (
            't-latin',
            'Also reads as the katakana ト (to) and the hangul ㅏ (a).',
            'northeast-quarter northwest-quarter southeast-three-quarter southwest-three-quarter'
        ),
        (
            't-latin',
            'Also reads as the hangul ㅓ (eo).',
            'northeast-three-quarter northwest-three-quarter southeast-quarter southwest-quarter'
        ),
        (
            'tah-final-arabic',
            'Also reads as the final Arabic ظ (zah).',
            'northeast-half northwest-three-quarter southeast-quarter southwest'
        ),
        ('tah-initial-arabic', 'Also reads as the initial Arabic ظ (zah).', 'northeast-half southwest'),
        ('tah-isolated-arabic', 'Also reads as the isolated Arabic ظ (zah).', 'northeast-half southwest'),
        ('tah-medial-arabic', 'Also reads as the medial Arabic ظ (zah).', 'northeast-half southwest'),
        ('tu-soil-hanzi', 'Also reads as the hanzi 士 (shi).', 'northeast-half northwest-half southeast southwest'),
        ('u-latin', 'Also reads as the hanzi 凵 (kan).', 'northeast-half northwest-half southeast southwest'),
        (
            'u-latin',
            'Also reads as the Greek Π (pi) and the Hebrew ח (het).',
            'northeast northwest southeast-half southwest-half'
        ),
        ('waw-final-arabic', 'Also reads as the final Arabic ؤ (waw with hamza above).', 'northeast-half southwest'),
        (
            'waw-isolated-arabic',
            'Also reads as the isolated Arabic ؤ (waw with hamza above).',
            'northeast-half southwest'
        ),
        (
            'x-latin',
            'Also reads as the Greek Χ (chi) and the hanzi 十 (shi).',
            'northeast-half northeast northeast-quarter northeast-three-quarter northwest-half northwest northwest-quarter northwest-three-quarter southeast-half southeast southeast-quarter southeast-three-quarter southwest-half southwest southwest-quarter southwest-three-quarter'
        ),
        ('y-latin', 'Also reads as the Greek Υ (upsilon).', 'northeast-half northwest-half southeast southwest'),
        (
            'yeh-final-arabic',
            'Also reads as the final Arabic ي (yeh) and ئ (yeh with hamza above).',
            'northeast-half southwest'
        ),
        (
            'yeh-isolated-arabic',
            'Also reads as the isolated Arabic ي (yeh) and ئ (yeh with hamza above).',
            'northeast-half southwest'
        ),
        ('yu-katakana', 'Also reads as the Hebrew ב (bet).', 'northwest-half southeast'),
        (
            'z-latin',
            'Also reads as the Greek Ζ (zeta) and the hangul ㄹ (rieul).',
            'northwest-half northwest southeast-half southeast'
        )
) as reading (form, sentence, turnings)
    on form.slug = reading.form and turning.slug = any(string_to_array(reading.turnings, ' '));

insert into
    meanderaw.attributes
    (slug, "name", note, rank, parent_id, section, value_type, is_groupable)
select
    form.slug,
    form."name",
    form.note,
    form.rank,
    root.id,
    form.script,
    'category' as value_type,
    TRUE as is_groupable
from letter_forms as form
inner join meanderaw.attributes as root on root.slug = 'letters'
where exists (
    select from letter_turnings as turning
    inner join meanderaw.attributes as held on turning.old_slug = held.slug
    where turning.form_slug = form.slug
);

create temporary table kept_turnings on commit drop as
select distinct on (field.id)
    turning.slug,
    turning."name",
    turning.note,
    turning.rank,
    form.id as form_id,
    field.id as field_id,
    coalesce(counted.id, field.id) as id
from letter_turnings as turning
inner join meanderaw.attributes as field on turning.old_slug = field.slug
inner join meanderaw.attributes as form on turning.form_slug = form.slug
left join meanderaw.attributes as counted on field.id = counted.parent_id
order by field.id, counted."value";

create temporary table counted_values on commit drop as
select
    counted.id,
    kept.id as turning_id
from kept_turnings as kept
inner join meanderaw.attributes as counted on kept.field_id = counted.parent_id
where counted.id <> kept.id;

analyze counted_values;

insert into meanderaw.meander_attributes (meander_id, attribute_id)
select
    link.meander_id,
    counted.turning_id
from meanderaw.meander_attributes as link
inner join counted_values as counted on link.attribute_id = counted.id
order by link.meander_id, counted.turning_id
on conflict do nothing;

delete from meanderaw.meander_attributes as link
using counted_values as counted
where link.attribute_id = counted.id;

update meanderaw.attributes as moved
set
    slug = kept.slug, "name" = kept."name", note = kept.note, rank = kept.rank,
    parent_id = kept.form_id, section = NULL, value_type = NULL, "value" = NULL,
    is_groupable = FALSE, is_sortable = FALSE
from kept_turnings as kept
where moved.id = kept.id;

delete from meanderaw.attributes
where id in (
    select id from counted_values
    union all
    select field_id from kept_turnings
    where field_id <> id
);

update meanderaw.attributes
set note = 'The letters of several scripts drawn in a meander, and which way each is turned.'
where slug = 'letters';
