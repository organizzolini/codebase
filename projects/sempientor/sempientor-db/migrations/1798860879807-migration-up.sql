set local lock_timeout = '10s';

set local statement_timeout = '5min';

alter table semantic_gaps add form text;

comment on column semantic_gaps.form is 'The label of the cell: each axis with its bin out of its bins';

update semantic_gaps set
    form
    = (
        select
            string_agg(
                concat(
                    semantic_gaps.cell -> 'bounds' -> i.place ->> 'axis',
                    ':',
                    semantic_gaps.cell -> 'bounds' -> i.place ->> 'bin',
                    '/',
                    semantic_gaps.cell -> 'bounds' -> i.place ->> 'bins'
                ),
                ' | ' order by i.place
            )
        from generate_series(0, jsonb_array_length(semantic_gaps.cell -> 'bounds') - 1) as i (place)
    );

alter table semantic_gaps add constraint semantic_gaps_form_not_null not null form not valid;

alter table semantic_gaps validate constraint "semantic_gaps_form_not_null";

create unique index semantic_gaps_natural_key on semantic_gaps (survey_id, form);

alter table semantic_gaps add constraint semantic_gaps_natural_key unique using index semantic_gaps_natural_key;

drop index semantic_gaps_survey_id;
