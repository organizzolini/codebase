set local lock_timeout = '10min';

set local statement_timeout = '15min';

select pg_advisory_xact_lock(hashtext('caelundas_analytical'));

set local lock_timeout = '45s';

set constraints all immediate;

set constraints all deferred;

drop view caelundas_analytical.tags,
caelundas_analytical.tag_edges,
caelundas_analytical.tag_trees,
caelundas_analytical.calendar_event_tags;

alter view caelundas_analytical.attribute_trees_source rename to tag_trees_source;

do $$ DECLARE index_name name; BEGIN
  FOR index_name IN SELECT c.relname FROM pg_index AS i INNER JOIN pg_class AS c ON c.oid = i.indexrelid
    WHERE i.indrelid = 'caelundas_analytical.calendar_event_attributes'::regclass LOOP
    EXECUTE format('ALTER INDEX caelundas_analytical.%I RENAME TO %I', index_name,
      replace(index_name, 'calendar_event_attributes', 'calendar_event_tags'));
  END LOOP;
END $$;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-column
alter table caelundas_analytical.calendar_event_attributes rename column attribute_id to tag_id;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
alter table caelundas_analytical.calendar_event_attributes rename to calendar_event_tags;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
alter table caelundas_analytical.attribute_trees rename to tag_trees;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
alter table caelundas_analytical.attribute_edges rename to tag_edges;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
alter table caelundas_analytical.attributes rename to tags;

drop view tags, tag_edges, tag_trees, calendar_event_tags;

alter function attributes_root_guard() rename to tags_root_guard;

alter function attribute_edges_guard() rename to tag_edges_guard;

alter table attributes rename constraint "attributes_root_guard" to "tags_root_guard";

alter trigger attributes_root_guard on attributes rename to tags_root_guard;

alter trigger attribute_edges_guard on attribute_edges rename to tag_edges_guard;

alter index calendar_event_attributes_attribute_id_calendar_event_id
rename to calendar_event_tags_tag_id_calendar_event_id;

alter index attribute_trees_descendant_id rename to tag_trees_descendant_id;

alter index attribute_trees_ancestor_id_descendant_id rename to tag_trees_ancestor_id_descendant_id;

alter index attribute_edges_target_node rename to tag_edges_target_node;

alter index attribute_edges_source_node rename to tag_edges_source_node;

alter index attributes_natural_key rename to tags_natural_key;

alter index attributes_slug rename to tags_slug;

alter table calendar_event_attributes
rename constraint "calendar_event_attributes_attribute_id_not_null" to "calendar_event_tags_tag_id_not_null";

alter table calendar_event_attributes
rename constraint "calendar_event_attributes_calendar_event_id_not_null"
to "calendar_event_tags_calendar_event_id_not_null";

alter table attribute_edges
rename constraint "attribute_edges_target_node_not_null" to "tag_edges_target_node_not_null";

alter table attribute_edges
rename constraint "attribute_edges_source_node_not_null" to "tag_edges_source_node_not_null";

alter table attributes rename constraint "attributes_slug_not_null" to "tags_slug_not_null";

alter table attributes rename constraint "attributes_rank_not_null" to "tags_rank_not_null";

alter table attributes rename constraint "attributes_name_not_null" to "tags_name_not_null";

alter table attributes rename constraint "attributes_key_not_null" to "tags_key_not_null";

alter table attributes rename constraint "attributes_is_sortable_not_null" to "tags_is_sortable_not_null";

alter table attributes rename constraint "attributes_is_selectable_not_null" to "tags_is_selectable_not_null";

alter table attributes rename constraint "attributes_is_groupable_not_null" to "tags_is_groupable_not_null";

alter table attributes rename constraint "attributes_is_filterable_not_null" to "tags_is_filterable_not_null";

alter table attributes rename constraint "attributes_is_default_group_not_null" to "tags_is_default_group_not_null";

alter table attributes rename constraint "attributes_updated_at_not_null" to "tags_updated_at_not_null";

alter table attributes rename constraint "attributes_created_at_not_null" to "tags_created_at_not_null";

alter table attributes rename constraint "attributes_id_not_null" to "tags_id_not_null";

