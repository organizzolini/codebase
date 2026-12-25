set local lock_timeout = '10min';

set local statement_timeout = '15min';

select pg_advisory_xact_lock(hashtext('caelundas_analytical'));

set local lock_timeout = '45s';

set constraints all immediate;

set constraints all deferred;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
alter table caelundas_analytical.tags rename to attributes;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
alter table caelundas_analytical.tag_edges rename to attribute_edges;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
alter table caelundas_analytical.tag_trees rename to attribute_trees;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
alter table caelundas_analytical.calendar_event_tags rename to calendar_event_attributes;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-column
alter table caelundas_analytical.calendar_event_attributes rename column tag_id to attribute_id;

do $$ DECLARE index_name name; BEGIN
  FOR index_name IN SELECT c.relname FROM pg_index AS i INNER JOIN pg_class AS c ON c.oid = i.indexrelid
    WHERE i.indrelid = 'caelundas_analytical.calendar_event_attributes'::regclass LOOP
    EXECUTE format('ALTER INDEX caelundas_analytical.%I RENAME TO %I', index_name,
      replace(index_name, 'calendar_event_tags', 'calendar_event_attributes'));
  END LOOP;
END $$;

alter view caelundas_analytical.tag_trees_source rename to attribute_trees_source;

create view caelundas_analytical.tags as
select
    id,
    created_at,
    created_by,
    updated_at,
    updated_by,
    icon,
    is_default_group,
    is_filterable,
    is_groupable,
    is_selectable,
    is_sortable,
    "key",
    "name",
    note,
    rank,
    slug,
    section
from caelundas_analytical.attributes;

create view caelundas_analytical.tag_edges as
select
    source_node,
    target_node
from caelundas_analytical.attribute_edges;

create view caelundas_analytical.tag_trees as
select
    ancestor_id,
    descendant_id
from caelundas_analytical.attribute_trees;

create view caelundas_analytical.calendar_event_tags as
select
    calendar_event_id,
    attribute_id as tag_id,
    "start"
from caelundas_analytical.calendar_event_attributes;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
alter table tags rename to attributes;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
alter table tag_edges rename to attribute_edges;

alter materialized view tag_trees rename to attribute_trees;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-table
alter table calendar_event_tags rename to calendar_event_attributes;

-- The old name stays readable as a view until #3992 drops it.
-- squawk-ignore renaming-column
alter table calendar_event_attributes rename column tag_id to attribute_id;

alter table attributes rename constraint "PK_e7dc17249a1148a1970748eda99" to "PK_32216e2e61830211d3a5d7fa72c";

alter table attribute_edges rename constraint "PK_tag_edges" to "PK_7c201cc8380675fa0caaea4603d";

alter table calendar_event_attributes
rename constraint "PK_e9cd6a8835a055d90f7d2df0ed7" to "PK_5352ea51b0089f7afc3121f9a7a";

alter table attribute_edges rename constraint "FK_57008c88a60a908ca4b8bbf5807" to "FK_8387c99283a014e096643ce21b4";

alter table attribute_edges rename constraint "FK_4ebc4574b20762da23f596a8303" to "FK_1e8a430410b7b336a3801c9a404";

alter table calendar_event_attributes
rename constraint "FK_146237171c57f84a0ff62036294" to "FK_d9fc7e78d445a81af0bab13e97a";

alter table calendar_event_attributes
rename constraint "FK_6f0520ed07726fe729a882a6928" to "FK_ffe08d2193b11653d19fb53b076";

alter table attributes rename constraint "tags_id_not_null" to "attributes_id_not_null";

alter table attributes rename constraint "tags_created_at_not_null" to "attributes_created_at_not_null";

alter table attributes rename constraint "tags_updated_at_not_null" to "attributes_updated_at_not_null";

alter table attributes rename constraint "tags_is_default_group_not_null" to "attributes_is_default_group_not_null";

alter table attributes rename constraint "tags_is_filterable_not_null" to "attributes_is_filterable_not_null";

alter table attributes rename constraint "tags_is_groupable_not_null" to "attributes_is_groupable_not_null";

alter table attributes rename constraint "tags_is_selectable_not_null" to "attributes_is_selectable_not_null";

alter table attributes rename constraint "tags_is_sortable_not_null" to "attributes_is_sortable_not_null";

alter table attributes rename constraint "tags_key_not_null" to "attributes_key_not_null";

alter table attributes rename constraint "tags_name_not_null" to "attributes_name_not_null";

alter table attributes rename constraint "tags_rank_not_null" to "attributes_rank_not_null";

alter table attributes rename constraint "tags_slug_not_null" to "attributes_slug_not_null";

