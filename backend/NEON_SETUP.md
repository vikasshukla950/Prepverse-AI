# Neon PostgreSQL setup

The backend accepts a pooled PostgreSQL connection string through `DATABASE_URL`.
For local development, put it in `backend/.env`. For deployment, set it as a
secret environment variable in your hosting provider. An existing process
environment variable takes precedence over the local file. Keep credentials
out of Git.

The backend converts PostgreSQL URLs to the Psycopg SQLAlchemy driver. Without
`DATABASE_URL`, it uses `sqlite:///./prepverse.db`.

## Migrate an existing SQLite database

Install the backend dependencies, set `PREP_MIGRATION_URL` to the destination
connection string in the process environment, and run from `backend`.

```powershell
python scripts/migrate_sqlite_to_neon.py path\to\prepverse.db
python scripts/migrate_sqlite_to_neon.py path\to\prepverse.db --apply
```

The first command checks that the destination public schema is empty. The
second copies the source tables in a transaction, verifies row counts, and
updates ID sequences. The source is opened read-only. The script refuses to
write to a destination containing public tables. Back up existing data before
any migration. File contents referenced by resume paths are not copied.

The application creates missing tables and seeds demo data at startup. Review
that behavior before deploying to a production database. Setting up the Neon
MCP server in Codex is separate from configuring the application connection.
