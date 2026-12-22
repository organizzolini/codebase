set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table constellation_boundaries (
    first_constellation_id text not null,
    second_constellation_id text not null,
    "sequence" smallint not null,
    points jsonb not null,
    constraint "PK_b18e807b5243665ac6700c46f5f" primary key (
        first_constellation_id, second_constellation_id, "sequence"
    )
);

create index constellation_boundaries_first_constellation_id on constellation_boundaries (first_constellation_id);

create index constellation_boundaries_second_constellation_id on constellation_boundaries (
    second_constellation_id
);

alter table constellation_boundaries add constraint "FK_985b209e6f84dbafd42c4197f43" foreign key (
    first_constellation_id
) references constellations (designation) on delete cascade on update no action;

alter table constellation_boundaries add constraint "FK_aff18bdba2b8303abe1d83fa189" foreign key (
    second_constellation_id
) references constellations (designation) on delete cascade on update no action;
