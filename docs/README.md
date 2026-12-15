# ChatterSphere documentation

| Guide | Covers | Primary source |
| --- | --- | --- |
| [Architecture](architecture.md) | Boundaries, persistence, models and data flow | [Models](../server/models) |
| [REST API](api.md) | Requests, responses, status codes and authentication | [Router](../server/routers/router.js) |
| [Real-time communication](realtime.md) | Socket.IO rooms, PeerJS and the browser call lifecycle | [Socket server](../server/SocketIO/socket.js) |
| [Operations](operations.md) | Local installation, configuration, tests and troubleshooting | [Server startup](../server/app.js) |
| [Delivery](delivery.md) | Pages, deployment, releases, SEO and CDN | [Workflows](../.github/workflows) |
| [Frontend](../client/README.md) | React, Redux, forms, styling and browser diagnostics | [Client entry](../client/src/main.jsx) |
| [Backend](../server/README.md) | Express, identity, persistence and integrations | [Server entry](../server/app.js) |
| [Security](../SECURITY.md) | Trust boundaries, disclosure and production limits | [JWT middleware](../server/middlewares/authentication.js) |
| [Privacy](../PRIVACY.md) | Data inventory, retention and external services | [API controllers](../server/controllers) |

Start with [operations](operations.md) for setup. When updating a protocol, revise its reference and exercise the integration test against MySQL before writing release notes.

For messages that do not arrive or calls that connect without media, use [connection troubleshooting](connection-troubleshooting.md) to isolate the failing layer before changing settings.
