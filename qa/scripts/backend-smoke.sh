#!/usr/bin/env bash
set -euo pipefail
BASE="http://127.0.0.1:8000"
OUT="qa/reports/backend-smoke-report.md"
{
  echo "# Backend Smoke Report"
  echo
  echo "- Date: $(date '+%Y-%m-%d %H:%M:%S %z')"
  echo

  echo "## Health"
  code=$(curl -s -o /tmp/h1.json -w "%{http_code}" "$BASE/health")
  echo "- GET /health -> $code"
  cat /tmp/h1.json | sed 's/^/  - body: /'

  echo
  echo "## Public Chat"
  code=$(curl -s -o /tmp/chat1.json -w "%{http_code}" -X POST "$BASE/api/v1/chat/completions" \
    -H 'Content-Type: application/json' \
    -d '{"message":"今天很难过","mood":"sad"}')
  echo "- POST /api/v1/chat/completions -> $code"
  head -c 300 /tmp/chat1.json | sed 's/^/  - body: /'
  echo

  echo
  echo "## Stream Chat"
  code=$(curl -s -o /tmp/chat2.txt -w "%{http_code}" -N -X POST "$BASE/api/v1/chat/completions/stream" \
    -H 'Content-Type: application/json' \
    -d '{"message":"测试流式","mood":"sad","stream":true}')
  echo "- POST /api/v1/chat/completions/stream -> $code"
  head -c 500 /tmp/chat2.txt | tr '\n' ' ' | sed 's/^/  - body: /'
  echo

  echo "## Mood Greeting"
  code=$(curl -s -o /tmp/moodg.json -w "%{http_code}" "$BASE/api/v1/mood/greeting/sad")
  echo "- GET /api/v1/mood/greeting/sad -> $code"
  cat /tmp/moodg.json | sed 's/^/  - body: /'

  echo
  echo "## Auth Required Endpoints"
  code=$(curl -s -o /tmp/u1.json -w "%{http_code}" "$BASE/api/v1/users/me")
  echo "- GET /api/v1/users/me -> $code"
  cat /tmp/u1.json | sed 's/^/  - body: /'

  code=$(curl -s -o /tmp/moodt.json -w "%{http_code}" -X POST "$BASE/api/v1/mood/track" \
    -H 'Content-Type: application/json' \
    -d '{"mood":"sad","intensity":6}')
  echo "- POST /api/v1/mood/track -> $code"
  cat /tmp/moodt.json | sed 's/^/  - body: /'
} > "$OUT"

echo "Wrote $OUT"
