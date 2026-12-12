set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table candidate_parts drop constraint "candidate_parts_affix";
alter table candidate_parts drop constraint "candidate_parts_root";
drop index sempientor.candidate_parts_affix_id;
drop index sempientor.candidate_parts_root_id;
alter table candidate_parts drop constraint "candidate_parts_root_or_affix";

alter table candidate_parts add morpheme_id uuid;
update candidate_parts set morpheme_id = root_id
where root_id is not NULL;

insert into morphemes (id, "language", form, kind)
select distinct on (a."language", a.form, a.kind)
    a.id,
    a."language",
    a.form,
    a.kind::text::sempientor.morpheme_kind
from candidate_parts as p
inner join affixes as a on p.affix_id = a.id
order by a."language", a.form, a.kind, a.id on conflict do nothing;

update candidate_parts p set morpheme_id = m.id
from affixes as a
inner join morphemes as m on a."language" = m."language" and a.form = m.form and m.kind::text = a.kind::text
where a.id = p.affix_id;

alter table candidate_parts drop column affix_id;
alter table candidate_parts drop column root_id;
alter table candidate_parts add constraint candidate_parts_morpheme_id_required check (
    morpheme_id is not NULL
) not valid;
alter table candidate_parts validate constraint "candidate_parts_morpheme_id_required";
alter table candidate_parts alter column morpheme_id set not null;
alter table candidate_parts drop constraint "candidate_parts_morpheme_id_required";

create index candidate_parts_morpheme_id on candidate_parts (morpheme_id);
alter table candidate_parts add constraint "FK_5e16a346b798e6cfae44023407f" foreign key (
    morpheme_id
) references morphemes (id) on delete restrict on update no action;

comment on table candidate_parts is 'One morpheme of a candidate and the sense applied, in word order';
comment on column candidate_parts.candidate_id is 'The candidate this morpheme composes';
comment on column candidate_parts.morpheme_id is 'The morpheme occupying this place';
comment on column candidate_parts."position" is 'Zero-based place of the morpheme in word order';
