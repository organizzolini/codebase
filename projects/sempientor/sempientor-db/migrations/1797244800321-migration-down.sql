set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table morphemization_parts drop constraint "morphemization_parts_affix";
alter table morphemization_parts drop constraint "morphemization_parts_root";
drop index sempientor.morphemization_parts_affix_id;
drop index sempientor.morphemization_parts_root_id;
alter table morphemization_parts drop constraint "morphemization_parts_root_or_affix";

alter table morphemization_parts add morpheme_id uuid;
update morphemization_parts set morpheme_id = root_id
where root_id is not NULL;

insert into morphemes (id, "language", form, kind)
select distinct on (a."language", a.form, a.kind)
    a.id,
    a."language",
    a.form,
    a.kind::text::sempientor.morpheme_kind
from morphemization_parts as p
inner join affixes as a on p.affix_id = a.id
order by a."language", a.form, a.kind, a.id on conflict do nothing;

update morphemization_parts p set morpheme_id = m.id
from affixes as a
inner join morphemes as m on a."language" = m."language" and a.form = m.form and m.kind::text = a.kind::text
where a.id = p.affix_id;

alter table morphemization_parts drop column affix_id;
alter table morphemization_parts drop column root_id;
alter table morphemization_parts add constraint morphemization_parts_morpheme_id_required check (
    morpheme_id is not NULL
) not valid;
alter table morphemization_parts validate constraint "morphemization_parts_morpheme_id_required";
alter table morphemization_parts alter column morpheme_id set not null;
alter table morphemization_parts drop constraint "morphemization_parts_morpheme_id_required";

create index morphemization_parts_morpheme_id on morphemization_parts (morpheme_id);
create unique index morphemization_parts_id_morpheme on morphemization_parts (id, morpheme_id);
alter table morphemization_parts add constraint "FK_42d77a943cc0cd7daa6c0a86979" foreign key (
    morpheme_id
) references morphemes (id) on delete restrict on update no action;

comment on table morphemization_parts is 'One morpheme of a morphemization, at its place in word order';
comment on column morphemization_parts.morpheme_id is 'The morpheme occupying this place';
