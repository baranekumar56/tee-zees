#!/bin/sh
set -eu
cd "$(dirname "$0")"
if ! curl -sf -o /dev/null --max-time 2 http://127.0.0.1:5173/; then
  npm run dev >> /tmp/tee-zees.log 2>&1 &
fi
