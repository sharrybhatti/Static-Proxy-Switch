# Static Proxy Switch (Chrome extension)

Routes Chrome through your own static residential proxy, logs in to the proxy with your username and password automatically, and shows the IP and location websites see.

## Install
1. Open `chrome://extensions` in Chrome.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick this folder (`proxy-extension`).
4. Pin the extension (puzzle icon > pin).

## Set up
1. Click the extension icon > **Settings**.
2. Enter the details from your proxy provider: type (usually HTTP), host/IP, port, username, password.
3. Tick **Proxy ON** and click **Save**. The icon shows a green **ON** badge.
4. Click the icon > **Check my IP & location**. It should show the proxy's city/country, not Pakistan.

## Good to know
- **Buy an HTTP-type proxy (or one with an HTTP port).** Chrome can't send a username/password to SOCKS5 proxies.
- **Changed the username or password?** Restart Chrome. It remembers the old proxy login until then.
- **WebRTC leak protection** is on by default, so video-call tech can't reveal your real IP.
- **Time zone.** The IP check warns if your computer's time zone doesn't match the proxy location. Some sites compare the two.
- **Credentials** are stored only in this Chrome profile (`chrome.storage.local`), not synced to your Google account. They're saved as plain text in the profile, so don't use this on a shared computer.
- **Bypass list.** Addresses listed there (localhost by default) skip the proxy.
- **Other proxy/VPN extensions.** Only one extension can control the proxy. The popup warns if another one has taken over.
- **IP check.** The check button calls ipinfo.io through the proxy.
