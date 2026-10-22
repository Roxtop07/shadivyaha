// E2E: click through every sidebar section for the logged-in role and report status.
// Usage: agent-browser eval-file <this-file>
(async () => {
  const sections = ['Overview','Event Details','Departments Hub','Guest Master','Inbox & Broadcasts','Reports','Showflow Schedule','Minutes & Decisions','Templates','Hospitality & Rooms','Travel Desk','Activity Log'];
  const results = [];
  for (const name of sections) {
    const link = Array.from(document.querySelectorAll('a')).find(a => a.innerText.trim() === name);
    if (!link) { results.push(name + ': NO-LINK'); continue; }
    link.click();
    await new Promise(r => setTimeout(r, 2500));
    const h = document.body.innerText.slice(0, 2000);
    const bad = h.includes('Application error') || h.includes('This page could not be found') || h.includes('404');
    results.push(name + (bad ? ': ERROR-PAGE' : ': OK ' + location.pathname));
  }
  return results.join('\n');
})()
