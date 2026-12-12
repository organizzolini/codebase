set local lock_timeout = '10s';

set local statement_timeout = '5min';

insert into affixes ("language", form, kind, attested)
select
    m."language",
    m.form,
    m.kind::text::sempientor.affix_kind as kind,
    true as attested
from morphemes as m
where m.kind in ('prefix', 'suffix')
order by m."language", m.form, m.kind on conflict ("language", form, kind) do update
    set attested = true, updated_at = now() where not affixes.attested;

alter table morphemization_parts add affix_id uuid; alter table morphemization_parts add root_id uuid;

update morphemization_parts p set affix_id = a.id
from morphemes as m
inner join affixes as a on m."language" = a."language" and m.form = a.form and a.kind::text = m.kind::text
where m.id = p.morpheme_id and m.kind in ('prefix', 'suffix');

update morphemization_parts set root_id = morpheme_id
where affix_id is null;

alter table morphemization_parts drop column morpheme_id;

update candidate_parts p set affix_id = a.id, root_id = null
from morphemes as m
inner join affixes as a on m."language" = a."language" and m.form = a.form and a.kind::text = m.kind::text
where m.id = p.root_id and m.kind in ('prefix', 'suffix');

delete from morphemes
where kind in ('prefix', 'suffix');

alter table morphemization_parts add constraint morphemization_parts_root_or_affix check (
    (root_id is null) <> (affix_id is null)
) not valid;
alter table morphemization_parts validate constraint "morphemization_parts_root_or_affix";

create index morphemization_parts_affix_id on morphemization_parts (affix_id);
create index morphemization_parts_root_id on morphemization_parts (root_id);
alter table morphemization_parts add constraint morphemization_parts_affix foreign key (affix_id) references affixes (
    id
) on delete restrict on update no action;
alter table morphemization_parts add constraint morphemization_parts_root foreign key (root_id) references morphemes (
    id
) on delete restrict on update no action;

comment on table morphemization_parts is 'One root or affix of a morphemization, at its place in word order';
comment on column morphemization_parts.affix_id is 'A prefix or suffix, null for another morpheme';
comment on column morphemization_parts.root_id is 'A root, circumfix, infix or interfix, null for an affix';
