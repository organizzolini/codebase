set local lock_timeout = '10s';

set local statement_timeout = '5min';

delete from filters
where tag_id in (
    select t.id from tags as t
    where t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+' or t."key" in (
        select regexp_replace(s."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/')
        from tags as s
        where s."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'
    )
);

insert into calendar_event_tags (calendar_event_id, tag_id)
select
    et.calendar_event_id,
    m.id
from calendar_event_tags as et
inner join tags as t on et.tag_id = t.id
inner join tags as m on m."key" = substring(t."key" from '^planetary/synodic/(?:mercurian|venusian|martian)')
where t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+' on conflict do nothing;

update tags set is_filterable = true, is_sortable = false
where "key" in ('planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian');

with scoped as (
    select
        t.id,
        t."key",
        regexp_replace(t."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') as target_key
    from tags as t
    where t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'
),

candidates as (
    select
        id,
        "key",
        target_key
    from scoped
    union all
    select
        t.id,
        t."key",
        t."key" as target_key
    from tags as t
    where t."key" in (select s.target_key from scoped as s)
),

survivors as (
    select distinct on (target_key)
        target_key,
        id as survivor_id
    from candidates
    order by target_key asc, ("key" = target_key) desc, "key" collate "C" asc, id asc
)

insert into calendar_event_tags (calendar_event_id, tag_id) select
    et.calendar_event_id,
    s.survivor_id
from calendar_event_tags as et
inner join candidates as c on et.tag_id = c.id
inner join survivors as s on c.target_key = s.target_key
where c.id <> s.survivor_id on conflict do nothing;

with scoped as (
    select
        t.id,
        t."key",
        regexp_replace(t."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') as target_key
    from tags as t
    where t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'
),

candidates as (
    select
        id,
        "key",
        target_key
    from scoped
    union all
    select
        t.id,
        t."key",
        t."key" as target_key
    from tags as t
    where t."key" in (select s.target_key from scoped as s)
),

survivors as (
    select distinct on (target_key)
        target_key,
        id as survivor_id
    from candidates
    order by target_key asc, ("key" = target_key) desc, "key" collate "C" asc, id asc
)

delete from calendar_event_tags as et using candidates as c, survivors as s
where et.tag_id = c.id and c.target_key = s.target_key and c.id <> s.survivor_id;

with scoped as (
    select
        t.id,
        t."key",
        regexp_replace(t."key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/') as target_key
    from tags as t
    where t."key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+'
),

candidates as (
    select
        id,
        "key",
        target_key
    from scoped
    union all
    select
        t.id,
        t."key",
        t."key" as target_key
    from tags as t
    where t."key" in (select s.target_key from scoped as s)
),

survivors as (
    select distinct on (target_key)
        target_key,
        id as survivor_id
    from candidates
    order by target_key asc, ("key" = target_key) desc, "key" collate "C" asc, id asc
)

delete from tags as t using candidates as c, survivors as s
where t.id = c.id and c.target_key = s.target_key and c.id <> s.survivor_id;

update tags set "key" = regexp_replace("key", '^planetary/synodic/(mercurian|venusian|martian)/', 'planetary/synodic/')
where "key" ~ '^planetary/synodic/(mercurian|venusian|martian)/.+';

update tags set
    rank
    = case "key"
        when 'planetary/synodic/conjunction' then 4 when 'planetary/synodic/rise-and-set' then 5 when
            'planetary/synodic/visibility'
            then 6
        when 'planetary/synodic/widening' then 7 when 'planetary/synodic/elongation' then 8 when
            'planetary/synodic/brightest'
            then 9
        when 'planetary/synodic/opposition' then 10 when 'planetary/synodic/closing' then 11
    end
where
    "key" in (
        'planetary/synodic/conjunction',
        'planetary/synodic/rise-and-set',
        'planetary/synodic/visibility',
        'planetary/synodic/widening',
        'planetary/synodic/elongation',
        'planetary/synodic/brightest',
        'planetary/synodic/opposition',
        'planetary/synodic/closing'
    );

delete from tag_edges as e using tags as p, tags as c
where
    e.source_node = p.id
    and e.target_node = c.id
    and (
        p."key" in ('planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian')
        or (
            c."key" ~ '^planetary/synodic/[^/]+$'
            and c."key" not in (
                'planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian'
            )
            and p."key" <> 'planetary/synodic'
        )
    );

insert into tag_edges (source_node, target_node)
select
    p.id as source_node,
    c.id as target_node
from tags as c
inner join tags as p on regexp_replace(c."key", '/[^/]+$', '') = p."key"
where
    c."key" ~ '^planetary/synodic/.+'
    and c."key" not in ('planetary/synodic/mercurian', 'planetary/synodic/venusian', 'planetary/synodic/martian')
on conflict do nothing;

update tags set "key" = regexp_replace("key", '^sign/(element|modality|polarity)(/|$)', 'sign/zodiac/\1\2')
where "key" ~ '^sign/(element|modality|polarity)(/|$)' and exists (
    select 1 from tags as z
    where z."key" = 'sign/zodiac'
);

delete from tag_edges as e using tags as p, tags as c
where
    e.source_node = p.id
    and e.target_node = c.id
    and p."key" = 'sign'
    and c."key" in ('sign/zodiac/element', 'sign/zodiac/modality', 'sign/zodiac/polarity');

insert into tag_edges (source_node, target_node)
select
    p.id as source_node,
    c.id as target_node
from tags as c
inner join tags as p on p."key" = 'sign/zodiac'
where c."key" in ('sign/zodiac/element', 'sign/zodiac/modality', 'sign/zodiac/polarity') on conflict do nothing;

update tags set
    rank
    = case "key"
        when 'sign/dignity' then 3 when 'sign/zodiac/element' then 13 when 'sign/zodiac/modality' then 14 when
            'sign/zodiac/polarity'
            then 15
    end
where "key" in ('sign/dignity', 'sign/zodiac/element', 'sign/zodiac/modality', 'sign/zodiac/polarity');

refresh materialized view tag_trees;

refresh materialized view calendar_event_tag_sets;

update tags set "key" = replace("key", '/', '_');
