const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

async function render() {
  const c = await chrome.storage.local.get(['enabled', 'scheme', 'host', 'port']);
  $('enabled').checked = !!c.enabled;
  const ctl = await chrome.proxy.settings.get({});
  let html = esc(c.host ? `${c.scheme || 'http'}://${c.host}:${c.port}` : 'No proxy saved yet - open Settings.');
  if (ctl.levelOfControl === 'controlled_by_other_extensions') {
    html += '<br><span class="warn">Another extension is controlling the proxy. Disable it.</span>';
  }
  $('server').innerHTML = html;
}

$('enabled').addEventListener('change', async e => {
  const c = await chrome.storage.local.get(['host', 'port']);
  if (e.target.checked && !(c.host && Number(c.port) > 0)) {
    e.target.checked = false;
    chrome.runtime.openOptionsPage();
    return;
  }
  await chrome.storage.local.set({ enabled: e.target.checked });
  $('ip').textContent = '';
});

$('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());

$('check').addEventListener('click', async () => {
  $('ip').textContent = 'Checking...';
  try {
    const r = await fetch('https://ipinfo.io/json', { cache: 'no-store' });
    const j = await r.json();
    const browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    let html = `<b>IP:</b> ${esc(j.ip)}<br><b>Location:</b> ${esc([j.city, j.region, j.country].filter(Boolean).join(', '))}<br><b>ISP:</b> ${esc(j.org)}<br><b>IP time zone:</b> ${esc(j.timezone)}`;
    if (j.timezone && j.timezone !== browserTz) {
      html += `<br><span class="warn">Your computer's time zone is ${esc(browserTz)}, which doesn't match the proxy location. Some sites notice this.</span>`;
    }
    $('ip').innerHTML = html;
  } catch (e) {
    $('ip').innerHTML = `<span class="err">Couldn't reach the internet through the proxy. Check host, port, username and password.</span>`;
  }
});

render();
