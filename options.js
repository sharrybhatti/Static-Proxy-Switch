const FIELDS = ['scheme', 'host', 'port', 'username', 'password', 'bypass', 'blockWebRTC', 'enabled'];
const DEFAULTS = { scheme: 'http', host: '', port: '', username: '', password: '', bypass: 'localhost\n127.0.0.1\n<local>', blockWebRTC: true, enabled: false };
const $ = id => document.getElementById(id);

function toggleSocksWarning() { $('socksWarn').style.display = $('scheme').value === 'socks5' ? 'block' : 'none'; }

chrome.storage.local.get(FIELDS).then(saved => {
  const c = { ...DEFAULTS, ...saved };
  for (const f of FIELDS) {
    if (typeof DEFAULTS[f] === 'boolean') $(f).checked = !!c[f]; else $(f).value = c[f];
  }
  toggleSocksWarning();
});

$('scheme').addEventListener('change', toggleSocksWarning);

$('save').addEventListener('click', async () => {
  const data = {};
  for (const f of FIELDS) data[f] = typeof DEFAULTS[f] === 'boolean' ? $(f).checked : $(f).value.trim();
  if (data.enabled && (!data.host || !(Number(data.port) > 0))) {
    $('msg').style.color = '#c00'; $('msg').textContent = 'Host and port are required to turn the proxy on.'; return;
  }
  await chrome.storage.local.set(data);
  $('msg').style.color = '#1a7f37';
  $('msg').textContent = data.enabled ? 'Saved. Proxy is ON.' : 'Saved. Proxy is OFF.';
});
