#!/bin/bash
# Full role matrix verification: login -> dashboard renders, no console errors.
# Uses networkidle waits (proper hydration) + content assertions.
set -u
cd /home/z/my-project

declare -a ROLES=(
  "super@shadivyaha.io|SuperAdmin"
  "admin.sharma@shadivyaha.io|WeddingAdmin"
  "planner@shadivyaha.io|Planner"
  "photo.head@shadivyaha.io|PhotoHead"
  "photo.staff@shadivyaha.io|PhotoStaff"
  "travel.manager@shadivyaha.io|TravelManager"
  "travel.staff@shadivyaha.io|TravelStaff"
  "guest.a@shadivyaha.io|Guest"
  "vip.guest@shadivyaha.io|VipGuest"
  "auditor@shadivyaha.io|Auditor"
  "dual@shadivyaha.io|DualRole"
)

PASS=0; FAIL=0
for entry in "${ROLES[@]}"; do
  email="${entry%%|*}"; label="${entry##*|}"
  agent-browser cookies clear >/dev/null 2>&1
  agent-browser open http://localhost:3000/signin >/dev/null 2>&1
  agent-browser wait --load networkidle >/dev/null 2>&1
  # fill + submit
  agent-browser eval "
  (() => {
    const emailInput = Array.from(document.querySelectorAll('input')).find(i => i.type === 'email');
    const pw = document.getElementById('password');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(emailInput, '$email');
    emailInput.dispatchEvent(new Event('input', {bubbles: true}));
    setter.call(pw, 'demo1234');
    pw.dispatchEvent(new Event('input', {bubbles: true}));
    const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Log In');
    btn.click();
    return 'submitted';
  })()" >/dev/null 2>&1
  agent-browser wait --url "/dashboard" --timeout 15000 >/dev/null 2>&1
  agent-browser wait --load networkidle >/dev/null 2>&1
  sleep 2
  url=$(agent-browser get url 2>/dev/null | tail -1)
  text=$(agent-browser eval "document.body.innerText.length" 2>/dev/null | tail -1)
  errs=$(agent-browser errors 2>/dev/null | grep -v "agent-browser" | head -2)
  if [[ "$url" == *"/dashboard"* && "$text" -gt 300 && -z "$errs" ]]; then
    echo "PASS [$label] url=$url textLen=$text"
    PASS=$((PASS+1))
  else
    echo "FAIL [$label] url=$url textLen=$text errs=${errs:-none}"
    FAIL=$((FAIL+1))
  fi
done
echo "=== MATRIX: $PASS pass, $FAIL fail ==="
