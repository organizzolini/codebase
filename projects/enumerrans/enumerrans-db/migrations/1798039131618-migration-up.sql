SET LOCAL lock_timeout = '10s';

SET LOCAL statement_timeout = '5min';

CALL ducklake.set_option('parquet_version', 2, 'enumerrans_analytical'::regnamespace);

CALL ducklake.set_option('parquet_compression', 'uncompressed', 'enumerrans_analytical'::regnamespace);

INSERT INTO enumerrans_analytical.ingest_changes DEFAULT VALUES;
