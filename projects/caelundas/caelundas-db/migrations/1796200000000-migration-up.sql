set local lock_timeout = '10s';

set local statement_timeout = '5min';

create table skyfield_stars (
    color_index real not null,
    declination_degrees real not null,
    hipparcos_number bigint not null,
    magnitude real not null,
    right_ascension_hours real not null,
    constraint "PK_05c551d94ebb7013c799b4db897" primary key (hipparcos_number)
);

create table skyfield_constellations (
    designation text not null,
    is_zodiac boolean not null,
    "name" text not null,
    constraint "PK_7c9658f16b2b17f871a28ef4ad3" primary key (designation)
);

create table skyfield_constellation_edges (
    constellation_id text not null,
    source_node bigint not null,
    target_node bigint not null,
    constraint "PK_ba7ffda278ef137975f3b58f371" primary key (constellation_id, source_node, target_node)
);

create index skyfield_constellation_edges_target_node on skyfield_constellation_edges (target_node);

create index skyfield_constellation_edges_source_node on skyfield_constellation_edges (source_node);

alter table skyfield_constellation_edges add constraint "FK_2a1870cf572dba0e3273cc3a859" foreign key (
    constellation_id
) references skyfield_constellations (designation) on delete cascade on update no action;

alter table skyfield_constellation_edges add constraint "FK_abadfe4e84df77e90441102c437" foreign key (
    source_node
) references skyfield_stars (hipparcos_number) on delete cascade on update no action;

alter table skyfield_constellation_edges add constraint "FK_1f5867793f6213bebe2cd02518b" foreign key (
    target_node
) references skyfield_stars (hipparcos_number) on delete cascade on update no action;

create function stars_mirror() returns trigger language plpgsql as $$
BEGIN
  IF TG_OP <> 'INSERT' THEN
    DELETE FROM skyfield_stars WHERE hipparcos_number = OLD.hipparcos_number
      AND (TG_OP = 'DELETE' OR OLD.hipparcos_number <> NEW.hipparcos_number);
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  INSERT INTO skyfield_stars VALUES (NEW.*) ON CONFLICT (hipparcos_number) DO UPDATE SET
    color_index = EXCLUDED.color_index, declination_degrees = EXCLUDED.declination_degrees,
    magnitude = EXCLUDED.magnitude, right_ascension_hours = EXCLUDED.right_ascension_hours;
  RETURN NEW;
END $$;

create function constellations_mirror() returns trigger language plpgsql as $$
BEGIN
  IF TG_OP <> 'INSERT' THEN
    DELETE FROM skyfield_constellations WHERE designation = OLD.designation
      AND (TG_OP = 'DELETE' OR OLD.designation <> NEW.designation);
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  INSERT INTO skyfield_constellations VALUES (NEW.*) ON CONFLICT (designation) DO UPDATE SET
    is_zodiac = EXCLUDED.is_zodiac, name = EXCLUDED.name;
  RETURN NEW;
END $$;

create function constellation_edges_mirror() returns trigger language plpgsql as $$
BEGIN
  IF TG_OP <> 'INSERT' THEN
    DELETE FROM skyfield_constellation_edges WHERE constellation_id = OLD.constellation_id
      AND source_node = OLD.source_node AND target_node = OLD.target_node;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  INSERT INTO skyfield_constellation_edges VALUES (NEW.*) ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;

create trigger stars_mirror after insert or update or delete on stars
for each row execute function stars_mirror();

create trigger constellations_mirror after insert or update or delete on constellations
for each row execute function constellations_mirror();

create trigger constellation_edges_mirror after insert or update or delete on constellation_edges
for each row execute function constellation_edges_mirror();

insert into skyfield_stars
select
    color_index,
    declination_degrees,
    hipparcos_number,
    magnitude,
    right_ascension_hours
from stars;

insert into skyfield_constellations select
    designation,
    is_zodiac,
    "name"
from constellations;

insert into skyfield_constellation_edges
select
    constellation_id,
    source_node,
    target_node
from constellation_edges;
