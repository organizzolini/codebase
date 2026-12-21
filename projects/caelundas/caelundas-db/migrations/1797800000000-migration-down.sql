set local lock_timeout = '10s';

set local statement_timeout = '5min';

update tags set is_filterable = false
where
    "key" in (
        'aspect_simple_minor',
        'aspect_simple_specialty',
        'aspect_compound_triple',
        'aspect_compound_quadruple',
        'aspect_compound_quintuple',
        'aspect_compound_sextuple',
        'aspect_compound_stellium',
        'aspect_compound_focal-body',
        'body_luminary',
        'body_planet',
        'body_asteroid',
        'body_point'
    );
