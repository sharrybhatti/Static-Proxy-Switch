// Static Proxy Switch - background service worker (Manifest V3).
// Settings live in chrome.storage.local only (never synced to your Google account).

const DEFAULTS = {
  enabled: false,
  scheme: 'http',          // http | https | socks5 (Chrome cannot send a username/password to SOCKS proxies)
  host: '',
  port: '',
  username: '',
  password: '',
  bypass: 'localhost\n127.0.0.1\n<local>',
  blockWebRTC: true        // stop WebRTC from revealing your real IP
};

async function getCfg() {
  return { ...DEFAULTS, ...(await chrome.storage.local.get(Object.keys(DEFAULTS))) };
}

async function applySettings() {
  const c = await getCfg();
  const on = c.enabled && c.host.trim() && Number(c.port) > 0;
  try {
    if (on) {
      await chrome.proxy.settings.set({
        scope: 'regular',
        value: {
          mode: 'fixed_servers',
          rules: {
            singleProxy: { scheme: c.scheme, host: c.host.trim(), port: Number(c.port) },
            bypassList: c.bypass.split(/[\n,]/).map(s => s.trim()).filter(Boolean)
          }
        }
      });
      await chrome.action.setBadgeBackgroundColor({ color: '#1a7f37' });
      await chrome.action.setBadgeText({ text: 'ON' });
    } else {
      await chrome.proxy.settings.clear({ scope: 'regular' });
      await chrome.action.setBadgeText({ text: '' });
    }
    if (on && c.blockWebRTC) {
      await chrome.privacy.network.webRTCIPHandlingPolicy.set({ value: 'disable_non_proxied_udp' });
    } else {
      await chrome.privacy.network.webRTCIPHandlingPolicy.clear({});
    }
  } catch (e) {
    console.error('Could not apply proxy settings:', e);
  }
}

chrome.runtime.onInstalled.addListener(applySettings);
chrome.runtime.onStartup.addListener(applySettings);
chrome.storage.onChanged.addListener((_changes, area) => { if (area === 'local') applySettings(); });

// Answer the proxy's username/password challenge. Only for the proxy (isProxy),
// never for websites. Give up after 2 tries per request so wrong credentials
// don't loop forever.
const attempts = new Map();
chrome.webRequest.onAuthRequired.addListener(
  (details, callback) => {
    if (!details.isProxy) { callback({}); return; }
    const n = (attempts.get(details.requestId) || 0) + 1;
    attempts.set(details.requestId, n);
    if (n > 2) { callback({ cancel: true }); return; }
    getCfg().then(c => {
      if (c.enabled && c.username) {
        callback({ authCredentials: { username: c.username, password: c.password } });
      } else {
        callback({});
      }
    });
  },
  { urls: ['<all_urls>'] },
  ['asyncBlocking']
);
const forget = d => attempts.delete(d.requestId);
chrome.webRequest.onCompleted.addListener(forget, { urls: ['<all_urls>'] });
chrome.webRequest.onErrorOccurred.addListener(forget, { urls: ['<all_urls>'] });

chrome.proxy.onProxyError.addListener(e => console.warn('Proxy error:', e.error, e.details));
