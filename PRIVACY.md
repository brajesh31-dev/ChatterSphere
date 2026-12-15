# ChatterSphere data handling

| Data | Where it goes | Handling |
| --- | --- | --- |
| Name, email and phone | MySQL account row | Used for identity and onboarding |
| Password | bcrypt hash in MySQL | Compared at sign-in; excluded from account responses |
| Bio and profile image URL | MySQL | Used to render the user profile and chat counterpart |
| Profile image | Cloudinary | Uploaded after validation; image URL can be shared and served by the provider |
| Messages | MySQL | Visible through the application to authorized participants |
| Session token | Browser local storage | Sent in the bearer header and Socket.IO handshake; removed on logout |
| Presence and call metadata | Socket.IO | Used to notify other authorized chat participants |
| Microphone and camera media | Browser WebRTC | Streams are negotiated using PeerJS signaling; the project has no media recording pipeline |

Deleting for yourself hides a message from the account; the counterpart may still see it. Sender deletion for everyone removes the active database row. Backups may retain previous versions according to the operator’s retention practices. Replacing a profile image can leave the previous Cloudinary object in the provider account until the operator removes it.

Clients load the Poppins font through Google Fonts. A provider may receive technical connection data when serving fonts or profile images, or when handling peer signaling. The static project page does not collect account credentials or request camera access. The workspace does not define an account-erasure endpoint or a production retention schedule. An operator must specify retention, reports, access, deletion and provider terms before onboarding real users.

## User actions and their limits

| Action | Changes | Does not establish |
| --- | --- | --- |
| Hide a message for yourself | Removes the message from your normal view | The other participant's view or stored copies are not necessarily affected. |
| Delete your message for everyone | Removes the active database row under the app's sender rules | Backups, screenshots, or copies made by a recipient may remain. |
| Replace a profile image | Updates the image URL used for the account | The earlier object is not guaranteed to be deleted from the image provider. |
| Sign out | Clears the session from that client and closes its socket | It is not a global account-erasure tool. |
| End a call | Ends the current app call path | A user can independently capture or record media outside the app. |

## Before running a public instance

Identify the people who can access database rows, database backups and profile-image storage. Write down the intended retention for each store before enabling real signups, including the operator process for account requests and provider-side image cleanup. Verify the process first with synthetic profiles. Restrict production configuration and logs to the people who need them. Do not make raw call diagnostics or account data part of a public issue.

This application checks access to stored conversations; access controls are not a claim that stored chat is end-to-end encrypted. The public Pages preview does not provide a backend session. Keep that distinction visible when linking to a deployed project. See [deployment](docs/delivery.md) and [safe connection troubleshooting](docs/connection-troubleshooting.md).
