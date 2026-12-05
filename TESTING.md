# ChatterSphere verification

## Local and CI checks

| Area | Test | Evidence |
| --- | --- | --- |
| Dependency lockfiles | `npm ci --prefix client` and `npm ci --prefix server` | Reproducible package resolution |
| Frontend | `npm run lint --prefix client` and `npm run build --prefix client` | ESLint output and Vite artifact |
| SEO and branding | `node scripts/check-site.mjs` | HTML metadata, visible identity, valid JSON-LD and static assets |
| Documentation | `node scripts/check-docs.mjs` | Per-file relative links, headings and Mermaid block counts |
| REST and database | `npm test --prefix server` with MySQL | Signup, login, private routes, history, deletion and persisted messages |
| Real-time transport | Same integration suite | Two authenticated Socket.IO clients and stored-message delivery |
| Deployment | [Pages workflow](.github/workflows/deploy-pages.yml) | Pages artifact and live-site fetch addressed to the canonical URL |
| Release and CDN | [Release](.github/workflows/release.yml) and [CDN workflows](.github/workflows/cdn-check.yml) | Tagged source, artifact checksums and byte comparisons |

## Evidence for browser behavior

Capture screenshots only from the real locally running application. Use an isolated browser profile, synthetic accounts and test media. Record viewport, UI route and revision with each capture. Observable evidence includes the signed-out layout, a selected chat with a synthetic message and both call previews using test devices.

A local call against a local signaling endpoint verifies the local negotiation path. Production networking still requires representative devices, HTTPS, hardware permissions and multiple networks. A local profile controller check only verifies its local validation path. Positive provider testing requires a real authorized Cloudinary account and safe temporary images.

## Isolated dataset

Use `chattersphere_test` on a local MySQL instance or CI service. The Node test generates unique email values and removes its own rows. It initializes the account profile flags directly so routine tests can run without uploading images. Never point the suite at an existing production database.

## Release acceptance

- Verify local changes against the original application baseline.
- Confirm CI for the intended commit and immutable tag.
- Check HTTP status, assets and metadata from the public project URL.
- Verify release assets against the published checksums and CDN content against the tag.
- Record separately what ran with real infrastructure, what used synthetic test fixtures and what remains unavailable.

See [operations](docs/operations.md) for commands and [delivery](docs/delivery.md) for release mechanics.
