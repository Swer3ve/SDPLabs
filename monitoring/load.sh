#!/usr/bin/env bash
# Synthetic load: N requests (default 300) against the app, including some 404s.
N=${1:-300}
for i in $(seq "$N"); do
  curl -s -o /dev/null "http://localhost:3000/jobs?q=developer"
  (( i % 10 == 0 )) && curl -s -o /dev/null "http://localhost:3000/missing"
done
echo "sent $N requests"
