\echo Use "CREATE EXTENSION cron_scheduler" to load this file. \quit

-- The chart declares the same role, and either may come first.
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'cron_scheduler') THEN
    CREATE ROLE cron_scheduler NOLOGIN;
  END IF;
END
$$;

GRANT USAGE ON SCHEMA cron TO cron_scheduler;
GRANT EXECUTE ON FUNCTION cron.schedule_in_database(text, text, text, text, text, boolean) TO cron_scheduler;
