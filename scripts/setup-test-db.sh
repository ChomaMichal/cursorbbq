#!/usr/bin/env bash
set -euo pipefail
# Creates the test database in the running Postgres container (safe to re-run).
docker compose exec -T postgres psql -U okr -d okr_dashboard -tc \
  "SELECT 1 FROM pg_database WHERE datname = 'okr_dashboard_test'" | grep -q 1 \
  || docker compose exec -T postgres psql -U okr -d okr_dashboard -c \
  "CREATE DATABASE okr_dashboard_test;"
echo "Test database okr_dashboard_test is ready."
