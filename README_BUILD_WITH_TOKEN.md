Build frontend with embedded global API token

Purpose
- For temporary workaround, embed a single global API token into the production frontend bundle so the app will automatically set it into localStorage and send it with API requests.

Warning
- Embedding a token into a frontend bundle is insecure for long-term use: anyone with access to the served JS can extract the token. Use only as a short-term workaround while you fix Firebase token verification in the backend.

PowerShell
1) From repository root run:

   frontend\scripts\build-with-token.ps1 -Token "<YOUR_TOKEN>"

Bash
1) From repository root run:

   ./frontend/scripts/build-with-token.sh "<YOUR_TOKEN>"

Deployment
- Upload the contents of `frontend/build` to your hosting (Firebase Hosting or wherever you host the UI).

Afterwards
- Remove the global token and the embedded build once you fix the backend auth flow.
- Rotate the token when you stop using this workaround.
