// Auto-selects the real Wi-Fi LAN IPv4 address (skipping Radmin VPN / WSL virtual adapters)
// so Expo Go on Android connects reliably over Wi-Fi!
const os = require('os');
const path = require('path');

function detectWifiIPv4() {
  const nets = os.networkInterfaces();
  // Prefer adapters explicitly named Wi-Fi / Wireless
  for (const [name, addrs] of Object.entries(nets)) {
    if (!/wi-?fi|wireless|wlan/i.test(name)) continue;
    for (const addr of addrs || []) {
      if ((addr.family === 'IPv4' || addr.family === 4) && !addr.internal) {
        return addr.address;
      }
    }
  }
  // Fallback: any private 192.168.x.x or 10.x.x.x non-virtual adapter
  for (const [name, addrs] of Object.entries(nets)) {
    if (/radmin|wsl|vethernet|hyper-v|loopback|vpn/i.test(name)) continue;
    for (const addr of addrs || []) {
      if ((addr.family === 'IPv4' || addr.family === 4) && !addr.internal) {
        return addr.address;
      }
    }
  }
  return null;
}

const wifiIp = detectWifiIPv4();
if (wifiIp && !process.env.REACT_NATIVE_PACKAGER_HOSTNAME) {
  process.env.REACT_NATIVE_PACKAGER_HOSTNAME = wifiIp;
  console.log(`[HabitGarden] Using Wi-Fi LAN IP for Expo Go: exp://${wifiIp}:8081`);
}

process.chdir(__dirname);
process.argv = [process.argv[0], path.join(__dirname, 'node_modules', 'expo', 'bin', 'cli'), 'start', '--lan', '--port', '8081'];
require('./node_modules/expo/bin/cli');
