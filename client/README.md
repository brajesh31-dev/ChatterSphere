# ChatterSphere React client

The React client provides sign-in, signup, profile setup and one-to-one chat. The current JSX, component styling and original call controls live in [src](src).

## Run and build

```bash
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

Copy [.env.example](.env.example) to `.env` first. `VITE_BASE_URL` is the origin of both Express and Socket.IO, without an `/api/v1` suffix. Vite embeds `VITE_*` values in browser assets. Put Cloudinary API keys, database passwords and JWT keys in the server environment only.

## UI and state

![Local ChatterSphere sign-in screen at a desktop viewport](../docs/media/sign-in.png)

| Source | Responsibility |
| --- | --- |
| [main.jsx](src/main.jsx) | React root, Redux Provider, React Router basename and Material UI style injection |
| [App.jsx](src/App.jsx) | Restores sessions, loads chat summaries, initializes the Socket.IO client and declares routes |
| [Auth.jsx](src/pages/Auth.jsx) | Login and signup toggles, password visibility and maintainer links |
| [Login.jsx](src/components/Login.jsx) and [Signup.jsx](src/components/Signup.jsx) | Formik inputs, Yup rules, token storage and navigation |
| [Profile.jsx](src/pages/Profile.jsx) | Multipart profile setup and preview |
| [Chat.jsx](src/pages/Chat.jsx) | Chat workspace, selected group, socket subscriptions and peer lifecycle |
| [UserChat.jsx](src/components/UserChat.jsx) | Conversation list, opening a chat and sign-out |
| [Messages.jsx](src/components/Messages.jsx) | Compose, persist, display history, scroll and delete |
| [UserBar.jsx](src/components/UserBar.jsx) and [Video.jsx](src/components/Video.jsx) | Call initiation, incoming calls, stream display and hangup |
| [Test.jsx](src/pages/Test.jsx) | Experimental video player route |

[Redux store](src/reduxStore/store.jsx) combines the auth, group, message, socket and call slices. The legacy store carries live connection and stream objects. Keep those references out of persisted Redux state and test teardown whenever modifying a listener.

[Axios service](services/apiJson.jsx) adds the bearer token to authenticated requests. [Yup rules](src/Schema/Schema.jsx) guide user input; the API independently validates fields. [Tailwind configuration](tailwind.config.js), Material UI and [index.css](src/index.css) contribute to the visual system. Existing layouts and palette come from the JSX classes and shared CSS.

## Routes

| Route | Purpose |
| --- | --- |
| `/auth` | Sign in or create an account |
| `/profile` | Complete account setup |
| `/chat` | Conversation list, message history and calls |
| `/videoplayer` | Experimental media interface |

Serve the interactive build with a history fallback for direct route navigation. The Pages build renders a static project page and a custom 404. It does not initialize account, socket or camera state. The crawler-facing root is in [index.html](index.html).

## Manual browser checks

Use a desktop and narrow viewport. On sign-in, check focus order, password reveal, signup toggle and the maintainer links. For chat, use two browser profiles so the two JWTs stay isolated. Check empty history, sending, switching conversations, deletion for self, deletion for everyone as sender, disconnect, reconnect and refresh. Verify that browser WebRTC permissions cause a visible operational result. Use a safe test image and disposable accounts.

When the API fails, inspect the request origin and HTTP status in browser developer tools. For a return to sign-in, verify whether the token expired or was issued before token expiry was introduced. For a missing socket, distinguish initial connection from rejoining after a network interruption. See [real-time troubleshooting](../docs/realtime.md).