alter table calendar_event_attributes
rename constraint "FK_ffe08d2193b11653d19fb53b076" to "FK_6f0520ed07726fe729a882a6928";

alter table calendar_event_attributes
rename constraint "FK_d9fc7e78d445a81af0bab13e97a" to "FK_146237171c57f84a0ff62036294";

alter table attribute_edges rename constraint "FK_1e8a430410b7b336a3801c9a404" to "FK_4ebc4574b20762da23f596a8303";

alter table attribute_edges rename constraint "FK_8387c99283a014e096643ce21b4" to "FK_57008c88a60a908ca4b8bbf5807";

alter table calendar_event_attributes
rename constraint "PK_5352ea51b0089f7afc3121f9a7a" to "PK_e9cd6a8835a055d90f7d2df0ed7";

alter table attribute_edges rename constraint "PK_7c201cc8380675fa0caaea4603d" to "PK_tag_edges";

alter table attributes rename constraint "PK_32216e2e61830211d3a5d7fa72c" to "PK_e7dc17249a1148a1970748eda99";

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-column
alter table calendar_event_attributes rename column attribute_id to tag_id;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
alter table calendar_event_attributes rename to calendar_event_tags;

alter materialized view attribute_trees rename to tag_trees;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
alter table attribute_edges rename to tag_edges;

-- A revert goes with the previous release, which reads the old name.
-- squawk-ignore renaming-table
alter table attributes rename to tags;

drop view caelundas_analytical.calendar_event_attributes_source;

create view caelundas_analytical.calendar_event_tags_source as
select
    link.calendar_event_id,
    link.tag_id,
    calendar_event."start"
from caelundas.calendar_event_tags as link
inner join caelundas.calendar_events as calendar_event on link.calendar_event_id = calendar_event.id;

create or replace function tag_edges_guard() returns trigger language plpgsql as $$
BEGIN IF NEW.source_node = NEW.target_node OR EXISTS (WITH RECURSIVE below AS (SELECT NEW.target_node AS id
  UNION
  SELECT e.target_node
  FROM below AS b
  INNER JOIN tag_edges AS e ON e.source_node = b.id)
  SELECT 1
  FROM below
  WHERE id = NEW.source_node)
  THEN RAISE check_violation
    USING MESSAGE = format('tag edge %s to %s would make the tag graph cyclic',
    NEW.source_node, NEW.target_node); END IF;
  IF EXISTS (SELECT 1
  FROM tag_edges AS e
  INNER JOIN tags AS sibling ON sibling.id = e.target_node
  INNER JOIN tags AS child ON child.id = NEW.target_node
  WHERE e.source_node = NEW.source_node
  AND e.target_node <> NEW.target_node
  AND (sibling.name = child.name OR sibling.slug = child.slug))
  THEN RAISE unique_violation
    USING MESSAGE = format('tag %s has a sibling with the same name or slug under %s',
    NEW.target_node, NEW.source_node); END IF;
  RETURN NEW; END
$$;

create or replace function tags_root_guard() returns trigger language plpgsql as $$
BEGIN
  IF NOT EXISTS (SELECT 1
  FROM tag_edges
  WHERE target_node = NEW.id)
  AND EXISTS (SELECT 1
  FROM tags AS other
  WHERE other.id <> NEW.id
  AND (other.name = NEW.name OR other.slug = NEW.slug)
  AND NOT EXISTS (SELECT 1
  FROM tag_edges
  WHERE target_node = other.id))
  THEN RAISE unique_violation
    USING MESSAGE = format('tag %s shares its name or slug with another root',
    NEW.id); END IF;
  RETURN NULL; END
$$;

update caelundas.typeorm_metadata set "name" = 'tag_trees', "value" = 'with recursive walk as (
    select id as ancestor_id, id as descendant_id from tags
    union
    select w.ancestor_id, e.target_node
    from walk as w
    inner join tag_edges as e on e.source_node = w.descendant_id
)
select ancestor_id, descendant_id from walk'
where "type" = 'MATERIALIZED_VIEW' and "name" = 'attribute_trees';

insert into caelundas_analytical.ingest_changes default values;
