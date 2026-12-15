# ChatterSphere Express server

The server provides JSON REST routes, a Socket.IO endpoint and an optional separate PeerServer listener. Sequelize uses the MySQL dialect and `mysql2`. MongoDB is outside the application's persistence model.

## Start the process

Use [.env.example](.env.example) with a dedicated MySQL database. From this directory, install dependencies with `npm ci` and run `npm start`. `npm run dev` starts Nodemon. The process verifies MySQL and synchronizes missing tables before opening the Express listener. Schema changes on existing installations require a separate migration.

## Request path

[app.js](app.js) configures origin CORS, bounded JSON parsing, API routing, error responses and the health endpoint. [router.js](routers/router.js) attaches JWT validation to private requests before controller execution. Only the profile route parses multipart file uploads.

- [Auth controller](controllers/Auth.js) reads accounts, hashes or compares passwords and issues JWTs.
- [Profile controller](controllers/ProfileSetup.js) validates upload size and format, streams bounded image bytes to Cloudinary without choosing a filesystem path, then updates the account.
- [Chat controller](controllers/SingleChatController.js) centralizes conversation membership, persists text and handles deletion.
- [Socket handler](SocketIO/socket.js) checks the signed handshake and conversation membership before forwarding events.
- [Database config](config/dbConnect.js) configures a MySQL connection. [Cloudinary config](config/cloudinary.js) reads provider credentials.

## Run integration checks

With `DB_NAME=chattersphere_test` and a disposable instance, run `npm test`. The suite starts Express on an ephemeral port, creates synthetic accounts, checks login and current-user responses, verifies persistence and history access, opens two Socket.IO clients and exercises deletion semantics. It seeds profile completion without an external media upload. When troubleshooting a startup failure, confirm the MySQL host and port and the required front-end origin and signing secret.

See [API reference](../docs/api.md), [real-time contract](../docs/realtime.md), [data model](../docs/architecture.md) and [operations](../docs/operations.md).
