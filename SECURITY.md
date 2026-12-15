# ChatterSphere security

## Boundaries

JWT middleware validates an HS256 signature, expiry and numeric account identity. Newly issued tokens last 12 hours. Tokens issued by the old implementation without expiry require a fresh sign-in. The browser stores the token in local storage, which makes script injection a session risk. Use TLS, review client dependencies and keep third-party scripts out of the application origin.

Passwords are hashed with bcrypt. Public login responses use a generic credential message. The server checks a conversation’s participants before private reads or writes and checks sender ownership before deletion for everyone. Socket.IO independently validates the handshake, checks room membership against MySQL and reads persisted message data before forwarding a notification. CORS restricts browser origins. Bearer tokens and server-side access checks govern private data.

Profile uploads require login before multipart parsing. The route uses a 5 MiB limit, restricts accepted types to JPEG and PNG, checks the leading file signature, buffers the bounded image in memory, then streams the bytes to Cloudinary without opening an upload-supplied file path. Cloudinary returns public-facing image URLs suitable for profile images. Review provider object access and retention before deployment.

## Remaining risks

- The REST API and account endpoints have local per-client rate limits. The counters are in-process, not shared across instances, and do not cover Socket.IO or PeerServer. Configure a trusted reverse proxy and shared limits before scaling; do not blindly trust forwarded addresses. Verified email and session revocation are not implemented.
- No explicit SQL uniqueness constraints for account email or legacy conversation keys. Migrate verified data before adding constraints.
- Presence and member-supplied peer identifiers are convenience signals. The standalone PeerServer does not enforce the app JWT or room membership.
- Camera and microphone permissions are controlled by the browser. A configured TURN service and cross-network call checks are still needed for a reliable public rollout.
- Single-node Socket.IO state is in memory. A multi-instance deployment requires a compatible adapter, tested room recovery and proxy support.
- Account data, chat history and images require operator retention and deletion policies.
- A stale or disconnected client may miss notifications; persisted history is the recovery path.

## Reporting

Send a private report through a GitHub private vulnerability report if enabled. Otherwise use a verified maintainer contact from the [GitHub profile](https://github.com/brajesh31-dev). Include the affected version, component, expected access boundary and sanitized diagnostics. Keep real tokens, private message contents and user images out of public issues.

Check [server integration coverage](server/test/integration.test.js), [API authorization](docs/api.md) and [operational configuration](docs/operations.md) before preparing a release.
