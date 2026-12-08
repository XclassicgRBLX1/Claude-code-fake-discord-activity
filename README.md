# Status Picker (Discord Activity)

A Discord Activity that sets your "Playing" status with a chosen model and thinking level.
Works on desktop and mobile because it runs inside Discord itself.

## 1. Discord Developer Portal

1. Create an application at https://discord.com/developers/applications. The application **name** is what friends see after "Playing".
2. Upload your icon as the app icon (General Information).
3. Rich Presence > Art Assets: upload the same image with the key `icon`.
4. OAuth2: copy the Client ID and Client Secret. Add a redirect URI `https://127.0.0.1` (required placeholder).
5. Activities > Settings: enable Activities.
6. Activities > URL Mappings: set the root mapping `/` to your deployed host (no `https://`), e.g. `your-app.onrender.com`.
7. Installation: add the app to your account/server so it shows up in the Activities launcher.

## 2. Run locally (testing)

```
cp .env.example .env     # fill in values
npm install
npm run build
node --env-file=.env server.js
cloudflared tunnel --url http://localhost:3000
```
Put the tunnel hostname in the URL Mapping.

## 3. Deploy

Any Node host works (Render, Railway, Fly). Build command: `npm install && npm run build`.
Start command: `npm start`. Set the three env vars from `.env.example`.
`VITE_DISCORD_CLIENT_ID` must be set at build time.

## 4. Use

Join a voice channel, open the Activities launcher (rocket icon on PC, the app launcher in the voice screen on mobile), pick your app, choose model + thinking, and tap Apply.
The status stays only while the Activity is open.

## Icon preview

Drop the image at `public/icon.png` to show it in the in-app preview card.
