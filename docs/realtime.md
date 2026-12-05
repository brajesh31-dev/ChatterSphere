# Socket.IO, PeerJS and WebRTC

Socket.IO handles chat notifications and application-level call metadata. PeerJS handles browser negotiation and media calls. They use independent network connections and fail independently.

## Socket contract

The client connects to `/socket.io` on the API origin with a JWT in `handshake.auth.token`. Each valid connection joins its account room. Chat rooms use server-controlled namespaces and require a database membership check. The handler limits incoming packet size, and each join list is processed in batches of at most 200 entries per event.

| Incoming event | Payload | Effect |
| --- | --- | --- |
| `join-groups` | Array of conversation IDs | Joins authorized chat rooms and replays known peer presence |
| `join-group` | Conversation ID | Joins room and sets the active conversation for legacy call events |
| `newChat` | Persisted conversation ID | Emits `newUCChat` to the counterpart’s account room |
| `message` | `{data:{id},groupId}` | Looks up a persisted message owned by the sender, then emits `Received-message` with stored data |
| `sendPeerId` | `{peerId,groupIds,status}` | Emits `receivePeerId` with `{peerId,groupId,status}` in each authorized room |
| `callData` | `{groupId}` | Emits `receiveCallData` with the authorized conversation ID |
| `deletedFromEveryOne` | Conversation ID | Emits `deleteMessage`; clients refresh persisted history |
| `ice-candidate` | `{data,groupId}` | Emits legacy `new-ice-candidate` to the authorized room |
| `incoming-call` | Call metadata | Emits legacy `receive-call` to the active authorized room |
| `accept-call` | Call metadata | Emits legacy `callAccepted` to the active authorized room |
| `logout` | None | Disconnects the socket |
| `disconnect` | Socket.IO lifecycle event | Broadcasts peer departure, releases room membership and clears the token expiry timer |

Unauthorized room requests have no effect. Exceptions emit `operation-error` with the event name. The handshake rejects invalid sessions, and the server disconnects sockets on token expiry. Clients must rejoin after reconnect. Chat records remain available through the REST API.

## Call lifecycle

```mermaid
sequenceDiagram
  participant A as Caller browser
  participant S as Socket.IO
  participant P as PeerServer
  participant B as Recipient browser
  A->>P: Register peer
  B->>P: Register peer
  A->>S: Share peer ID in authorized conversation
  S-->>B: receivePeerId
  A->>S: callData
  S-->>B: receiveCallData
  A->>P: PeerJS call negotiation
  P-->>B: Incoming PeerJS call
  B->>P: Answer after browser media permission
  A<<-->>B: Audio and video streams
```

[Chat.jsx](../client/src/pages/Chat.jsx) creates a PeerJS instance and listens for peer registration and incoming calls. [UserBar.jsx](../client/src/components/UserBar.jsx) requests microphone and camera access and calls the selected peer. [Video.jsx](../client/src/components/Video.jsx) handles incoming media, displays streams and provides call controls. PeerJS manages its own ICE negotiation. The legacy Socket.IO ICE events are distinct from the active PeerJS media call path.

For local signaling, point the client at the optional PeerServer listener on port 9000 and path `/myapp`. Without explicit settings, PeerJS uses its library defaults. For hosting, use a compatible TLS proxy and configure a secure signaling host. There is no project-managed TURN deployment or app-authenticated PeerServer endpoint in this workspace. Exercise calls across representative networks before public use.

## Diagnose independently

- If history works but live messages do not appear, check WebSocket connection, token validity, authorized room registration and whether the persisted message belongs to the selected chat.
- If peer IDs are missing, check the signaling URL, certificates and PeerJS registration.
- If calls ring but show no stream, check camera and microphone permission, secure browser context, media-device availability and negotiated reachability.
- If a local test uses two browser windows, use separate browser profiles and synthetic accounts. Close both windows and confirm the browser releases the media devices.

Primary references are the [socket server](../server/SocketIO/socket.js), [frontend wiring](../client/src/pages/Chat.jsx) and [app startup](../server/app.js).
