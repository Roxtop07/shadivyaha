#!/bin/bash
# verify-role-dashboards.sh — browser-render verification for all 11 demo roles.
# For each account: API login → set session cookie in agent-browser → open
# /dashboard → assert the role-specific heading renders → screenshot.

set -u
BASE=http://localhost:3000
SHOTS=/home/z/my-project/scripts/role-shots
mkdir -p "$SHOTS"
PASS=0; FAIL=0

declare -A ROLES=(
  ["super@shadivyaha.io"]="Platform Operations"
  ["admin.sharma@shadivyaha.io"]="Sharma Wedding 2026"
  ["planner@shadivyaha.io"]="planning & coordination"
  ["photo.head@shadivyaha.io"]="Photo & Camera Operations"
  ["photo.staff@shadivyaha.io"]="My Tasks"
  ["travel.manager@shadivyaha.io"]="Travel & Fleet"
  ["travel.staff@shadivyaha.io"]="Pickups & Transport"
  ["guest.a@shadivyaha.io"]="Welcome,"
  ["vip.guest@shadivyaha.io"]="Welcome,"
  ["auditor@shadivyaha.io"]="Sharma Wedding 2026"
  ["dual@shadivyaha.io"]="Sharma Wedding 2026"
)

for acct in "${!ROLES[@]}"; do
  expect="${ROLES[$acct]}"
  label=$(echo "$acct" | cut -d@ -f1)
  # 1. API login → token (httpOnly cookie from Set-Cookie header)
  token=$(curl -s -D - -o /dev/null -X POST $BASE/api/auth/login -H "Content-Type: application/json" \
    -d "{\"email\":\"$acct\",\"password\":\"demo1234\"}" | rg -io "sv_session=[a-f0-9]+" | head -1 | cut -d= -f2)
  if [ -z "$token" ]; then
    echo "FAIL $label: no token"; FAIL=$((FAIL+1)); continue
  fi
  # 2. fresh browser context + cookie
  agent-browser close >/dev/null 2>&1
  agent-browser open $BASE/signin >/dev/null 2>&1
  agent-browser cookies set sv_session "$token" --url http://localhost:3000 >/dev/null 2>&1
  # 3. open dashboard and wait for render
  agent-browser open $BASE/dashboard/overview >/dev/null 2>&1
  sleep 4
  body=$(agent-browser eval "document.body.innerText.slice(0,2000)" 2>/dev/null | tail -1)
  errors=$(agent-browser errors 2>/dev/null | rg -v "^$" | head -3)
  if echo "$body" | rg -q "$expect"; then
    echo "PASS $label → '$expect' rendered"
    agent-browser screenshot "$SHOTS/$label.png" >/dev/null 2>&1
    PASS=$((PASS+1))
  else
    echo "FAIL $label — expected '$expect', got: $(echo "$body" | head -c 200)"
    agent-browser screenshot "$SHOTS/$label-FAIL.png" >/dev/null 2>&1
    FAIL=$((FAIL+1))
  fi
  if [ -n "$errors" ]; then echo "  page errors for $label: $errors"; fi
done

echo "────────────────────────────"
echo "RESULT: $PASS passed · $FAIL failed"
