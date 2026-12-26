set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table meanderaw.attributes add column default_value double precision, add column value_type text;

alter table meanderaw_analytical.attributes add column default_value double precision;

alter table meanderaw_analytical.attributes add column value_type text;

insert into
    meanderaw.attributes
    (slug, "name", note, rank, is_filterable, is_selectable)
select
    root.slug,
    root."name",
    root.note,
    root.rank,
    FALSE as is_filterable,
    FALSE as is_selectable
from (
    values
        ('size', 'Size', 'How many rows and columns a meander''s drawing has.', 1),
        (
            'drawn-lines',
            'Lines',
            'How much ink a meander draws, which way its edges run and how long they run straight.',
            2
        ),
        ('corners-and-turns', 'Corners and turns', 'Where a meander''s lines turn, and how often.', 3),
        ('junctions-and-ends', 'Junctions and ends', 'Where a meander''s lines fork, cross or stop.', 4),
        ('pieces', 'Pieces', 'The separate pieces, loops and rectangles a meander''s drawing holds.', 5),
        ('repeating', 'Repeating', 'How a meander''s drawing meets its borders and carries on into the next tile.', 6),
        ('patterns', 'Patterns', 'The named patterns, comparisons and traits a meander shows.', 7),
        ('letters', 'Letters', 'How many times each letter of several scripts is drawn in a meander.', 8)
) as root (slug, "name", note, rank)
where exists (select from meanderaw.attributes);

update meanderaw.attributes as moved
set
    parent_id = root.id,
    rank = array_position(listed.slugs, moved.slug::text),
    section = NULL,
    value_type = case when root.slug = 'patterns' then 'category' else 'number' end,
    default_value = case when moved.slug = 'rows' then 4 end
from (
    values
        ('size', array['rows', 'columns', 'unit-columns']),
        ('drawn-lines', array[
            'ink-point-count', 'dot-count', 'density', 'edge-count',
            'north-edge-count', 'east-edge-count', 'south-edge-count', 'west-edge-count',
            'double-horizontal-edge-count', 'double-vertical-edge-count',
            'longest-horizontal-run-length', 'longest-vertical-run-length'
        ]),
        ('corners-and-turns', array[
            'corner-count', 'north-east-corner-count', 'south-east-corner-count',
            'south-west-corner-count', 'north-west-corner-count', 'inflection-count',
            'total-turn-count', 'max-monotonic-turn-length', 'tightest-turn-count'
        ]),
        ('junctions-and-ends', array[
            'fork-count', 'north-fork-count', 'east-fork-count', 'south-fork-count',
            'west-fork-count', 'cross-count', 'free-end-count'
        ]),
        ('pieces', array[
            'betti-number-0-count', 'betti-number-1-count', 'embedded-u-count',
            'horizontal-rectangle-count', 'vertical-rectangle-count'
        ]),
        ('repeating', array[
            'top-border-touch-count', 'bottom-border-touch-count', 'tile-crossing-count',
            'tile-crossing-component-delta-count', 'tile-crossing-cycle-count'
        ]),
        ('patterns', array['pattern', 'comparison', 'trait'])
) as listed (root, slugs)
inner join meanderaw.attributes as root on listed.root = root.slug
where moved.slug = any(listed.slugs);

update meanderaw.attributes as moved
set parent_id = root.id, rank = letter.rank, value_type = 'number'
from (
    select
        id,
        row_number() over (order by rank, slug) as rank
    from meanderaw.attributes
    where
        parent_id is NULL
        and section in ('Arabic', 'Greek', 'Hangul', 'Hanzi', 'Hebrew', 'Katakana', 'Latin')
) as letter, meanderaw.attributes as root
where root.slug = 'letters' and moved.id = letter.id;

alter table meanderaw.attributes add constraint attributes_value_type check (
    value_type is NULL or (value_type in ('category', 'number') and parent_id is not NULL)
) not valid;

alter table meanderaw.attributes validate constraint "attributes_value_type";

comment on column meanderaw.attributes.default_value is 'The number a required filter on it starts at';

comment on column meanderaw.attributes.value_type is 'The kind of values an attribute holds: category or number';
