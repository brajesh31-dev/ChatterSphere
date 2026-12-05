# Authentication and session behavior

## Account creation and sign-in

[Auth.js](server/controllers/Auth.js) checks required account fields before querying MySQL. Signup checks matching passwords, hashes the password with bcrypt and creates an account with profile setup disabled. Login reads the account by email and compares the submitted password with the stored hash. A successful response includes an account identifier, email, names, profile state and signed JWT.

```mermaid
sequenceDiagram
  participant U as User
  participant F as React form
  participant E as Express auth controller
  participant D as MySQL
  U->>F: Enter credentials
  F->>E: POST signup or login
  E->>D: Read or create account
  E-->>F: JWT and profile status
  F->>F: Store session token
  F->>E: Authenticated profile or chat request
```

The application uses numeric primary key identity. The nullable `User.userId` field serves as a legacy mirror populated during profile setup. The server uses the primary key from the token to avoid depending on an incomplete profile.

## JWT lifecycle

| Stage | Implementation | Effect |
| --- | --- | --- |
| Issue | Signup or login with `JWT_SECRETE` | HS256 signed token with a 12-hour expiry |
| Store | Login or signup writes `token` in browser local storage | Browser can restore the session after reload |
| Send | Axios bearer header or Socket.IO handshake auth | Server verifies credentials independently for each transport |
| Validate | [authentication middleware](server/middlewares/authentication.js) | Checks signature, allowed algorithm, expiry and numeric account ID |
| Authorize | Chat controller or socket handler | Validates room participants using persisted conversation records |
| End | Token expiry or client logout | Token expires on the server; logout clears the browser token and disconnects the socket |

A signing-key change invalidates tokens previously issued under the old key. A version upgrade that introduces mandatory expiry invalidates tokens without an expiry. The current app has neither refresh tokens nor a server-side per-token revocation list. If a token is compromised, use the operator’s key-rotation and incident process and account for all currently signed-in users.

## Verify

1. Install both dependency trees from their lockfiles and run [the integration test](server/test/integration.test.js) against the dedicated schema.
2. Check signup, invalid form input, login and the profile-setup redirect in a fresh browser context.
3. Confirm a valid current-account response excludes the password hash. Verify private routes require a bearer session.
4. Use two accounts in a conversation and a third ordinary account, and verify each sees only the histories it may access.
5. After logout, confirm the UI returns to sign-in and the previous socket disconnects.

Keep test credentials synthetic. See the [REST contract](docs/api.md) for endpoint fields and [security](SECURITY.md) for risks and disclosure.
