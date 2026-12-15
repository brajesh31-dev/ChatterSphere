# ChatterSphere

![ChatterSphere — Real-Time Communication Platform](client/public/social-preview.png)

ChatterSphere is a real-time chat application with a React frontend, Express API, Socket.IO messaging, MySQL persistence and PeerJS communication. The full-stack app stores messages, sends live updates, and uses PeerJS for browser calls.

[🌐 Public project preview](https://brajesh31-dev.github.io/ChatterSphere/) · [📚 Documentation](docs/README.md) · [🛠 Chat and calls troubleshooting](docs/connection-troubleshooting.md) · [♿ Accessibility](ACCESSIBILITY.md)

Maintained by Brajesh Kumar, also known online as Brajesh, brajesh31 and brajesh31-dev. Brajesh Kumar’s developer work covers AI, full-stack products and developer experience. [Brajesh Kumar on GitHub](https://github.com/brajesh31-dev) · [Portfolio](https://brajesh31.com) · [LinkedIn](https://www.linkedin.com/in/brajesh-kumar-9b58651a8) · [X](https://x.com/lord_Brajesh) · [YouTube](https://www.youtube.com/@lifebetweencommit)

## Contents

- [What the application does](#what-the-application-does)
- [Run locally](#run-locally)
- [Architecture and boundaries](#architecture-and-boundaries)
- [Deployment and releases](#deployment-and-releases)
- [Documentation](#documentation)
- [Repository status](#repository-status)

## What the application does

- Sign up and sign in with an email and password. Complete a profile with a bio and JPEG or PNG image.
- Open a one-to-one conversation using a registered recipient’s email. Send text and reload persisted history from MySQL.
- Hide a message for yourself or, as the sender, delete it for both participants.
- Exchange peer presence and call notifications through Socket.IO. Call media uses PeerJS and browser WebRTC.
- Build a static public project site from the same Vite workspace. The hosted project page describes the application and leaves account, chat, and camera interfaces to the configured full-stack deployment.

The React chat application uses JSX, Redux Toolkit, React Router, Axios, Formik, Yup, Tailwind CSS and Material UI. The Node.js server uses JavaScript, Express, Socket.IO, Sequelize, MySQL, bcrypt and Cloudinary. The project also uses HTML, CSS, JSON, XML and GitHub Actions YAML.

## Run locally

Install Node.js 22.12 or newer in the Node.js 22 line and MySQL 8.4. Create a dedicated local database and user, then copy `client/.env.example` and `server/.env.example` to `.env` in their respective directories. Set a new JWT signing secret, database password and authorized Cloudinary credentials for profile uploads.

```bash
npm ci --prefix client
npm ci --prefix server
npm start --prefix server
```

Run `npm run dev --prefix client` in a second terminal and visit `http://localhost:5173`. Verify Express at `http://localhost:8000/healthz`. See the [operations guide](docs/operations.md) for MySQL provisioning, startup order and test configuration. If chat loads but real-time updates or calls fail, follow the [connection checklist](docs/connection-troubleshooting.md) to identify which layer failed.

## Architecture and boundaries

```mermaid
flowchart LR
  Browser["React browser client"] -->|HTTPS and JWT| API["Express API"]
  Browser -->|Authenticated WebSocket| Socket["Socket.IO"]
  API -->|Sequelize| MySQL[("MySQL")]
  Socket -->|Conversation membership| MySQL
  API -->|Profile image upload| Cloudinary
  Browser -->|Signaling| PeerServer
  Browser <-->|WebRTC media| OtherBrowser["Other browser"]
```

The API derives the acting account from its signed token. A conversation is linked to two numeric account IDs. The server checks those links before reading or mutating chat records and before accepting private Socket.IO events. An API write persists a message before the Socket.IO client asks the server to notify the other participant. History retrieval remains the recovery path after a missed notification.

## Deployment and releases

The GitHub Pages workflow builds the public project site under `/ChatterSphere/`. A full deployment requires a separate Node.js host, a persistent MySQL service, a compatible PeerServer endpoint and a Cloudinary account. See the [delivery guide](docs/delivery.md) for the expected URL, environment configuration, archive format, SEO validation and version-pinned jsDelivr integration.

The packages use version `0.1.0` for the local candidate. See [CHANGELOG.md](CHANGELOG.md) for the candidate scope and [SECURITY.md](SECURITY.md) for remaining operational limits.

## Documentation

| Audience | Start here |
| --- | --- |
| Contributors | [Contributing](CONTRIBUTING.md), [documentation index](docs/README.md) |
| Frontend maintainers | [React client guide](client/README.md) |
| Backend maintainers | [Express server guide](server/README.md), [REST contract](docs/api.md) |
| Operators | [Local operation and testing](docs/operations.md), [deployment and releases](docs/delivery.md) |
| Reviewers | [Architecture and fields](docs/architecture.md), [real-time protocols](docs/realtime.md), [security](SECURITY.md), [privacy](PRIVACY.md) |

## Repository status

<!-- CHATTERSPHERE_STATUS_START -->
| Check | Recorded status |
| --- | --- |
| Reviewed source commit | `423dc733301d` |
| Stars / forks | 0 / 0 |
| Frontend build, backend integration, dependency audits and generated documentation site | [success](https://github.com/brajesh31-dev/ChatterSphere/actions/runs/49482526990) |
| Pages | [success](https://github.com/brajesh31-dev/ChatterSphere/actions/runs/49482526989) |
| Release | No published release |
| CDN | No published release |
<!-- CHATTERSPHERE_STATUS_END -->

## License and attribution

ChatterSphere is distributed under the [MIT License](LICENSE). Copyright © 2026 Brajesh Kumar. See [AUTHORS.md](AUTHORS.md) for project ownership and [the contribution record](CONTRIBUTION_REPORT.md) for source provenance.
