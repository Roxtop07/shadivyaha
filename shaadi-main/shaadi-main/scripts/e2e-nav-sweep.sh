#!/bin/bash
# e2e-nav-sweep.sh — click each sidebar section, verify page renders, report.
set -u
declare -a NAMES=(
  "Overview" "Event Details" "Departments Hub" "Guest Master" "Inbox & Broadcasts"
  "Reports" "Showflow Schedule" "Minutes & Decisions" "Templates"
  "Hospitality & Rooms" "Travel Desk" "Activity Log"
)
PASS=0; FAIL=0
for name in "${NAMES[@]}"; do
  # click the section link (IIFE returns immediately)
  agent-browser eval "(() => { const l = Array.from(document.querySelectorAll('a')).find(a => a.innerText.trim() === '$name'); if (l) { l.click(); return 'click'; } return 'no-link'; })()" >/dev/null 2>&1
  sleep 3
  read -r path bad <<< "$(agent-browser eval "(() => { const h = document.body.innerText.slice(0, 2000); const bad = h.includes('Application error') || h.includes('could not be found') ? 'BAD' : 'OK'; return location.pathname + ' ' + bad; })()" 2>/dev/null | tr -d '"' | tr ' ' ' ')"
  if echo "$bad" | grep -q "OK" && [ "$path" != "/" ]; then
    echo "PASS  $name -> $path"
    PASS=$((PASS+1))
  else
    echo "FAIL  $name -> path='$path' status='$bad'"
    FAIL=$((FAIL+1))
  fi
done
echo "────────────────────────────"
echo "NAV RESULT: $PASS passed · $FAIL failed"
echo "── console errors ──"
agent-browser errors 2>/dev/null | head -6
