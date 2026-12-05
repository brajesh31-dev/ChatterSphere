# REST API

## Authentication and transport

Use JSON under `/api/v1`. Profile setup uses multipart form data. The service accepts tokens via `Authorization: Bearer <jwt>`. The verified identity determines private reads and writes. Responses use `success` and endpoint-specific fields. Generic errors use `{"success":false,"message":"..." }`.

A missing, invalid or expired token receives HTTP 401. A private resource outside the caller’s scope receives HTTP 404. Browser access also requires the configured frontend origin. Serve real deployments over HTTPS.

## Endpoint inventory

| Method and path | Access | Request | Success | Other outcomes |
| --- | --- | --- | --- | --- |
| GET `/healthz` | Public | None | 200, `{"status":"ok"}` | Process does not listen until initial MySQL readiness |
| POST `/signup` | Public | `Firstname`, `Lastname`, `Email`, `Password`, `ConfirmPassword`, `PhoneNumber` | 200 with identity, token and profile flag | 400 for invalid fields, existing account or unmatched passwords; 500 for unexpected errors |
| POST `/login` | Public | `Email`, `Password` | 200 with identity, token and profile flag | 400 for invalid field types; legacy 200 with `success:false` for incorrect credentials |
| GET `/getUserInfo` | Bearer | None | 200 with current account, omitting password | 401 for missing account; 500 for lookup failure |
| POST `/createProfile` | Bearer | Multipart `bio` and `profilePic` | 201 with updated account, omitting password | 400 for invalid image or bio; 413 for size limits; 502 for a missing provider URL; 500 for provider or persistence failure |
| POST `/newChat` | Bearer | `Email` of a different, profile-complete account | 200 with conversation row and `groupId` | 400 for invalid recipient or profile status; 409 for a key collision; 500 for persistence failure |
| POST `/getGroupinfo` | Bearer | Empty object accepted | 200 with array of chat summaries, possibly empty | 500 for a lookup failure |
| POST `/createMessage` | Bearer and participant | `message.groupId` and `message.content` | 200 with `messageData` | 400 for invalid text; 404 for unavailable chat; 500 for persistence failure |
| POST `/getPrevPrivateChat` | Bearer and participant | `groupId` | 200 with visible message history | 404 for unavailable chat; 500 for lookup failure |
| POST `/deleteMessage` | Bearer and participant | Integer `messageId`; set `deleteFromEveryOne` to true for sender deletion | 200 with status message | 400 for invalid ID; 404 for unavailable message or disallowed deletion; 500 for persistence failure |

`/healthz` is mounted at the server root. All other paths in the table use the API prefix.

## Message example

```http
POST /api/v1/createMessage HTTP/1.1
Content-Type: application/json
Authorization: Bearer <session-token>

{"message":{"groupId":"<conversation-id>","content":"Hello"}}
```

```json
{
  "success": true,
  "message": "Message created successfully",
  "messageData": {
    "id": 32,
    "senderUserId": 14,
    "reciverUserId": 21,
    "groupId": "<conversation-id>",
    "content": "Hello"
  }
}
```

The chat-summary array contains `userId` for the counterpart, `groupDP`, `groupName` and `groupId`. History rows include timestamps and model fields. Identity responses include profile information returned by the User model. Avoid logging these bodies because they can contain contact details and message content.

## Persistence and retry behavior

A successful message write has reached MySQL even if the recipient is offline. The UI loads history to recover missed live events. Message creation currently has no idempotency key, so manually reissuing an uncertain request can write a duplicate. Delete-for-self updates visibility only for the session account. Database row locking protects concurrent delete actions. Review the [router](../server/routers/router.js), [authentication middleware](../server/middlewares/authentication.js) and [controllers](../server/controllers) when changing the contract.
