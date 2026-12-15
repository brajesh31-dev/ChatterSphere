# Troubleshoot chat delivery and calls

Start by identifying *which connection failed*. A build or hosted project preview that loads successfully does not exercise a full-stack service. The static GitHub Pages showcase has no signup, chat or media session. Use the isolated setup in [Operations](operations.md) and reproduce with two synthetic accounts in separate browser contexts.

## Step through the smallest useful reproduction

1. **Confirm the environment.** Open the configured API's `/healthz` endpoint and the actual full-stack client. Verify that the client targets the intended API origin. A healthy response is not evidence that a video call will connect.
2. **Verify persistent history.** Complete both synthetic profiles on the same test database. Open a one-to-one conversation and send short nonsensitive test text. Reload the originating client and check whether the message still appears. If it does not, troubleshoot the write or history read before debugging Socket.IO.
3. **Verify live updates.** Leave the partner's test conversation open before sending again. If a manual refresh reveals the message, persistence worked and the missing part was room delivery or reconnect. Confirm both sessions are valid and that the recipient has joined that conversation.
4. **Separate call arrival from media.** If the chat works but a call does not arrive, check PeerJS registration and the call notification separately. If the call arrives but video or audio is missing, verify the browser's secure context, permissions, device state and negotiated network path.
5. **Close the loop.** End the synthetic session and sign out in both contexts. Confirm browser media indicators turn off when manual capture was used. For automated tests, prefer synthetic transport fixtures and do not request a real microphone or camera.

## Route each symptom to its owner

```mermaid
flowchart TD
    A[Full-stack test client] --> B{Message survives reload?}
    B -->|No| C[Check API write and history]
    B -->|Yes| D{Partner sees a live update?}
    D -->|No| E[Check socket session and room]
    D -->|Yes| F{Call can ring?}
    F -->|No| G[Check peer registration and notification]
    F -->|Yes| H[Check permissions and media reachability]
```

| Symptom | First useful observation | Evidence to share |
| --- | --- | --- |
| API works in one tab but app requests fail | Compare configured client API origin, exact allowed frontend origin and protocol | Status code and redacted origin; no cookies or bearer headers |
| Both users can sign in but a conversation never appears | Confirm both profiles completed onboarding in the same test database and can load their account state | Which onboarding step failed and whether account records are synthetic |
| Text is stored but no live preview arrives | Check connection and room membership after a reload, token expiry or reconnect | Relative timing and affected synthetic conversation, not message contents |
| Ring arrives but media is silent | Check microphone/camera permission and whether the browser is in a secure context | Browser version, permission state and test-network type, with device identifiers removed |
| One side stays active after hanging up | Verify local media release separately from remote UI state | Which browser still showed the capture indicator or stale panel |

The [real-time contract](realtime.md) explains socket events, application-level notifications and PeerJS signaling. A success in one layer never proves another. In particular, repeat call tests across the intended network types before treating peer media as production-ready; this workspace does not supply a managed TURN deployment.

## Share a private-data-safe report

Include the exact repository revision, Browser/OS versions, which of the checks above passed and the first one that failed. Describe expected versus observed behavior with synthetic test values. Never attach private messages, authentication material, full network archives, profile uploads, microphone recordings or camera footage. Use the [security policy](../SECURITY.md) for suspected data exposure instead of opening a public issue.
