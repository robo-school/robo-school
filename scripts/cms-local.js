#!/usr/bin/env node
/* Local admin-panel backend (replacement for `npx decap-server`, no dependencies).
   Lets /admin edit content/*.json and images/ on THIS computer, then rebuilds dist/.
     node scripts/cms-local.js      → listens on http://localhost:8081/api/v1
   Only for local work: it never pushes anything online.                          */
const http = require('http'), fs = require('fs'), path = require('path'), { execFile } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), PORT = +process.env.PORT || 8081;

const safe = p => {
  const abs = path.resolve(ROOT, String(p || '').replace(/^\/+/, ''));
  if (!abs.startsWith(ROOT + path.sep)) throw new Error('path outside project: ' + p);
  return abs;
};
const rel = abs => path.relative(ROOT, abs).split(path.sep).join('/');
const readEntry = p => ({ data: fs.readFileSync(safe(p), 'utf8'), file: { path: p } });
const media = abs => ({ id: rel(abs), name: path.basename(abs), path: rel(abs), content: fs.readFileSync(abs).toString('base64'), encoding: 'base64' });
const write = (p, content, encoding) => { const abs = safe(p); fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, encoding === 'base64' ? Buffer.from(content, 'base64') : content); return abs; };

let buildTimer = null;
const rebuild = () => { clearTimeout(buildTimer); buildTimer = setTimeout(() => execFile(process.execPath, [path.join(ROOT, 'build.js')], { cwd: ROOT }, (err, out, e) => console.log(err ? '✗ build failed\n' + e : '✓ ' + out.trim())), 200); };

const actions = {
  info: () => ({ repo: path.basename(ROOT), publish_modes: ['simple'], type: 'local_fs' }),
  entriesByFolder: ({ folder, extension, depth = 1 }) => {
    const out = [], walk = (dir, d) => fs.existsSync(dir) && fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
      const abs = path.join(dir, e.name);
      if (e.isDirectory() && d < depth) walk(abs, d + 1);
      else if (e.isFile() && (!extension || e.name.endsWith('.' + extension))) out.push(readEntry(rel(abs)));
    });
    walk(safe(folder), 1); return out;
  },
  entriesByFiles: ({ files }) => files.map(f => ({ ...readEntry(f.path), file: { path: f.path, label: f.label } })),
  getEntry: ({ path: p }) => readEntry(p),
  persistEntry: ({ entry, assets = [] }) => {
    (entry.dataFiles || [entry]).forEach(f => write(f.path, f.raw));
    assets.forEach(a => write(a.path, a.content, a.encoding));
    rebuild(); return { message: 'entry persisted' };
  },
  getMedia: ({ mediaFolder }) => { const dir = safe(mediaFolder); return fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => !n.startsWith('.')).map(n => media(path.join(dir, n))) : []; },
  getMediaFile: ({ path: p }) => media(safe(p)),
  persistMedia: ({ asset }) => { const abs = write(asset.path, asset.content, asset.encoding); rebuild(); return media(abs); },
  deleteFile: ({ path: p }) => { fs.rmSync(safe(p), { force: true }); rebuild(); return { message: `deleted ${p}` }; },
  deleteFiles: ({ paths }) => { paths.forEach(p => fs.rmSync(safe(p), { force: true })); rebuild(); return { message: 'deleted' }; },
  getDeployPreview: () => null
};

http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.end();
  if (req.method !== 'POST' || !req.url.startsWith('/api/v1')) { res.statusCode = 404; return res.end('Robo School local CMS backend'); }
  let body = '';
  req.on('data', c => { body += c; if (body.length > 60e6) req.destroy(); });
  req.on('end', () => {
    res.setHeader('Content-Type', 'application/json');
    try {
      const { action, params = {} } = JSON.parse(body || '{}');
      if (!actions[action]) { res.statusCode = 422; return res.end(JSON.stringify({ error: `Unknown action ${action}` })); }
      const result = actions[action](params);
      if (action !== 'info' && !action.startsWith('get') && !action.startsWith('entries')) console.log('•', action, params.entry ? (params.entry.dataFiles || [params.entry]).map(f => f.path).join(', ') : params.asset ? params.asset.path : '');
      res.end(JSON.stringify(result));
    } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ error: e.message })); }
  });
}).listen(PORT, () => console.log(`Local admin backend: http://localhost:${PORT}/api/v1  (project: ${ROOT})`));
