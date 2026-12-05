# Architecture and persistence

## Contents

- [Runtime boundaries](#runtime-boundaries)
- [Database model](#database-model)
- [Message lifecycle](#message-lifecycle)
- [Change safety](#change-safety)

## Runtime boundaries

The Vite bundle owns UI state and renders routes. Express owns account and chat data. Socket.IO delivers transient state over an authenticated connection. The peer signaling service helps browsers negotiate media. MySQL and Cloudinary persist different classes of data.

| Boundary | Data | Source |
| --- | --- | --- |
| Browser to Express | JSON, signed bearer token and one multipart upload | [API client](../client/services/apiJson.jsx), [router](../server/routers/router.js) |
| Browser to Socket.IO | JWT handshake, room subscriptions, message notifications and call metadata | [App](../client/src/App.jsx), [socket server](../server/SocketIO/socket.js) |
| Express to MySQL | Account, conversation and message records | [models](../server/models) |
| Express to Cloudinary | Validated profile image and resulting HTTPS URL | [uploader](../server/controllers/fileUpload.js) |
| Browser to PeerServer | Peer registration and signaling | [Chat](../client/src/pages/Chat.jsx), [app](../server/app.js) |
| Browser to browser | Negotiated audio and video streams | [UserBar](../client/src/components/UserBar.jsx), [Video](../client/src/components/Video.jsx) |

## Database model

All models use Sequelize timestamps and an implicit numeric primary key named `id`. References below are logical. The model definitions do not declare SQL foreign keys, cascade rules, email uniqueness constraints or an explicit unique index on conversation IDs.

| Model | Field | Storage and meaning |
| --- | --- | --- |
| User | `Firstname`, `Lastname` | Required strings used for display |
| User | `Email` | Required string used for lookup and login |
| User | `Password` | Required bcrypt hash |
| User | `PhoneNumber` | Required string with model length validation |
| User | `profileSetup` | Required boolean tracking onboarding |
| User | `bio`, `profilePic` | Nullable strings for profile text and Cloudinary URL |
| User | `userId` | Nullable legacy mirror of `id`; set on profile completion |
| SingleChat | `groupId` | Required string for the conversation key, generated for new records |
| SingleChat | `userId1`, `userId2` | Required participant IDs |
| Message | `groupId` | Required conversation key |
| Message | `senderUserId`, `reciverUserId` | Required participant IDs; preserve the stored spelling |
| Message | `content` | Required string, accepted API length up to 255 characters |
| Message | `deleteFromUserId` | Nullable participant ID hiding the row for that participant |
| Message | `deleteFromEveryOne` | Nullable legacy boolean; current sender deletion removes the row |

```mermaid
erDiagram
  USER ||--o{ SINGLE_CHAT : participates
  SINGLE_CHAT ||--o{ MESSAGE : contains
  USER ||--o{ MESSAGE : sends
```

`findChat` requires a single stored match for a conversation key and verifies either participant ID. Legacy collisions should be investigated and migrated explicitly. History filters by participant and hidden state and orders by creation time and row ID. Chat listing uses recent conversation update time and resolves the other participant’s name and image.

## Message lifecycle

```mermaid
sequenceDiagram
  participant S as Sender browser
  participant A as Express API
  participant D as MySQL
  participant W as Socket.IO
  participant R as Recipient browser
  S->>A: POST createMessage
  A->>D: Verify chat membership and persist
  D-->>A: Stored row
  A-->>S: Message ID and content
  S->>W: message with conversation and persisted ID
  W->>D: Check membership and read the sender's stored row
  W-->>R: Received-message
  R->>A: Fetch history after refresh
```

Delete-for-self hides a row from one participant. If both participants hide it, the second write removes it. Sender deletion for everyone removes the row directly. The delete handler locks the row in a transaction to serialize simultaneous requests.

## Change safety

Back up data before adding unique constraints or indexes. Confirm duplicates and missing references before any migration. Never import production messages, media or account data into test fixtures. If a reconnect misses a notification, refresh history before diagnosing data loss. Database backup retention and Cloudinary object retention belong to the operator’s policy.

See [API](api.md), [real-time](realtime.md), [privacy](../PRIVACY.md) and [operations](operations.md).
