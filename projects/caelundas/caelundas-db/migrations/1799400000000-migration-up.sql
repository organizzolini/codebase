set local lock_timeout = '10min';

set local statement_timeout = '15min';

select pg_advisory_xact_lock(hashtext('caelundas_analytical'));

set local lock_timeout = '10s';

set constraints all immediate;

set constraints all deferred;

comment on table calendar_events is 'An astronomical event detected for one observer location';

comment on table calendar_event_attributes is 'An attribute that a calendar event carries';

comment on table constellation_boundaries is 'A segment of the border between two constellations';

comment on table constellation_edges is 'A line between two stars in the figure of a constellation';

comment on table constellations is 'One of the 88 IAU constellations';

comment on table stars is 'A star of the HYG catalog';

comment on table measures is 'A seeded measure of a group of events, such as a count';

comment on table metrics is 'A seeded number shown for a group of events';

comment on table metric_expressions is 'A node of the expression tree that computes a metric';

comment on table attributes is 'A field that describes calendar events, or one of its values';

alter table measures add constraint measures_natural_key unique using index measures_natural_key;

alter table metrics add constraint metrics_natural_key unique using index metrics_natural_key;

alter table metric_expressions
add constraint metric_expressions_natural_key unique using index metric_expressions_natural_key;

alter table attributes add constraint attributes_natural_key unique using index attributes_natural_key;
