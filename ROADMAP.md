# ChatterSphere roadmap

| Priority | Proposed work | Completion evidence |
| --- | --- | --- |
| Release prerequisite | Establish attribution and redistribution rights for the supplied source | Documented provenance and explicit authority for the intended license |
| Release prerequisite | Resolve outstanding database constraints for account uniqueness and historical chat collisions | Validated migration against a representative test snapshot |
| Backend readiness | Provision authorized TLS hosting, MySQL, Cloudinary and signaling configuration | Successful flow on the intended deployment, using disposable test accounts |
| Session controls | Add rate limiting and session revocation appropriate to an operator’s topology | Regression checks under retries, token rotation and session termination |
| Media reliability | Evaluate NAT traversal, TURN and browser compatibility | Verified behavior from representative mobile and desktop networks |
| UI coverage | Extend automated keyboard, accessibility and responsive checks from sign-in to chat and calling | Recorded results at supported widths and across selected browsers |
| Data governance | Define profile image replacement, account deletion and backup retention | Documented and tested operator retention policy |

These are proposed improvements. The implemented application and its current constraints are documented in [architecture](docs/architecture.md), [security](SECURITY.md) and [testing](TESTING.md).
