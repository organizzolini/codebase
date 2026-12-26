set local lock_timeout = '10s';

set local statement_timeout = '5min';

delete from calendar_event_tags as link using tags as body, calendar_event_tags as other, tags as typed
where
    body.id = link.tag_id
    and body."key" in ('body_sun', 'body_moon', 'body-type_luminary')
    and other.calendar_event_id = link.calendar_event_id
    and typed.id = other.tag_id
    and typed."key" in (
        'event-type_solar-day',
        'event-type_twilight',
        'event-type_solar-year',
        'event-type_solar-apsis',
        'event-type_lunar-day',
        'event-type_lunar-phase',
        'event-type_lunar-apsis',
        'event-type_eclipse'
    );
