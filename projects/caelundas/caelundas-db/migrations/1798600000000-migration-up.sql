set local lock_timeout = '10s';

set local statement_timeout = '5min';

create temporary table event_bodies on commit drop as
select distinct
    link.calendar_event_id as event_id,
    added.tag_key
from (
    values
        ('event-type_solar-day', 'body_sun'),
        ('event-type_twilight', 'body_sun'),
        ('event-type_solar-year', 'body_sun'),
        ('event-type_solar-apsis', 'body_sun'),
        ('event-type_lunar-day', 'body_moon'),
        ('event-type_lunar-phase', 'body_moon'),
        ('event-type_lunar-apsis', 'body_moon'),
        ('event-type_eclipse', 'body_sun'),
        ('event-type_eclipse', 'body_moon')
) as kind (type_key, body_key)
inner join tags as typed on kind.type_key = typed."key"
inner join calendar_event_tags as link on typed.id = link.tag_id
cross join lateral (values (kind.body_key), ('body-type_luminary')) as added (tag_key);

do $$ DECLARE missing text; BEGIN
  SELECT string_agg(DISTINCT tag_key, ', ') INTO missing FROM "event_bodies" WHERE tag_key NOT IN (SELECT "key" FROM "tags");
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'no tag for: %', missing;
  END IF;
END $$;

insert into calendar_event_tags (calendar_event_id, tag_id)
select
    body.event_id,
    tag.id
from event_bodies as body
inner join tags as tag on body.tag_key = tag."key" on conflict do nothing;
