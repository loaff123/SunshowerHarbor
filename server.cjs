// Local-only static server for Windows. Run with --quiet for development.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { createHash } = require('node:crypto');
const key = createHash('sha256').update(__dirname).digest('hex').slice(0, 16);
const host = '127.0.0.1';
const preferred = Number(process.env.HARBOR_PORT ?? 48735);
const port = Number.isInteger(preferred) && preferred >= 0 && preferred <= 65535 ? preferred : 48735;
const quiet = process.argv.includes('--quiet');

function show(p) {
  const url = 'http://' + host + ':' + p + '/index.html';
  console.log('Sunshower Harbor   ' + url);
  if (fs.existsSync(path.join(__dirname, 'shots/index.html'))) {
    console.log('4K Photo Album     ' + new URL('shots/index.html', url).href);
  }
  if (!quiet) {
    const opener = spawn('explorer.exe', [url], { windowsHide: true, detached: true, stdio: 'ignore' });
    opener.on('error', () => console.log('Open the address above in Chrome or Edge.'));
    opener.unref();
  }
}
const server = http.createServer((req, res) => {
  if (!['GET', 'HEAD'].includes(req.method) || !/^127\.0\.0\.1:\d+$/.test(req.headers.host || '')) {
    res.writeHead(403).end();
    return;
  }
  let file = req.url.split('?')[0];
  if (file === '/.harbor') {
    res.end(key);
    return;
  }
  if (file === '/') file = '/index.html';
  if (file === '/shots/') file = '/shots/index.html';
  const scene = /^\/(index\.html|(?:vendor|src)\/[a-zA-Z0-9_-]+(?:\.min|\.(?:module|core)\.min)?\.js)$/;
  const gallery = /^\/shots\/(index\.html|\d\d-[a-z0-9-]+\.png|previews\/\d\d-[a-z0-9-]+\.jpg)$/;
  if (!scene.test(file) && !gallery.test(file)) {
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname, file), (err, buf) => {
    if (err) {
      res.writeHead(404).end();
      return;
    }
    const types = {
      '.html': 'text/html; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
    };
    res.setHeader('Content-Type', types[path.extname(file)]);
    res.setHeader('Content-Length', buf.length);
    res.setHeader('Cache-Control', 'no-cache');
    res.end(buf);
  });
});
server.on('listening', () => {
  show(server.address().port);
  console.log('Keep this window open while viewing. Press Ctrl+C to stop.');
});
server.on('error', (err) => {
  if (err.code === 'EACCES' && port && err.port === port) {
    server.listen(0, host);
    return;
  }
  if (err.code !== 'EADDRINUSE' || !port || err.port !== port) throw err;
  // The double-click may be a second launch. Only reuse a listener belonging
  // to this folder. A busy or unresponsive port must not block startup.
  let handled = false;
  function finish(reuse = false) {
    if (handled) return;
    handled = true;
    clearTimeout(timer);
    request.destroy();
    if (reuse) show(port);
    else server.listen(0, host);
  }
  const timer = setTimeout(() => finish(), 1000);
  const request = http.get({ host, port, path: '/.harbor', agent: false }, (res) => {
    if (res.statusCode !== 200) {
      finish();
      return;
    }
    let body = '';
    res.setEncoding('utf8');
    res.on('data', (s) => {
      body += s;
      if (body.length > key.length) finish();
    });
    res.on('error', () => finish());
    res.on('aborted', () => finish());
    res.on('end', () => finish(body === key));
  });
  request.on('error', () => finish());
});
server.listen(port, host);
