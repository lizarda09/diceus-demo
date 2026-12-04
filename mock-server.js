const jsonServer = require('json-server');
const fs = require('fs');
const path = require('path');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'seed.json'));
const frontendDirectory = path.join(__dirname, 'dist', 'diceus-dashboard', 'browser');
const serveFrontend = process.env.SERVE_FRONTEND === 'true';
const apiPrefix = process.env.API_PREFIX || '';

if (serveFrontend && !fs.existsSync(path.join(frontendDirectory, 'index.html'))) {
  throw new Error('Angular production build not found. Run "npm run build" before starting the server.');
}

const staticDirectory = serveFrontend ? frontendDirectory : path.join(__dirname, 'public');
const middlewares = jsonServer.defaults({ static: staticDirectory });

server.use(middlewares);
server.use(jsonServer.bodyParser);

server.get(`${apiPrefix}/policies/check-unique`, (req, res) => {
  const db = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed.json'), 'utf8'));
  const policyNo = String(req.query.policyNo || '').trim().toLowerCase();
  const excludeId = req.query.excludeId ? Number(req.query.excludeId) : null;
  const unique = !db.policies.some(
    (policy) => policy.policyNo.toLowerCase() === policyNo && policy.id !== excludeId,
  );
  res.json({ unique });
});

if (apiPrefix) server.use(apiPrefix, router);
else server.use(router);

if (serveFrontend) {
  server.get('*', (req, res) => {
    if (req.path === apiPrefix || req.path.startsWith(`${apiPrefix}/`)) {
      return res.status(404).json({ error: 'Not Found' });
    }

    return res.sendFile(path.join(frontendDirectory, 'index.html'));
  });
}

const port = Number(process.env.PORT) || 3001;
server.listen(port, '0.0.0.0', () => {
  console.log(`Mock API running on port ${port}`);
});
