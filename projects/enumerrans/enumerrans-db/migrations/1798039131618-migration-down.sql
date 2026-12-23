SET LOCAL lock_timeout = '10s';

SET LOCAL statement_timeout = '5min';

CALL ducklake.set_option('parquet_version', 1, 'enumerrans_analytical'::regnamespace);

CALL ducklake.set_option('parquet_compression', 'snappy', 'enumerrans_analytical'::regnamespace);

INSERT INTO enumerrans_analytical.ingest_changes DEFAULT VALUES;
