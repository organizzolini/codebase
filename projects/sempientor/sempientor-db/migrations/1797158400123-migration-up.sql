set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table candidate_parts add affix_id uuid; alter table candidate_parts add root_id uuid;

update candidate_parts p set affix_id = a.id from affixes as a
where a.id = p.morpheme_id;

update candidate_parts set root_id = morpheme_id
where affix_id is NULL;

alter table candidate_parts drop column morpheme_id;

alter table candidate_parts add constraint candidate_parts_root_or_affix check (
    (root_id is NULL) <> (affix_id is NULL)
) not valid;
alter table candidate_parts validate constraint "candidate_parts_root_or_affix";

create index candidate_parts_affix_id on candidate_parts (affix_id);
create index candidate_parts_root_id on candidate_parts (root_id);
alter table candidate_parts add constraint candidate_parts_affix foreign key (affix_id) references affixes (
    id
) on delete restrict on update no action;
alter table candidate_parts add constraint candidate_parts_root foreign key (root_id) references morphemes (
    id
) on delete restrict on update no action;

delete from morphemes m
where m.kind in (
    'prefix', 'suffix') and not exists (select 1 from morphemization_parts as z
where z.morpheme_id = m.id) and not exists (
    select 1 from candidate_parts as p
    where p.root_id = m.id
);

comment on table candidate_parts is 'One root or affix of a candidate and the sense applied, in word order';
comment on column candidate_parts.affix_id is 'The affix occupying this place, null for a root';
comment on column candidate_parts.candidate_id is 'The candidate this part composes';
comment on column candidate_parts."position" is 'Zero-based place of the part in word order';
comment on column candidate_parts.root_id is 'The root morpheme occupying this place, null for an affix';
