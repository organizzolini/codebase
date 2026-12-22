-- Events per child of the Sign root, joining the events for the start window. The
-- psql variables window_from and window_to bound the start, half-open.
with root as (
    select id from benchmark_analytical.tags
    where slug = 'sign'
),

children as (
    select
        child.id,
        child."name"
    from benchmark_analytical.tag_edges as edge
    inner join benchmark_analytical.tags as child on edge.target_node = child.id
    where edge.source_node = (select root.id from root)
)

select
    child."name",
    count(distinct link.calendar_event_id) as events
from benchmark_analytical.calendar_events as ev
inner join benchmark_analytical.calendar_event_tags as link on ev.id = link.calendar_event_id
inner join benchmark_analytical.tag_trees as tree on link.tag_id = tree.descendant_id
inner join children as child on tree.ancestor_id = child.id
where ev."start" >= :'window_from' and ev."start" < :'window_to'
group by child."name"
order by child."name";
