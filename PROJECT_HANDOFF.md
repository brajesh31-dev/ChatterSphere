# Maintainer handoff

Start with the [architecture](docs/architecture.md), then run the checks in [operations](docs/operations.md). Preserve the original client and server stack. Compare edits against the outside-workspace baseline and consult [contribution provenance](CONTRIBUTION_REPORT.md) when recording ownership and publishing a release. Keep the root MIT License and both package license fields aligned.

The static site and the full application have distinct runtime prerequisites. Follow [delivery](docs/delivery.md) to validate the exact public commit, artifact checksum and tagged CDN assets. Verify an authorized hosting configuration and live signaling, media uploads and calls before marking the full stack production-ready.

Keep CI and documentation aligned with endpoint and socket changes. Record failures with sanitized diagnostics. Use the [security guidance](SECURITY.md) for reporting or deployment decisions.