alter table attribute_edges
rename constraint "tag_edges_source_node_not_null" to "attribute_edges_source_node_not_null";

alter table attribute_edges
rename constraint "tag_edges_target_node_not_null" to "attribute_edges_target_node_not_null";

alter table calendar_event_attributes
rename constraint "calendar_event_tags_calendar_event_id_not_null"
to "calendar_event_attributes_calendar_event_id_not_null";

alter table calendar_event_attributes
rename constraint "calendar_event_tags_tag_id_not_null" to "calendar_event_attributes_attribute_id_not_null";

alter index tags_slug rename to attributes_slug;

alter index tags_natural_key rename to attributes_natural_key;

alter index tag_edges_source_node rename to attribute_edges_source_node;

alter index tag_edges_target_node rename to attribute_edges_target_node;

alter index tag_trees_ancestor_id_descendant_id rename to attribute_trees_ancestor_id_descendant_id;

alter index tag_trees_descendant_id rename to attribute_trees_descendant_id;

alter index calendar_event_tags_tag_id_calendar_event_id
rename to calendar_event_attributes_attribute_id_calendar_event_id;

alter trigger tag_edges_guard on attribute_edges rename to attribute_edges_guard;

alter trigger tags_root_guard on attributes rename to attributes_root_guard;

alter table attributes rename constraint "tags_root_guard" to "attributes_root_guard";

alter function tag_edges_guard() rename to attribute_edges_guard;

alter function tags_root_guard() rename to attributes_root_guard;

drop view caelundas_analytical.calendar_event_tags_source;

create view caelundas_analytical.calendar_event_attributes_source as
select
    link.calendar_event_id,
    link.attribute_id,
    calendar_event."start"
from caelundas.calendar_event_attributes as link
inner join caelundas.calendar_events as calendar_event on link.calendar_event_id = calendar_event.id;

create or replace function attribute_edges_guard() returns trigger language plpgsql as $$
BEGIN IF NEW.source_node = NEW.target_node OR EXISTS (WITH RECURSIVE below AS (SELECT NEW.target_node AS id
  UNION
  SELECT e.target_node
  FROM below AS b
  INNER JOIN attribute_edges AS e ON e.source_node = b.id)
  SELECT 1
  FROM below
  WHERE id = NEW.source_node)
  THEN RAISE check_violation
    USING MESSAGE = format('attribute edge %s to %s would make the attribute graph cyclic',
    NEW.source_node, NEW.target_node); END IF;
  IF EXISTS (SELECT 1
  FROM attribute_edges AS e
  INNER JOIN attributes AS sibling ON sibling.id = e.target_node
  INNER JOIN attributes AS child ON child.id = NEW.target_node
  WHERE e.source_node = NEW.source_node
  AND e.target_node <> NEW.target_node
  AND (sibling.name = child.name OR sibling.slug = child.slug))
  THEN RAISE unique_violation
    USING MESSAGE = format('attribute %s has a sibling with the same name or slug under %s',
    NEW.target_node, NEW.source_node); END IF;
  RETURN NEW; END
$$;

create or replace function attributes_root_guard() returns trigger language plpgsql as $$
BEGIN
  IF NOT EXISTS (SELECT 1
  FROM attribute_edges
  WHERE target_node = NEW.id)
  AND EXISTS (SELECT 1
  FROM attributes AS other
  WHERE other.id <> NEW.id
  AND (other.name = NEW.name OR other.slug = NEW.slug)
  AND NOT EXISTS (SELECT 1
  FROM attribute_edges
  WHERE target_node = other.id))
  THEN RAISE unique_violation
    USING MESSAGE = format('attribute %s shares its name or slug with another root',
    NEW.id); END IF;
  RETURN NULL; END
$$;

update caelundas.typeorm_metadata set "name" = 'attribute_trees', "value" = 'with recursive walk as (
    select id as ancestor_id, id as descendant_id from attributes
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join attribute_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk'
where "type" = 'MATERIALIZED_VIEW' and "name" = 'tag_trees';

create view tags as
select
    id,
    created_at,
    created_by,
    updated_at,
    updated_by,
    icon,
    is_default_group,
    is_filterable,
    is_groupable,
    is_selectable,
    is_sortable,
    "name",
    note,
    rank,
    slug,
    "key",
    section
from attributes;

create view tag_edges as select
    source_node,
    target_node
from attribute_edges;

create view tag_trees as select
    ancestor_id,
    descendant_id
from attribute_trees;

create view calendar_event_tags as
select
    calendar_event_id,
    attribute_id as tag_id
from calendar_event_attributes;

insert into caelundas_analytical.ingest_changes default values;
