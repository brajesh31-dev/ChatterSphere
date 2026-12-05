# Contributing

Keep changes focused on the React/Vite and Express architecture already present. When modifying private data behavior, change the controller and its normal client call together. Preserve API and event names unless the compatibility change has an explicit rollout plan.

## Verify locally

Run frontend lint and build, the static site validator and the backend integration suite using a disposable MySQL schema. Exercise the affected user path using synthetic accounts in separate browser profiles. Update API or real-time documentation when changing contracts. Avoid collecting credential values or private user data in test output.

## Review and release

Keep commits small and attributable. Use actual author dates. Keep local environment files, backups, build outputs, database snapshots and private captures out of Git. A release candidate requires a verified licensing decision, same-commit CI and an explicit decision about media and deployment limitations.

For sensitive findings see [SECURITY.md](SECURITY.md). For setup see [operations](docs/operations.md).
