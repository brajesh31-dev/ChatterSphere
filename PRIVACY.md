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
