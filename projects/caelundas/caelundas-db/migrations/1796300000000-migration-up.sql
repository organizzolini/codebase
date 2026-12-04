set local lock_timeout = '10s';

set local statement_timeout = '5min';

-- A span of ninety-one days to a year is now a month tag, and the quarter duration tag goes with its filters and facts.
insert into calendar_event_tags (calendar_event_id, tag_id)
select
    et.calendar_event_id,
    months.id
from calendar_event_tags as et
inner join tags as quarters on et.tag_id = quarters.id
inner join tag_edges as quarter_edges on quarters.id = quarter_edges.target_node
inner join tags as progressive on quarter_edges.source_node = progressive.id
inner join tag_edges as month_edges on progressive.id = month_edges.source_node
inner join tags as months on month_edges.target_node = months.id
where quarters."name" = 'Quarters' and progressive."name" = 'Progressive' and months."name" = 'Months'
on conflict do nothing;

delete from tags as quarters
using tag_edges as quarter_edges, tags as progressive
where
    quarters."name" = 'Quarters'
    and quarters.id = quarter_edges.target_node
    and quarter_edges.source_node = progressive.id
    and progressive."name" = 'Progressive';

delete from filters
where group_id in (
    select id from "groups"
    where slug = 'quarter'
);

delete from "groups"
where slug = 'quarter';

delete from dimensions
where slug = 'quarter';

insert into dimension_edges (source_node, target_node) values (
    '01a215c3-1000-7000-8000-000000000006', '01a215c3-1000-7000-8000-000000000004'
);
