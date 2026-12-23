-- Copies the five caelundas tables the API reads into caelundas_analytical, once and
-- now. It is the procedure pg_cron runs every minute (only when a table changed),
-- run as the caelundas role that job runs as. The advisory lock in the procedure
-- keeps a concurrent run of the job from ingesting the same rows twice.
call caelundas_analytical.ingest_analytical_data(
    'caelundas',
    array['calendar_events', 'calendar_event_tags', 'tags', 'tag_edges', 'tag_trees']
);
