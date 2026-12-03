set local lock_timeout = '10s';

set local statement_timeout = '5min';

drop trigger constellation_edges_mirror on constellation_edges;

drop trigger constellations_mirror on constellations;

drop trigger stars_mirror on stars;

drop function constellation_edges_mirror();

drop function constellations_mirror();

drop function stars_mirror();

drop table skyfield_constellation_edges;

drop table skyfield_constellations;

drop table skyfield_stars;
