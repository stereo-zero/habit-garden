// Starts the Gzipped Production Web Server (port 8085) + Unthrottled Cloudflare Quick Tunnel
const { spawn } = require('child_process');

// 1. Start static gzipped production server on 127.0.0.1:8085
require('./serve-dist');

// 2. Launch Cloudflare Quick Tunnel (fast global CDN, HTTPS, no signup, no throttling)
function startCloudflareTunnel() {
  console.log('[HabitGarden] Launching Cloudflare Quick Tunnel...');
  const cmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const cf = spawn(
    cmd,
    ['--yes', 'cloudflared', 'tunnel', '--url', 'http://127.0.0.1:8085'],
    { stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' }
  );

  const handleChunk = (buf) => {
    const text = buf.toString();
    process.stdout.write(text);
    const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
    if (match) {
      console.log(`\n[HABIT_GARDEN_PUBLIC_URL] ${match[0]}\n`);
    }
  };

  cf.stdout.on('data', handleChunk);
  cf.stderr.on('data', handleChunk);
  cf.on('exit', (code) => {
    console.log(`[HabitGarden] Cloudflare tunnel exited with code ${code}`);
  });
}

setTimeout(startCloudflareTunnel, 500);
