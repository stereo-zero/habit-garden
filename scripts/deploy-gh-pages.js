// Automated GitHub Pages Builder & Publisher for Habit Garden
// Temporarily sets experiments.baseUrl = "/habit-garden" in app.json, exports static Web SPA,
// adds .nojekyll + HTTP-200 route entrypoints (/garden, /habits, etc.) + 404.html fallback,
// pushes dist/ to the gh-pages branch, and restores app.json cleanly for local Android/Web dev.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const APP_JSON_PATH = path.join(ROOT, 'app.json');
const DIST_DIR = path.join(ROOT, 'dist');
const BASE_URL = '/habit-garden';
const ROUTES = ['habits', 'garden', 'achievements', 'statistics', 'settings'];

const LOCAL_PROGRAMS = path.join(
  process.env.LOCALAPPDATA || path.join(process.env.USERPROFILE, 'AppData', 'Local'),
  'Programs'
);
const GIT_CMD = path.join(LOCAL_PROGRAMS, 'MinGit', 'cmd');
const GH_BIN = path.join(LOCAL_PROGRAMS, 'gh', 'bin');
const GIT_EXE = fs.existsSync(path.join(GIT_CMD, 'git.exe'))
  ? path.join(GIT_CMD, 'git.exe')
  : 'git';
const GH_EXE = fs.existsSync(path.join(GH_BIN, 'gh.exe'))
  ? path.join(GH_BIN, 'gh.exe')
  : 'gh';

const env = {
  ...process.env,
  EXPO_NO_TELEMETRY: '1',
  PATH: `${GIT_CMD};${GH_BIN};${process.env.PATH || ''}`,
};

const originalAppJson = fs.readFileSync(APP_JSON_PATH, 'utf8');

try {
  // 1. Inject experiments.baseUrl = "/habit-garden" for GitHub Pages subpath hosting
  const parsed = JSON.parse(originalAppJson);
  parsed.expo = parsed.expo || {};
  parsed.expo.experiments = {
    ...(parsed.expo.experiments || {}),
    baseUrl: BASE_URL,
  };
  fs.writeFileSync(APP_JSON_PATH, JSON.stringify(parsed, null, 2) + '\n', 'utf8');

  // 2. Clean & export production Web build
  if (fs.existsSync(DIST_DIR)) {
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
  }
  console.log('[Pages] Exporting Expo Web bundle with baseUrl=/habit-garden ...');
  execFileSync(
    process.execPath,
    [path.join(ROOT, 'node_modules', 'expo', 'bin', 'cli'), 'export', '--platform', 'web'],
    { cwd: ROOT, env, stdio: 'inherit' }
  );

  // 3. Add .nojekyll (critical so GitHub Pages serves _expo/static/*) + SPA route copies
  fs.writeFileSync(path.join(DIST_DIR, '.nojekyll'), '', 'utf8');
  const indexHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), indexHtml, 'utf8');
  for (const route of ROUTES) {
    const routeDir = path.join(DIST_DIR, route);
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, 'index.html'), indexHtml, 'utf8');
  }
  console.log('[Pages] Created .nojekyll, 404.html, and static route entrypoints.');
} finally {
  // Always restore clean app.json for local localhost:8081 and Android Expo Go
  fs.writeFileSync(APP_JSON_PATH, originalAppJson, 'utf8');
}

// 4. Commit dist/ contents to an orphan gh-pages branch and force-push to origin/gh-pages
const remoteUrl = execFileSync(GIT_EXE, ['remote', 'get-url', 'origin'], {
  cwd: ROOT,
  env,
})
  .toString()
  .trim();
const userName = execFileSync(GIT_EXE, ['config', 'user.name'], { cwd: ROOT, env })
  .toString()
  .trim();
const userEmail = execFileSync(GIT_EXE, ['config', 'user.email'], { cwd: ROOT, env })
  .toString()
  .trim();

console.log(`[Pages] Pushing production site to ${remoteUrl} (gh-pages branch)...`);
execFileSync(GIT_EXE, ['init', '-b', 'gh-pages'], { cwd: DIST_DIR, env, stdio: 'inherit' });
execFileSync(GIT_EXE, ['config', 'user.name', userName], { cwd: DIST_DIR, env });
execFileSync(GIT_EXE, ['config', 'user.email', userEmail], { cwd: DIST_DIR, env });
if (fs.existsSync(GH_EXE)) {
  const ghForward = GH_EXE.replace(/\\/g, '/');
  execFileSync(
    GIT_EXE,
    ['config', 'credential.helper', `!"${ghForward}" auth git-credential`],
    { cwd: DIST_DIR, env }
  );
}
execFileSync(GIT_EXE, ['add', '-A'], { cwd: DIST_DIR, env, stdio: 'inherit' });
execFileSync(GIT_EXE, ['commit', '-m', 'deploy: publish Habit Garden web build to GitHub Pages'], {
  cwd: DIST_DIR,
  env,
  stdio: 'inherit',
});
execFileSync(GIT_EXE, ['remote', 'add', 'origin', remoteUrl], { cwd: DIST_DIR, env });
execFileSync(GIT_EXE, ['push', '-f', 'origin', 'gh-pages'], {
  cwd: DIST_DIR,
  env,
  stdio: 'inherit',
});

// Clean temporary .git inside dist/
fs.rmSync(path.join(DIST_DIR, '.git'), { recursive: true, force: true });

// 5. Enable GitHub Pages on gh-pages branch via GitHub REST API
try {
  execFileSync(
    GH_EXE,
    [
      'api',
      '-X',
      'POST',
      'repos/stereo-zero/habit-garden/pages',
      '-f',
      'build_type=legacy',
      '-f',
      'source[branch]=gh-pages',
      '-f',
      'source[path]=/',
    ],
    { cwd: ROOT, env, stdio: 'inherit' }
  );
  console.log('\n[Pages] Enabled GitHub Pages on stereo-zero/habit-garden!');
} catch (_err) {
  // Already enabled — update/verify
  try {
    execFileSync(
      GH_EXE,
      [
        'api',
        '-X',
        'PUT',
        'repos/stereo-zero/habit-garden/pages',
        '-f',
        'build_type=legacy',
        '-f',
        'source[branch]=gh-pages',
        '-f',
        'source[path]=/',
      ],
      { cwd: ROOT, env, stdio: 'inherit' }
    );
  } catch (_e2) {}
}

const pagesInfo = execFileSync(GH_EXE, ['api', 'repos/stereo-zero/habit-garden/pages'], {
  cwd: ROOT,
  env,
}).toString();
console.log('[Pages] Info:', pagesInfo);
