"""Copy an existing PrepVerse SQLite database into an empty Neon database.

Set PREP_MIGRATION_URL in the environment. The source is opened read-only.
Use --apply to write. Existing public tables cause the operation to stop.
"""
import argparse
import datetime
import os
import sqlite3
import sys
from pathlib import Path

from sqlalchemy import Boolean, DateTime, create_engine, inspect, text

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.models import Base


def convert(value, column):
    if value is None:
        return None
    if isinstance(column.type, Boolean):
        return bool(value)
    if isinstance(column.type, DateTime) and isinstance(value, str):
        return datetime.datetime.fromisoformat(value)
    return value


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    source = args.source.resolve(strict=True)
    url = os.environ["PREP_MIGRATION_URL"]
    if not url.startswith(("postgresql://", "postgres://")):
        raise ValueError("A PostgreSQL connection URL is required")
    url = "postgresql+psycopg://" + url.split("://", 1)[1]
    engine = create_engine(url, hide_parameters=True)
    with sqlite3.connect(source.as_uri() + "?mode=ro", uri=True) as src:
        src.row_factory = sqlite3.Row
        names = [r[0] for r in src.execute(
            "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
        )]
        for name in names:
            if name not in Base.metadata.tables:
                raise ValueError(f"Unmapped source table: {name}")
        with engine.begin() as dest:
            existing = inspect(dest).get_table_names(schema="public")
            if existing:
                raise ValueError("Destination public schema is not empty; no changes made")
            if not args.apply:
                print("Dry run: source tables:", len(names), "destination is empty")
                return
            Base.metadata.create_all(dest)
            for table in Base.metadata.sorted_tables:
                if table.name not in names:
                    continue
                quoted = '"' + table.name.replace('"', '""') + '"'
                cursor = src.execute("SELECT * FROM " + quoted)
                columns = [item[0] for item in cursor.description]
                if not set(columns).issubset(table.columns.keys()):
                    raise ValueError(f"Unmapped columns in {table.name}")
                count = 0
                while rows := cursor.fetchmany(500):
                    values = [{key: convert(row[key], table.c[key]) for key in columns} for row in rows]
                    dest.execute(table.insert(), values)
                    count += len(rows)
                actual = dest.execute(text(f'SELECT count(*) FROM "{table.name}"')).scalar_one()
                if actual != count:
                    raise ValueError(f"Count mismatch for {table.name}")
                if count and "id" in table.c and table.c.id.primary_key:
                    seq = dest.execute(text("SELECT pg_get_serial_sequence(:tbl, 'id')"), {"tbl": table.name}).scalar_one()
                    if seq:
                        maximum = dest.execute(text(f'SELECT max(id) FROM "{table.name}"')).scalar_one()
                        dest.execute(text("SELECT setval(CAST(:seq AS regclass), :maximum, true)"), {"seq": seq, "maximum": maximum})
                print(table.name, count)
    engine.dispose()
    print("Migration committed and counts verified.")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        # Database exceptions may contain private row values or connection details.
        print("Migration failed:", type(exc).__name__, file=sys.stderr)
        sys.exit(1)
