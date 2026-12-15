# Installation, operation and testing

## Prerequisites

Use Node.js 22.12 or newer in the 22.x line, npm from the Node distribution and MySQL 8.4. Use a dedicated database rather than an existing app schema. On Windows use PowerShell and `npm.cmd` if script policy restricts the npm PowerShell shim. On macOS or Linux use the package manager or official installers for Node and MySQL.

## Provision a local schema

```sql
CREATE DATABASE chattersphere_local CHARACTER SET utf8mb4;
CREATE USER 'chattersphere_local'@'localhost' IDENTIFIED BY '<distinct-local-password>';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, INDEX, REFERENCES
  ON chattersphere_local.* TO 'chattersphere_local'@'localhost';
```

Substitute a real local password at provisioning time. Restrict database network binding and adjust the account host entry for how the application connects. The development process creates missing tables. Provision schema changes separately in environments where the runtime account has restricted DDL permissions.

Copy examples into `.env` inside each package. Use a high-entropy signing secret and a dedicated Cloudinary account for profile setup tests. From the project root run `npm ci --prefix server` and `npm ci --prefix client`. Start `npm start --prefix server`, then `npm run dev --prefix client`.

## Environment variables

| Variable | Package | Purpose |
| --- | --- | --- |
| `PORT` | Server | Express and Socket.IO listener; defaults to 8000 |
| `FRONT_END_BASEURL` | Server | Exact allowed browser origin, without a path |
| `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Server | MySQL connection; legacy `USER` remains a fallback |
| `DB_PORT` | Server | MySQL listener; defaults to 3306 |
| `JWT_SECRETE` | Server | JWT signing key, preserving the existing variable spelling |
| `CLOUD_NAME`, `API_KEY`, `API_SECRET` | Server | Authorized Cloudinary account credentials |
| `CLOUDINARY_FOLDER` | Server | Profile image grouping; defaults to ChatterSphere |
| `PEER_PORT` | Server | PeerServer port, 9000 by default; use `off` for isolated REST and Socket.IO tests |
| `VITE_BASE_URL` | Client | Express and Socket.IO origin |
| `VITE_PEER_HOST`, `VITE_PEER_PORT`, `VITE_PEER_PATH`, `VITE_PEER_SECURE` | Client | Optional PeerServer settings |
| `PAGES_BUILD` | Build environment | Sets Vite base to `/ChatterSphere/` when true |
| `VITE_PROJECT_SITE` | Client build | Leaves the static public project page active when true |

## Validate changes

| Check | Command or scenario |
| --- | --- |
| Frontend static analysis | `npm run lint --prefix client` |
| Build | `npm run build --prefix client` |
| Public HTML and assets | `node scripts/check-site.mjs` after build |
| Backend integration | Set test database environment with `DB_NAME=chattersphere_test`, then `npm test --prefix server` |
| Dependency audit | `npm audit --prefix client` and `npm audit --prefix server` |
| Browser | Two synthetic accounts and separate profiles, real test image, live messaging, account-scoped deletion and media calls |
| Readiness | HTTP `GET /healthz` returns startup status; monitor MySQL and provider health separately |

Use an isolated MySQL instance for integration tests, with network access limited to the development host or runner. The tests seed profile completion for synthetic accounts and remove fixtures. A separate provider test must exercise actual Cloudinary upload and delivery using authorized credentials.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| Server exits before listening | DB host, username, password and schema; required JWT signing secret and allowed frontend origin |
| Browser sees a CORS error | Exact origin and protocol, including dev port; Pages project path is excluded from the origin |
| Sign-in works, then session is rejected | Token expiry and the server key used to issue the token; sign in again after upgrading old tokens |
| No chats | Check profile completion, target email and whether both test accounts are present in the same database |
| Image upload fails | JPEG or PNG signature, 5 MiB limit, writable system temporary directory and Cloudinary credentials |
| History works, live updates fail | Socket transport, token handshake and room join state |
| Calls are silent | Separate signaling health from browser permissions and ICE reachability |

See [REST contract](api.md), [real-time contract](realtime.md) and [deployment](delivery.md).

## Dependency changes and private chat checks

Review the client and server locks together when changing Socket.IO. The
backend integration job creates a dedicated MySQL test database and synthetic
accounts to exercise authentication, session ownership, private delivery, and
per-user deletion. Run it against an isolated database, never a production
chat store. The Pages build checks the static project page, not the backend
API or private messaging feature.

This maintenance pass keeps the Express 4 runtime while adopting compatible
updates around it. A move to Express 5 deserves its own review of routing,
middlewares, errors and the local PeerServer integration. An npm audit and a
passing synthetic chat test do not establish production call or media parity
for a major framework migration.

The proposed nodemon 3.1.14 update was not adopted: the resolved tree
introduced moderate minimatch advisories. The earlier tested nodemon lock
stays in place until a clean compatible dependency resolves.
