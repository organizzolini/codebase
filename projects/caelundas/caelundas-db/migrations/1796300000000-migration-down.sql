set local lock_timeout = '10s';

set local statement_timeout = '5min';

delete from dimension_edges
where source_node = '01a215c3-1000-7000-8000-000000000006' and target_node = '01a215c3-1000-7000-8000-000000000004';

insert into dimensions (id, slug, "name", icon, note, rank) values (
    '01a215c3-1000-7000-8000-000000000005', 'quarter', 'Quarter', 'calendar-fold', 'One quarter of local days.', 0
);

insert into "groups" (id, slug, "name", icon, note, rank) values (
    '01a215c3-1002-7000-8000-000000000005', 'quarter', 'Quarter', 'calendar-fold', 'One quarter.', 0
);

insert into group_dimensions (group_id, dimension_id) values (
    '01a215c3-1002-7000-8000-000000000005', '01a215c3-1000-7000-8000-000000000005'
);

insert into dimension_edges (source_node, target_node) values (
    '01a215c3-1000-7000-8000-000000000006', '01a215c3-1000-7000-8000-000000000005'
),
('01a215c3-1000-7000-8000-000000000005', '01a215c3-1000-7000-8000-000000000004');
