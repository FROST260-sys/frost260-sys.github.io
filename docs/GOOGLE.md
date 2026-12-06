# Google sign-in and Drive backup

The app is local-first. Google is optional and only used to copy one JSON file into the
private `appDataFolder` of the user's own Drive. No Adjacent server receives it, no profile
is created, no email is stored anywhere but the browser tab.

The sign-in button stays hidden until a client ID is present. Nothing else needs changing.

## One-time console setup (about 4 minutes)

1. Open https://console.cloud.google.com/apis/credentials
2. Create a project, name it `adjacent`.
3. **OAuth consent screen** -> External -> fill App name, support email, developer email.
   Add scope `.../auth/drive.appdata` and `openid`, `email`, `profile`.
   While the app is in Testing, add your own Google account under **Test users**.
4. **Create credentials** -> OAuth client ID -> **Web application**.
5. Authorized JavaScript origins:
   ```text
   https://frost260-sys.github.io
   http://localhost:4174
   http://127.0.0.1:5173
   ```
   No redirect URI is needed. The token client uses a popup, not a redirect.
6. Copy the client ID into `.env`:
   ```bash
   VITE_GOOGLE_CLIENT_ID=1234567890-abc123.apps.googleusercontent.com
   ```
7. Enable the Drive API for the project: https://console.cloud.google.com/apis/library/drive.googleapis.com
8. Rebuild and deploy: `npm run build` then `node scripts/build-deploy.mjs`.

## What ships when configured

- Header button: `Sign in` -> Google popup -> avatar + first name.
- Account modal: **Back up now**, **Restore latest**, **Sign out**.
- Backup file: `adjacent-state.json`, in `appDataFolder` (hidden from the user's Drive UI,
  removed automatically when the app is uninstalled from their account).
- Token lives in `sessionStorage` and expires with the tab or the hour, whichever comes first.

## Failure modes

| Symptom | Cause |
| --- | --- |
| `origin_mismatch` | The page origin is not in Authorized JavaScript origins. |
| `access_denied` | The account is not a test user while the consent screen is in Testing. |
| Button missing | `VITE_GOOGLE_CLIENT_ID` is empty or not a `*.apps.googleusercontent.com` value. |
| `Drive lookup failed` | Drive API not enabled, or the token expired mid-session. Sign out and in. |

Publishing the consent screen removes the test-user limit. For a free tool with one scope,
Google verification is usually not required for `drive.appdata`; if the console asks, the
scope justification is "user-requested backup of their own local data".
