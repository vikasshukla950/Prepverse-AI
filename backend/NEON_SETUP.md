# Neon PostgreSQL setup

Install backend requirements and create a local `backend/.env` containing
the pooled connection string copied from your Neon project:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
```

The backend converts the PostgreSQL URL to the Psycopg SQLAlchemy driver.
An existing process environment variable takes precedence over the file.
Keep the connection string out of Git and configure the same variable in your
hosting provider for deployment. Without it the backend uses local SQLite.

Changing the URL creates tables on startup but does not transfer existing
SQLite records. Back up SQLite and migrate and verify records before switching
an existing installation to Neon.
