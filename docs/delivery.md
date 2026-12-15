# Pages, SEO, releases and CDN

## Deployment surfaces

The [Pages workflow](../.github/workflows/deploy-pages.yml) builds a public project information page. The expected URL is `https://brajesh31-dev.github.io/ChatterSphere/`. The workflow uploads the build with the project basename and checks `revision.txt` against the expected source commit before verifying the public page and assets. This distinguishes a reachable site from the just-deployed revision.

An interactive build requires a host that serves React’s history fallback, plus a backend reachable under the URL in `VITE_BASE_URL`. The API host needs WebSocket upgrades, MySQL credentials, persistent database access, TLS and Cloudinary configuration. Set `FRONT_END_BASEURL` to the exact frontend origin. Provide a TLS-compatible PeerServer URL if the deployment uses custom signaling. GitHub Pages is a static hosting surface.

## SEO validation

[index.html](../client/index.html) provides the description, canonical URL, author, theme, social metadata, visible maintainer identity and a JSON-LD graph for Person, WebSite, WebPage, SoftwareApplication and SoftwareSourceCode. Person references use the stable portfolio identifier. Static [robots](../client/public/robots.txt) and [sitemap](../client/public/sitemap.xml) describe the single intended index page. The [404 response body](../client/public/404.html) includes a noindex directive and a project home link. The full application applies noindex to client-rendered screens and relies on authentication for private information.

Run `node scripts/check-site.mjs` against a fresh Vite build and `EXPECTED_SHA=FULL_COMMIT_SHA node scripts/check-site.mjs --deployed` after publishing. See [check-site.mjs](../scripts/check-site.mjs) for metadata, structured data, asset and brand assertions. For indexing claims, use evidence from a search provider’s official verification interface.

## Release

Confirm rights to redistribute the source and assets, applicable CI on the release commit, operational limitations, both package versions, README accuracy and release notes. Create a version tag once those conditions are met. Use a prerelease for the current 0.x candidate. The [release workflow](../.github/workflows/release.yml) builds the static frontend, archives the tagged source as ZIP and TAR.GZ, packages a frontend artifact and generates SHA-256 checksums. Verify the release tag against its commit and compare downloaded files with `sha256sum -c SHA256SUMS`.

## jsDelivr

[jsDelivr GitHub CDN documentation](https://www.jsdelivr.com/?docs=gh) describes version-addressed paths. Use a published immutable tag and a file tracked at that tag. Release attachments are distributed through GitHub Releases.

| Asset | Tagged Git path | Response type |
| --- | --- | --- |
| Logo | `client/public/chattersphere.svg` | `image/svg+xml` |
| Social card | `client/public/social-preview.png` | `image/png` |
| Project stylesheet | `client/public/project.css` | `text/css` |

```text
https://cdn.jsdelivr.net/gh/brajesh31-dev/ChatterSphere@TAG/client/public/chattersphere.svg
```

Use the same pinned prefix for a public stylesheet in a link tag. The project’s locally bundled asset is the fallback when an embed cannot reach the CDN. The [CDN workflow](../.github/workflows/cdn-check.yml) checks HTTPS responses, media types and byte equality against the tagged checkout. If verification fails, check tag spelling, path case, asset presence and the response body before declaring the asset ready. Never send credentials or user uploads through these public paths.
