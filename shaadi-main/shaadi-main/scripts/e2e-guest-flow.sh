#!/bin/bash
# e2e-guest-flow.sh — sign out, log in as guest, verify guest nav + sections.
set -u
BASE=http://localhost:3000

echo "== 1. Log out (button in sidebar) =="
agent-browser eval "(() => { const b = Array.from(document.querySelectorAll('button')).find(x => x.innerText.trim().toLowerCase().includes('log out')); if (b) { b.click(); return 'clicked'; } return 'no-button'; })()" | tail -1
sleep 5
echo "path after logout: $(agent-browser eval 'location.pathname' 2>/dev/null | tr -d '"')"

echo "== 2. Log in as Guest (quick-fill) =="
agent-browser eval "(() => { const b = Array.from(document.querySelectorAll('button')).find(x => x.innerText.trim() === 'Guest'); if (b) { b.click(); return 'filled'; } return 'no-quickfill'; })()" | tail -1
sleep 1
agent-browser eval "(() => { const b = Array.from(document.querySelectorAll('button')).find(x => x.innerText.trim() === 'Log In'); b.click(); return 'submitted'; })()" | tail -1
sleep 6
echo "path after login: $(agent-browser eval 'location.pathname' 2>/dev/null | tr -d '"')"

echo "== 3. Guest nav sections =="
agent-browser eval "Array.from(document.querySelectorAll('a')).map(a => a.innerText.trim()).filter(t => t).slice(0, 12).join(' | ')" | tail -1

echo "== 4. Click each guest section =="
for name in "Home & Schedule" "My Travel & Pickup" "RSVP Attendance" "My Room & Keys" "Govt ID Upload"; do
  agent-browser eval "(() => { const l = Array.from(document.querySelectorAll('a')).find(a => a.innerText.trim() === '$name'); if (l) { l.click(); return 'click'; } return 'no-link'; })()" >/dev/null 2>&1
  sleep 3
  out=$(agent-browser eval "(() => { const h = document.body.innerText.slice(0, 1500); const bad = h.includes('Application error') || h.includes('could not be found') ? 'BAD' : 'OK'; return location.pathname + ' ' + bad; })()" 2>/dev/null | tr -d '"')
  echo "  $name -> $out"
done

echo "== 5. Guest cannot access staff route (direct /dashboard/guests) =="
agent-browser open $BASE/dashboard/guests >/dev/null 2>&1
sleep 4
agent-browser eval "document.body.innerText.slice(0, 200)" | tail -1
echo "path: $(agent-browser eval 'location.pathname' 2>/dev/null | tr -d '"')"

echo "== 6. Console errors =="
agent-browser errors 2>/dev/null | head -6
echo "(end)"
